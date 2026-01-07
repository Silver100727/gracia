/**
 * AI Service for Gracia Visitor App
 * Handles communication with the Ollama backend
 */

const AI_API_URL = import.meta.env.VITE_AI_API_URL || 'http://localhost:3002/api/ai';
const AI_TIMEOUT_MS = parseInt(import.meta.env.VITE_AI_TIMEOUT_MS) || 60000; // 60 second timeout
const isDev = import.meta.env.DEV;

// Headers for all AI API requests (includes ngrok bypass header)
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'ngrok-skip-browser-warning': 'true',
});

/**
 * Check if the AI backend is available
 * @returns {Promise<{available: boolean, models: string[], rag: object}>}
 */
export async function checkAIStatus() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout for status check

  try {
    const response = await fetch(`${AI_API_URL}/status`, {
      method: 'GET',
      headers: getHeaders(),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return { available: false, models: [], rag: null, error: 'Backend not responding' };
    }

    const data = await response.json();
    return {
      available: data.status === 'connected',
      models: data.models || [],
      rag: data.rag || null,
      error: data.error,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    return {
      available: false,
      models: [],
      rag: null,
      error: error.name === 'AbortError' ? 'Connection timeout' : 'Cannot connect to AI backend',
    };
  }
}

/**
 * Stream chat response from AI
 * @param {Object} options
 * @param {string} options.message - User message
 * @param {Array} options.conversationHistory - Previous messages
 * @param {string} options.pageContext - Current page context
 * @param {Function} options.onChunk - Callback for each streamed chunk
 * @param {Function} options.onComplete - Callback when complete
 * @param {Function} options.onError - Callback on error
 * @param {number} options.timeout - Timeout in ms (optional)
 * @returns {Promise<{abort: Function}>} - Returns abort controller
 */
export async function streamChat({
  message,
  conversationHistory = [],
  pageContext,
  onChunk,
  onComplete,
  onError,
  timeout = AI_TIMEOUT_MS,
}) {
  const controller = new AbortController();
  let timeoutId = null;

  // Set up timeout
  if (timeout > 0) {
    timeoutId = setTimeout(() => {
      controller.abort();
      onError?.('Request timed out. The AI is taking too long to respond.');
    }, timeout);
  }

  try {
    const response = await fetch(`${AI_API_URL}/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        message,
        conversationHistory,
        pageContext,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));

            if (data.error) {
              onError?.(data.error);
              clearTimeout(timeoutId);
              return { abort: () => controller.abort() };
            }

            if (data.content) {
              fullResponse += data.content;
              onChunk?.(data.content, fullResponse);
            }

            if (data.done) {
              onComplete?.(fullResponse);
              clearTimeout(timeoutId);
              return { abort: () => controller.abort() };
            }
          } catch (e) {
            // Log parse errors in development for debugging
            if (isDev && line.trim() && line !== 'data: ') {
              console.warn('SSE parse warning:', e.message, 'Line:', line.slice(0, 100));
            }
          }
        }
      }
    }

    clearTimeout(timeoutId);
    onComplete?.(fullResponse);
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      // Don't log abort errors - they're intentional
      return { abort: () => {} };
    }

    console.error('Stream chat error:', error);
    onError?.(error.message || 'Failed to connect to AI');
  }

  return { abort: () => controller.abort() };
}

/**
 * Send chat message (non-streaming)
 * @param {Object} options
 * @param {string} options.message - User message
 * @param {Array} options.conversationHistory - Previous messages
 * @param {string} options.pageContext - Current page context
 * @param {number} options.timeout - Timeout in ms (optional)
 * @returns {Promise<{content: string, error?: string}>}
 */
export async function sendChat({ message, conversationHistory = [], pageContext, timeout = AI_TIMEOUT_MS }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${AI_API_URL}/chat/sync`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        message,
        conversationHistory,
        pageContext,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      return { error: 'Request timed out. The AI is taking too long to respond.' };
    }

    console.error('Send chat error:', error);
    return { error: error.message || 'Failed to get response' };
  }
}

/**
 * Submit feedback for a chat response
 * @param {Object} options
 * @param {string} options.conversationId - Conversation ID
 * @param {number} options.messageIndex - Index of the message
 * @param {string} options.rating - 'positive' or 'negative'
 * @param {string} options.feedbackText - Optional feedback text
 * @returns {Promise<{success: boolean}>}
 */
export async function submitFeedback({ conversationId, messageIndex, rating, feedbackText }) {
  try {
    const response = await fetch(`${AI_API_URL}/feedback`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        conversationId,
        messageIndex,
        rating,
        feedbackText,
      }),
    });

    return await response.json();
  } catch (error) {
    console.error('Submit feedback error:', error);
    return { success: false };
  }
}

/**
 * Fallback response when AI is unavailable
 * Uses keyword matching from the knowledge base
 */
export function getFallbackResponse(message) {
  const messageLower = message.toLowerCase();

  // Simple keyword-based fallback responses
  const fallbacks = [
    {
      keywords: ['hours', 'open', 'time', 'close'],
      response: "Gracia Farm is open daily from **8:00 AM to 6:00 PM**. Last entry is at 5:00 PM.",
    },
    {
      keywords: ['coffee', 'cafe', 'drink'],
      response: "You can get coffee at the **Gracia Farm Café** (8 AM - 6 PM) or the **Artisan Bakery** (7 AM - 4 PM), both in the Farm Shop zone.",
    },
    {
      keywords: ['food', 'eat', 'lunch', 'restaurant'],
      response: "We have the **Gracia Farm Café** for meals and the **Artisan Bakery** for pastries. You can also bring your own food to our picnic areas!",
    },
    {
      keywords: ['kids', 'children', 'family', 'child'],
      response: "Gracia is very family-friendly! We have a **Kids Play Zone** with a nature playground, plus animal feeding sessions at 11 AM and 3 PM.",
    },
    {
      keywords: ['animal', 'feeding', 'goat', 'sheep'],
      response: "Animal feeding sessions are at **11:00 AM and 3:00 PM** daily at the Animal Yard. Meet our goats, sheep, chickens, and rabbits!",
    },
    {
      keywords: ['park', 'car', 'drive'],
      response: "Free parking is available near the main entrance, including accessible spaces and EV charging stations.",
    },
    {
      keywords: ['event', 'activity', 'activities', 'do'],
      response: "We have guided farm walks, animal feeding, workshops, and nature trails. Check the **Events** and **Activities** pages for the full schedule!",
    },
    {
      keywords: ['emergency', 'help', 'first aid'],
      response: "First aid stations are at the Main Entrance and Farm Shop. Alert any staff member in an emergency. For serious incidents, call emergency services.",
    },
  ];

  for (const fallback of fallbacks) {
    if (fallback.keywords.some(keyword => messageLower.includes(keyword))) {
      return fallback.response;
    }
  }

  return "I'd be happy to help! For the best assistance, please ask about our **events**, **activities**, **food options**, or **facilities**. You can also speak to our friendly staff at the Main Entrance.";
}

export default {
  checkAIStatus,
  streamChat,
  sendChat,
  submitFeedback,
  getFallbackResponse,
};
