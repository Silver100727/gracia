/**
 * Local Data Service for Gracia Visitor App
 * Handles all data operations using local storage
 */

import { events as sampleEvents, activities as sampleActivities, shops as sampleShops, locations as sampleLocations, announcements as sampleAnnouncements, staffUsers as sampleStaffUsers, rolePermissions } from "../data/sampleData";
import { faqs, policies, graciaInfo } from "../data/knowledgeBase";

// Simple password hashing for local storage (demo mode)
// Uses SHA-256 via Web Crypto API
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + '_gracia_salt_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password, hashedPassword) {
  // Support both hashed and legacy plain text passwords
  if (hashedPassword.length === 64 && /^[a-f0-9]+$/.test(hashedPassword)) {
    // It's a hash, compare hashes
    const inputHash = await hashPassword(password);
    return inputHash === hashedPassword;
  }
  // Legacy plain text password (for backwards compatibility during migration)
  return password === hashedPassword;
}

// Storage keys
const STORAGE_KEYS = {
  EVENTS: "gracia_events",
  ACTIVITIES: "gracia_activities",
  SHOPS: "gracia_shops",
  LOCATIONS: "gracia_locations",
  ANNOUNCEMENTS: "gracia_announcements",
  USER: "gracia_user",
  USER_PERSISTENT: "gracia_user_persistent", // For "remember me" feature
  STAFF_USER: "gracia_staff_user",
  STAFF_USER_PERSISTENT: "gracia_staff_user_persistent", // For "remember me" feature
  STAFF_USERS: "gracia_staff_users",
  BOOKINGS: "gracia_bookings",
  CONVERSATIONS: "gracia_conversations",
  ANALYTICS: "gracia_analytics",
};

// Helper to check if data needs initialization (empty or missing)
function needsInit(key, minLength = 0) {
  const data = localStorage.getItem(key);
  if (!data) return true;
  try {
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed) && parsed.length < minLength) return true;
    return false;
  } catch {
    return true;
  }
}

// Initialize data in localStorage if not present or empty
function initializeData() {
  // Only initialize entity data if empty or missing (require at least 1 item)
  if (needsInit(STORAGE_KEYS.EVENTS, 1)) {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(sampleEvents));
  }
  if (needsInit(STORAGE_KEYS.ACTIVITIES, 1)) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(sampleActivities));
  }
  if (needsInit(STORAGE_KEYS.SHOPS, 1)) {
    localStorage.setItem(STORAGE_KEYS.SHOPS, JSON.stringify(sampleShops));
  }
  if (needsInit(STORAGE_KEYS.LOCATIONS, 1)) {
    localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(sampleLocations));
  }
  if (needsInit(STORAGE_KEYS.ANNOUNCEMENTS, 1)) {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(sampleAnnouncements));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([]));
  }
  if (needsInit(STORAGE_KEYS.STAFF_USERS, 1)) {
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(sampleStaffUsers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS)) {
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify({
      pageViews: {},
      searches: [],
      bookings: 0,
      aiQuestions: [],
    }));
  }
}

// Force reset all data to sample data (useful for debugging)
function resetAllData() {
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(sampleEvents));
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(sampleActivities));
  localStorage.setItem(STORAGE_KEYS.SHOPS, JSON.stringify(sampleShops));
  localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(sampleLocations));
  localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(sampleAnnouncements));
  localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(sampleStaffUsers));
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([]));
  localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify({
    pageViews: {},
    searches: [],
    bookings: 0,
    aiQuestions: [],
  }));
  console.log("All data reset to sample data");
}

// Ensure all data exists - called on every page load
function ensureAllDataExists() {
  let needsRefresh = false;

  // Check each data type
  const dataChecks = [
    { key: STORAGE_KEYS.EVENTS, sample: sampleEvents, name: 'events' },
    { key: STORAGE_KEYS.ACTIVITIES, sample: sampleActivities, name: 'activities' },
    { key: STORAGE_KEYS.SHOPS, sample: sampleShops, name: 'shops' },
    { key: STORAGE_KEYS.LOCATIONS, sample: sampleLocations, name: 'locations' },
    { key: STORAGE_KEYS.ANNOUNCEMENTS, sample: sampleAnnouncements, name: 'announcements' },
    { key: STORAGE_KEYS.STAFF_USERS, sample: sampleStaffUsers, name: 'staff' },
  ];

  dataChecks.forEach(({ key, sample, name }) => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) {
        console.log(`Missing ${name} data - initializing...`);
        localStorage.setItem(key, JSON.stringify(sample));
        needsRefresh = true;
      } else {
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed) || parsed.length === 0) {
          console.log(`Empty ${name} data - initializing...`);
          localStorage.setItem(key, JSON.stringify(sample));
          needsRefresh = true;
        }
      }
    } catch (e) {
      console.log(`Corrupted ${name} data - reinitializing...`);
      localStorage.setItem(key, JSON.stringify(sample));
      needsRefresh = true;
    }
  });

  // Check if events are all in the past
  try {
    const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || '[]');
    const now = new Date();
    const hasUpcomingEvents = events.some(e => new Date(e.start_time) >= now);
    if (!hasUpcomingEvents && events.length > 0) {
      console.log("All events are in the past - refreshing with current dates...");
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(sampleEvents));
      needsRefresh = true;
    }
  } catch (e) {
    // Already handled above
  }

  // Initialize other required data
  if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS)) {
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify({
      pageViews: {},
      searches: [],
      bookings: 0,
      aiQuestions: [],
    }));
  }

  return needsRefresh;
}

// Make reset function available globally for debugging
if (typeof window !== 'undefined') {
  window.resetGraciaData = resetAllData;

  // Ensure all data exists on every page load
  const wasRefreshed = ensureAllDataExists();
  if (wasRefreshed) {
    console.log("✅ Sample data initialized successfully");
  }
}

// Helper to generate unique IDs
function generateId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Helper to notify other tabs AND current tab about data changes
function notifyDataChange(storageKey) {
  // Dispatch custom event for current tab
  window.dispatchEvent(new CustomEvent('gracia-data-change', {
    detail: { key: storageKey }
  }));

  // Manually trigger storage event for other tabs by writing a timestamp
  const syncKey = 'gracia_sync_timestamp';
  localStorage.setItem(syncKey, Date.now().toString());
}

// Helper to simulate network delay (makes UI feel more realistic)
function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Map storage keys to sample data for auto-recovery
const SAMPLE_DATA_MAP = {
  [STORAGE_KEYS.EVENTS]: sampleEvents,
  [STORAGE_KEYS.ACTIVITIES]: sampleActivities,
  [STORAGE_KEYS.SHOPS]: sampleShops,
  [STORAGE_KEYS.LOCATIONS]: sampleLocations,
  [STORAGE_KEYS.ANNOUNCEMENTS]: sampleAnnouncements,
  [STORAGE_KEYS.STAFF_USERS]: sampleStaffUsers,
};

// Generic CRUD operations for entities
function createEntityService(storageKey, idPrefix) {
  return {
    async list(orderBy = "", limit = 100) {
      await delay(200);
      let data = JSON.parse(localStorage.getItem(storageKey) || "[]");

      // Auto-recover: If data is empty and we have sample data, initialize it
      if ((!data || data.length === 0) && SAMPLE_DATA_MAP[storageKey]) {
        console.log(`Auto-recovering empty data for ${storageKey}`);
        data = SAMPLE_DATA_MAP[storageKey];
        localStorage.setItem(storageKey, JSON.stringify(data));
      }

      // Handle ordering
      if (orderBy) {
        const desc = orderBy.startsWith("-");
        const field = desc ? orderBy.slice(1) : orderBy;
        data.sort((a, b) => {
          const aVal = a[field];
          const bVal = b[field];
          if (desc) return aVal > bVal ? -1 : 1;
          return aVal > bVal ? 1 : -1;
        });
      }

      // Handle limit
      if (limit && limit < data.length) {
        data = data.slice(0, limit);
      }

      return data;
    },

    async get(id) {
      await delay(100);
      const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const item = data.find((d) => d.id === id);
      if (!item) throw new Error("Item not found");
      return item;
    },

    async create(itemData) {
      await delay(200);
      const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const newItem = {
        ...itemData,
        id: generateId(idPrefix),
        created_at: new Date().toISOString(),
      };
      data.push(newItem);
      localStorage.setItem(storageKey, JSON.stringify(data));
      notifyDataChange(storageKey);
      return newItem;
    },

    async update(id, updates) {
      await delay(200);
      const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const index = data.findIndex((d) => d.id === id);
      if (index === -1) throw new Error("Item not found");
      data[index] = { ...data[index], ...updates, updated_at: new Date().toISOString() };
      localStorage.setItem(storageKey, JSON.stringify(data));
      notifyDataChange(storageKey);
      return data[index];
    },

    async delete(id) {
      await delay(200);
      const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const filtered = data.filter((d) => d.id !== id);
      localStorage.setItem(storageKey, JSON.stringify(filtered));
      notifyDataChange(storageKey);
      return { success: true };
    },
  };
}

// Auth service
const authService = {
  async login(email, password, rememberMe = false) {
    await delay(500);

    // Check if user exists
    const users = JSON.parse(localStorage.getItem("gracia_users") || "[]");
    const user = users.find((u) => u.email === email);

    if (!user) {
      throw new Error("User not found. Please sign up first.");
    }

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      throw new Error("Invalid password");
    }

    // Store current user (without password)
    const { password: _, ...safeUser } = user;

    // Clear any existing sessions
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.USER_PERSISTENT);
    sessionStorage.removeItem(STORAGE_KEYS.USER);

    if (rememberMe) {
      // Persistent storage - survives browser close
      localStorage.setItem(STORAGE_KEYS.USER_PERSISTENT, JSON.stringify(safeUser));
    } else {
      // Session storage - cleared when browser closes
      sessionStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(safeUser));
    }

    // Also store in regular localStorage for backwards compatibility
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(safeUser));

    return safeUser;
  },

  async register(userData, rememberMe = false) {
    await delay(500);

    const users = JSON.parse(localStorage.getItem("gracia_users") || "[]");

    // Check if email exists
    if (users.find((u) => u.email === userData.email)) {
      throw new Error("Email already registered");
    }

    // Hash the password before storing
    const hashedPassword = await hashPassword(userData.password);

    const newUser = {
      id: generateId("user"),
      ...userData,
      password: hashedPassword,
      created_at: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem("gracia_users", JSON.stringify(users));

    // Auto login after register
    const { password: _, ...safeUser } = newUser;

    // Clear any existing sessions
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.USER_PERSISTENT);
    sessionStorage.removeItem(STORAGE_KEYS.USER);

    if (rememberMe) {
      // Persistent storage - survives browser close
      localStorage.setItem(STORAGE_KEYS.USER_PERSISTENT, JSON.stringify(safeUser));
    } else {
      // Session storage - cleared when browser closes
      sessionStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(safeUser));
    }

    // Also store in regular localStorage for backwards compatibility
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(safeUser));

    return safeUser;
  },

  async logout() {
    await delay(200);
    // Clear all user session data
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.USER_PERSISTENT);
    sessionStorage.removeItem(STORAGE_KEYS.USER);
    return { success: true };
  },

  async getCurrentUser() {
    await delay(100);

    // Check persistent storage first (remember me)
    let user = localStorage.getItem(STORAGE_KEYS.USER_PERSISTENT);
    if (user) {
      // Ensure it's also in the regular key for other parts of the app
      localStorage.setItem(STORAGE_KEYS.USER, user);
      return JSON.parse(user);
    }

    // Then check session storage
    user = sessionStorage.getItem(STORAGE_KEYS.USER);
    if (user) {
      return JSON.parse(user);
    }

    // Finally check regular localStorage (for backwards compatibility)
    user = localStorage.getItem(STORAGE_KEYS.USER);
    if (user) {
      return JSON.parse(user);
    }

    throw new Error("Not authenticated");
  },

  async updateProfile(data) {
    await delay(300);
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || "null");
    if (!user) throw new Error("Not authenticated");

    const updatedUser = { ...user, ...data, updated_at: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));

    // Also update in users list
    const users = JSON.parse(localStorage.getItem("gracia_users") || "[]");
    const index = users.findIndex((u) => u.id === user.id);
    if (index !== -1) {
      users[index] = { ...users[index], ...data };
      localStorage.setItem("gracia_users", JSON.stringify(users));
    }

    return updatedUser;
  },
};

// Bookings service
const bookingsService = {
  async create(eventId, bookingData) {
    await delay(300);

    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || "null");
    if (!user) {
      throw new Error("Please login to book events");
    }

    const bookings = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS) || "[]");

    // Check if already booked
    if (bookings.find((b) => b.event_id === eventId && b.user_id === user.id)) {
      throw new Error("You have already booked this event");
    }

    const newBooking = {
      id: generateId("booking"),
      event_id: eventId,
      user_id: user.id,
      ...bookingData,
      status: "confirmed",
      created_at: new Date().toISOString(),
    };

    bookings.push(newBooking);
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    return newBooking;
  },

  async list() {
    await delay(200);

    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || "null");
    if (!user) return [];

    const bookings = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS) || "[]");
    return bookings.filter((b) => b.user_id === user.id);
  },

  async cancel(bookingId) {
    await delay(200);

    const bookings = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS) || "[]");
    const index = bookings.findIndex((b) => b.id === bookingId);

    if (index === -1) throw new Error("Booking not found");

    bookings[index].status = "cancelled";
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    return bookings[index];
  },
};

// Simple AI/Chat service (local simulation) with LIVE DATA
const agentsService = {
  conversations: new Map(),
  subscribers: new Map(),

  // Helper to get live data from localStorage
  getLiveData() {
    const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || "[]");
    const activities = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES) || "[]");
    const shops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPS) || "[]");
    const locations = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOCATIONS) || "[]");
    const announcements = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS) || "[]");
    return { events, activities, shops, locations, announcements };
  },

  // Helper to format date nicely
  formatEventTime(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const timeStr = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

    if (date.toDateString() === today.toDateString()) {
      return `Today at ${timeStr}`;
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow at ${timeStr}`;
    } else {
      return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) + ` at ${timeStr}`;
    }
  },

  // Get today's events
  getTodaysEvents() {
    const { events } = this.getLiveData();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return events.filter(e => {
      const eventDate = new Date(e.start_time);
      return eventDate >= today && eventDate < tomorrow;
    }).sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
  },

  // Get upcoming events (next 7 days)
  getUpcomingEvents(limit = 5) {
    const { events } = this.getLiveData();
    const now = new Date();
    const weekFromNow = new Date(now);
    weekFromNow.setDate(weekFromNow.getDate() + 7);

    return events.filter(e => {
      const eventDate = new Date(e.start_time);
      return eventDate >= now && eventDate <= weekFromNow;
    }).sort((a, b) => new Date(a.start_time) - new Date(b.start_time)).slice(0, limit);
  },

  // Get open shops
  getOpenShops() {
    const { shops } = this.getLiveData();
    const now = new Date();
    const currentHour = now.getHours();

    return shops.filter(shop => {
      // Simple check - assume shops are open if current time is between 8-18
      return currentHour >= 8 && currentHour < 18;
    });
  },

  // Get activities by category
  getActivitiesByCategory(category) {
    const { activities } = this.getLiveData();
    if (!category) return activities;
    return activities.filter(a =>
      a.category?.toLowerCase().includes(category.toLowerCase()) ||
      a.tags?.some(t => t.toLowerCase().includes(category.toLowerCase()))
    );
  },

  // Get zone/location by name
  findZone(searchTerm) {
    const { locations } = this.getLiveData();
    const term = searchTerm.toLowerCase();
    return locations.find(loc =>
      loc.zone_name?.toLowerCase().includes(term) ||
      loc.zone_type?.toLowerCase().replace(/_/g, " ").includes(term)
    );
  },

  // Get active announcements
  getActiveAnnouncements() {
    const { announcements } = this.getLiveData();
    const now = new Date();
    return announcements.filter(a => {
      if (!a.is_active) return false;
      if (a.expires_at && new Date(a.expires_at) < now) return false;
      return true;
    });
  },

  async createConversation({ agent_name, metadata = {} }) {
    await delay(200);

    const conversationId = generateId("conv");
    const conversation = {
      id: conversationId,
      agent_name,
      metadata,
      messages: [],
      created_at: new Date().toISOString(),
      pageContext: metadata.pageContext || null,
    };

    this.conversations.set(conversationId, conversation);
    return conversation;
  },

  // Update conversation context (when user navigates pages)
  updateContext(conversationId, pageContext) {
    const conv = this.conversations.get(conversationId);
    if (conv) {
      conv.pageContext = pageContext;
    }
  },

  async addMessage(conversation, { role, content, pageContext }) {
    await delay(300);

    const conv = this.conversations.get(conversation.id);
    if (!conv) throw new Error("Conversation not found");

    // Update page context if provided
    if (pageContext) {
      conv.pageContext = pageContext;
    }

    // Add user message
    conv.messages.push({
      role,
      content,
      timestamp: new Date().toISOString(),
    });

    // Notify subscribers
    this.notifySubscribers(conversation.id);

    // If user message, generate AI response
    if (role === "user") {
      setTimeout(() => {
        const response = this.generateResponse(content, conv.pageContext);
        conv.messages.push({
          role: "assistant",
          content: response,
          timestamp: new Date().toISOString(),
        });
        this.notifySubscribers(conversation.id);
      }, 1000);
    }

    return conv;
  },

  generateResponse(userMessage, pageContext = null) {
    const lowerMsg = userMessage.toLowerCase();

    // Track AI question for analytics
    try {
      const analytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANALYTICS) || "{}");
      if (!analytics.aiQuestions) analytics.aiQuestions = [];
      analytics.aiQuestions.push({ question: userMessage, timestamp: new Date().toISOString() });
      // Keep only last 100 questions
      if (analytics.aiQuestions.length > 100) {
        analytics.aiQuestions = analytics.aiQuestions.slice(-100);
      }
      localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
    } catch (e) {
      console.error("Failed to track AI question", e);
    }

    // First, try to find a matching FAQ from knowledge base
    const matchingFaq = this.findMatchingFaq(lowerMsg);
    if (matchingFaq) {
      return matchingFaq.answer;
    }

    // Check for policy-related questions
    if (lowerMsg.includes("rule") || lowerMsg.includes("guideline") || lowerMsg.includes("policy")) {
      return policies.visitorGuidelines.content;
    }

    if (lowerMsg.includes("emergency") || lowerMsg.includes("first aid") || lowerMsg.includes("accident")) {
      return policies.emergencyInfo.content;
    }

    if (lowerMsg.includes("privacy") || lowerMsg.includes("data")) {
      return policies.privacyPolicy.content;
    }

    // ============ LIVE DATA RESPONSES ============

    // TODAY'S EVENTS - Time-aware response
    if (lowerMsg.includes("today") && (lowerMsg.includes("event") || lowerMsg.includes("happening") || lowerMsg.includes("on"))) {
      const todaysEvents = this.getTodaysEvents();
      if (todaysEvents.length === 0) {
        return "There are no scheduled events for today, but there's still plenty to do! Check out our daily activities like guided farm walks, animal feeding sessions, and exploring the greenhouses.";
      }

      let response = `**Today's Events** (${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}):\n\n`;
      todaysEvents.forEach(event => {
        const time = new Date(event.start_time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        response += `• **${event.title}** - ${time}\n`;
        if (event.short_description) {
          response += `  ${event.short_description}\n`;
        }
      });
      response += "\nWould you like more details about any of these events?";
      return response;
    }

    // UPCOMING EVENTS
    if (lowerMsg.includes("event") || lowerMsg.includes("happening") || lowerMsg.includes("upcoming") || lowerMsg.includes("schedule")) {
      const upcomingEvents = this.getUpcomingEvents(5);
      if (upcomingEvents.length === 0) {
        return "We don't have any events scheduled for the next few days, but stay tuned! In the meantime, enjoy our daily activities and explore the farm.";
      }

      let response = "**Upcoming Events:**\n\n";
      upcomingEvents.forEach(event => {
        response += `• **${event.title}** - ${this.formatEventTime(event.start_time)}\n`;
      });
      response += "\nCheck the Events page for full details and booking!";
      return response;
    }

    // ACTIVITIES - With live data
    if (lowerMsg.includes("activity") || lowerMsg.includes("activities") || lowerMsg.includes("do")) {
      const { activities } = this.getLiveData();

      // Check for specific category
      let filteredActivities = activities;
      let categoryLabel = "";

      if (lowerMsg.includes("kid") || lowerMsg.includes("child") || lowerMsg.includes("family")) {
        filteredActivities = activities.filter(a =>
          a.tags?.some(t => ["family", "kids", "children"].includes(t.toLowerCase())) ||
          a.age_group?.toLowerCase().includes("kid") ||
          a.age_group?.toLowerCase().includes("all")
        );
        categoryLabel = " for families";
      } else if (lowerMsg.includes("workshop")) {
        filteredActivities = activities.filter(a =>
          a.category?.toLowerCase().includes("workshop") ||
          a.tags?.some(t => t.toLowerCase().includes("workshop"))
        );
        categoryLabel = " workshops";
      }

      if (filteredActivities.length === 0) {
        return "I couldn't find specific activities matching that. Here's what we generally offer:\n\n- Guided Farm Walks\n- Animal Feeding Sessions\n- Nature Workshops\n- Kids Play Zone\n\nVisit the Activities page for more!";
      }

      let response = `**Available Activities${categoryLabel}:**\n\n`;
      filteredActivities.slice(0, 5).forEach(activity => {
        response += `• **${activity.name}**`;
        if (activity.typical_time) response += ` (${activity.typical_time})`;
        response += "\n";
        if (activity.short_description) {
          response += `  ${activity.short_description}\n`;
        }
      });

      if (filteredActivities.length > 5) {
        response += `\n...and ${filteredActivities.length - 5} more! Visit the Activities page to see all.`;
      }
      return response;
    }

    // SHOPS - With live data
    if (lowerMsg.includes("shop") || lowerMsg.includes("buy") || lowerMsg.includes("gift") || lowerMsg.includes("store")) {
      const { shops } = this.getLiveData();

      if (shops.length === 0) {
        return "Our shops include the Farm Fresh Market, Nature's Gift Shop, and more. Visit the Shops page for details!";
      }

      let response = "**Our Shops:**\n\n";
      shops.forEach(shop => {
        response += `• **${shop.name}**`;
        if (shop.opening_hours) response += ` (${shop.opening_hours})`;
        response += "\n";
        if (shop.description) {
          response += `  ${shop.description.substring(0, 80)}${shop.description.length > 80 ? "..." : ""}\n`;
        }
      });
      return response;
    }

    // FOOD & CAFE - With live data
    if (lowerMsg.includes("food") || lowerMsg.includes("eat") || lowerMsg.includes("coffee") || lowerMsg.includes("café") || lowerMsg.includes("cafe") || lowerMsg.includes("hungry") || lowerMsg.includes("lunch") || lowerMsg.includes("breakfast")) {
      const { shops } = this.getLiveData();
      const foodShops = shops.filter(s =>
        s.category?.toLowerCase().includes("food") ||
        s.category?.toLowerCase().includes("cafe") ||
        s.name?.toLowerCase().includes("café") ||
        s.name?.toLowerCase().includes("cafe") ||
        s.name?.toLowerCase().includes("bakery")
      );

      if (foodShops.length === 0) {
        return `Hungry? We've got you covered!\n\n- **Gracia Farm Café** - Fresh farm-to-table meals (${graciaInfo.openingHours.cafe})\n- **Artisan Bakery** - Sourdough bread & pastries (${graciaInfo.openingHours.bakery})\n\nBoth are located in the Farm Shop & Café zone!`;
      }

      let response = "**Food & Drinks:**\n\n";
      foodShops.forEach(shop => {
        response += `• **${shop.name}**`;
        if (shop.opening_hours) response += ` (${shop.opening_hours})`;
        response += "\n";
        if (shop.description) {
          response += `  ${shop.description.substring(0, 100)}${shop.description.length > 100 ? "..." : ""}\n`;
        }
      });
      response += "\nI recommend our signature farm breakfast!";
      return response;
    }

    // ZONES & DIRECTIONS - With live data
    if (lowerMsg.includes("map") || lowerMsg.includes("direction") || lowerMsg.includes("where") || lowerMsg.includes("find") || lowerMsg.includes("navigate") || lowerMsg.includes("zone") || lowerMsg.includes("area")) {
      // Check if asking about a specific zone
      const { locations } = this.getLiveData();

      // Look for zone mentions
      const zoneKeywords = ["greenhouse", "animal", "training", "kid", "play", "shop", "café", "cafe", "entrance", "parking"];
      const mentionedZone = zoneKeywords.find(z => lowerMsg.includes(z));

      if (mentionedZone) {
        const zone = this.findZone(mentionedZone);
        if (zone) {
          let response = `**${zone.zone_name}**\n\n`;
          if (zone.description) response += `${zone.description}\n\n`;
          if (zone.is_closed) {
            response += `⚠️ **Currently Closed:** ${zone.closure_reason || "Temporarily unavailable"}\n\n`;
          }
          response += "📍 Check the Map page to see the exact location!";
          return response;
        }
      }

      // General map/directions response with live zones
      let response = "**Gracia Farm Zones:**\n\n";
      locations.forEach(loc => {
        const emoji = {
          greenhouse: "🌿",
          animal_yard: "🐐",
          training_centre: "🎓",
          kids_zone: "👶",
          shops: "🛒",
          entrance: "🚪",
          parking: "🅿️"
        }[loc.zone_type] || "📍";

        response += `${emoji} **${loc.zone_name}**`;
        if (loc.is_closed) response += " *(Closed)*";
        response += "\n";
      });
      response += "\nTap any zone on the **Map** page for details and navigation!";
      return response;
    }

    // ANNOUNCEMENTS
    if (lowerMsg.includes("announcement") || lowerMsg.includes("news") || lowerMsg.includes("update") || lowerMsg.includes("alert")) {
      const activeAnnouncements = this.getActiveAnnouncements();
      if (activeAnnouncements.length === 0) {
        return "No special announcements at the moment. Check the Home page regularly for updates!";
      }

      let response = "**Current Announcements:**\n\n";
      activeAnnouncements.slice(0, 3).forEach(ann => {
        const icon = ann.type === "alert" ? "🚨" : ann.type === "event" ? "🎉" : "📢";
        response += `${icon} **${ann.title}**\n${ann.message}\n\n`;
      });
      return response;
    }

    // KIDS / FAMILY - Enhanced with live data
    if (lowerMsg.includes("kid") || lowerMsg.includes("child") || lowerMsg.includes("family")) {
      const { activities, locations } = this.getLiveData();
      const kidsActivities = activities.filter(a =>
        a.tags?.some(t => ["family", "kids", "children"].includes(t.toLowerCase())) ||
        a.age_group?.toLowerCase().includes("all")
      );
      const kidsZone = locations.find(l => l.zone_type === "kids_zone");

      let response = "**Family-Friendly at Gracia:**\n\n";

      if (kidsZone) {
        response += `🎪 **${kidsZone.zone_name}**\n${kidsZone.description || "Fun for all ages!"}\n\n`;
      }

      if (kidsActivities.length > 0) {
        response += "**Activities for Kids:**\n";
        kidsActivities.slice(0, 4).forEach(a => {
          response += `• ${a.name}\n`;
        });
      }

      response += "\nMost activities are suitable for ages 3 and up!";
      return response;
    }

    // PAGE CONTEXT AWARENESS
    if (pageContext) {
      if (pageContext === "Events" && (lowerMsg.includes("this") || lowerMsg.includes("here") || lowerMsg.includes("page"))) {
        const upcomingEvents = this.getUpcomingEvents(3);
        return `You're on the Events page! Here you can see all upcoming events at Gracia.\n\n**Next up:**\n${upcomingEvents.map(e => `• ${e.title} - ${this.formatEventTime(e.start_time)}`).join("\n")}\n\nTap any event for more details!`;
      }
      if (pageContext === "MapZones" && (lowerMsg.includes("this") || lowerMsg.includes("here"))) {
        return "You're on the Map page! Here you can:\n\n• See all zones at Gracia\n• Tap markers to see what's in each area\n• Find events and activities by location\n• Check if any zones are closed\n\nYour location is shown if GPS is enabled!";
      }
      if (pageContext === "Activities" && (lowerMsg.includes("this") || lowerMsg.includes("here"))) {
        return "You're on the Activities page! Browse all the experiences available at Gracia. Use the filters to find activities by category or suitable age group.";
      }
      if (pageContext === "Shops" && (lowerMsg.includes("this") || lowerMsg.includes("here"))) {
        return "You're on the Shops page! Here you can see all our shops, their opening hours, and what they offer. Look for the 'Open Now' badge for shops currently open.";
      }
    }

    // HOURS - With graciaInfo
    if (lowerMsg.includes("hour") || lowerMsg.includes("open") || lowerMsg.includes("time") || lowerMsg.includes("close")) {
      return `**Opening Hours:**\n- Farm: ${graciaInfo.openingHours.general}\n- Café: ${graciaInfo.openingHours.cafe}\n- Shops: ${graciaInfo.openingHours.shops}\n- Last entry: ${graciaInfo.openingHours.lastEntry}\n\nWe're open every day including weekends and holidays!`;
    }

    if (lowerMsg.includes("parking") || lowerMsg.includes("car")) {
      return "**Parking Info:**\n- Free parking for all visitors\n- Located near the main entrance\n- Electric vehicle charging available\n- Accessible parking spaces near entrance\n\nFollow signs from the main road!";
    }

    // GREETINGS
    if (lowerMsg.includes("hello") || lowerMsg.includes("hi") || lowerMsg.includes("hey") || lowerMsg.includes("good morning") || lowerMsg.includes("good afternoon")) {
      const todaysEvents = this.getTodaysEvents();
      let response = `Hello! Welcome to ${graciaInfo.name}! 🌱\n\n`;

      if (todaysEvents.length > 0) {
        response += `**Happening today:** ${todaysEvents[0].title} at ${new Date(todaysEvents[0].start_time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}\n\n`;
      }

      response += "How can I help you today? Ask me about:\n- Events & activities\n- Food & shopping\n- Directions & zones";
      return response;
    }

    if (lowerMsg.includes("thank")) {
      return "You're welcome! Enjoy your visit to Gracia. 🌿 If you have any more questions, I'm always here to help!";
    }

    if (lowerMsg.includes("bye") || lowerMsg.includes("goodbye")) {
      return "Goodbye! Thank you for visiting Gracia. Have a wonderful day! 🌱";
    }

    // DEFAULT - Context-aware
    let defaultResponse = "I'd be happy to help! Here's what I can tell you about:\n\n";
    defaultResponse += "• **Events** - What's happening today & upcoming\n";
    defaultResponse += "• **Activities** - Farm experiences & workshops\n";
    defaultResponse += "• **Food & Shops** - Where to eat and shop\n";
    defaultResponse += "• **Directions** - Navigate the farm zones\n";
    defaultResponse += "• **Hours** - Opening times\n";
    defaultResponse += "• **Rules** - Visitor guidelines\n\n";

    const todaysEvents = this.getTodaysEvents();
    if (todaysEvents.length > 0) {
      defaultResponse += `💡 *Tip: There are ${todaysEvents.length} event${todaysEvents.length > 1 ? "s" : ""} happening today!*`;
    }

    return defaultResponse;
  },

  // Find matching FAQ from knowledge base
  findMatchingFaq(query) {
    const words = query.toLowerCase().split(/\s+/);
    let bestMatch = null;
    let bestScore = 0;

    for (const faq of faqs) {
      let score = 0;

      // Check keywords
      for (const keyword of faq.keywords) {
        if (words.some(word => word.includes(keyword) || keyword.includes(word))) {
          score += 2;
        }
      }

      // Check question similarity
      const questionWords = faq.question.toLowerCase().split(/\s+/);
      for (const qWord of questionWords) {
        if (words.includes(qWord) && qWord.length > 3) {
          score += 1;
        }
      }

      if (score > bestScore && score >= 2) {
        bestScore = score;
        bestMatch = faq;
      }
    }

    return bestMatch;
  },

  subscribeToConversation(conversationId, callback) {
    if (!this.subscribers.has(conversationId)) {
      this.subscribers.set(conversationId, new Set());
    }
    this.subscribers.get(conversationId).add(callback);

    // Immediately call with current data
    const conv = this.conversations.get(conversationId);
    if (conv) {
      callback({ messages: conv.messages });
    }

    // Return unsubscribe function
    return () => {
      const subs = this.subscribers.get(conversationId);
      if (subs) {
        subs.delete(callback);
      }
    };
  },

  notifySubscribers(conversationId) {
    const subs = this.subscribers.get(conversationId);
    const conv = this.conversations.get(conversationId);
    if (subs && conv) {
      subs.forEach((callback) => {
        callback({ messages: conv.messages });
      });
    }
  },
};

// Admin/Staff authentication service
const adminAuthService = {
  async login(email, password, rememberMe = true) {
    await delay(500);

    const staffUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS) || "[]");
    const staff = staffUsers.find((s) => s.email === email);

    if (!staff) {
      throw new Error("Staff account not found");
    }

    const isValid = await verifyPassword(password, staff.password);
    if (!isValid) {
      throw new Error("Invalid password");
    }

    // Store current staff user (without password)
    const { password: _, ...safeStaff } = staff;
    const staffWithPermissions = {
      ...safeStaff,
      rolePermissions: rolePermissions[staff.role] || rolePermissions.support,
    };

    // Clear any existing staff sessions
    localStorage.removeItem(STORAGE_KEYS.STAFF_USER);
    localStorage.removeItem(STORAGE_KEYS.STAFF_USER_PERSISTENT);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF_USER);

    if (rememberMe) {
      // Persistent storage - survives browser close, stays logged in
      localStorage.setItem(STORAGE_KEYS.STAFF_USER_PERSISTENT, JSON.stringify(staffWithPermissions));
    } else {
      // Session storage - cleared when browser closes
      sessionStorage.setItem(STORAGE_KEYS.STAFF_USER, JSON.stringify(staffWithPermissions));
    }

    // Also store in regular localStorage for backwards compatibility
    localStorage.setItem(STORAGE_KEYS.STAFF_USER, JSON.stringify(staffWithPermissions));

    return staffWithPermissions;
  },

  async logout() {
    await delay(200);
    // Clear all staff session data
    localStorage.removeItem(STORAGE_KEYS.STAFF_USER);
    localStorage.removeItem(STORAGE_KEYS.STAFF_USER_PERSISTENT);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF_USER);
    return { success: true };
  },

  async getCurrentStaff() {
    await delay(100);

    // Check persistent storage first (remember me - default for staff)
    let staff = localStorage.getItem(STORAGE_KEYS.STAFF_USER_PERSISTENT);
    if (staff) {
      // Ensure it's also in the regular key for other parts of the app
      localStorage.setItem(STORAGE_KEYS.STAFF_USER, staff);
      return JSON.parse(staff);
    }

    // Then check session storage
    staff = sessionStorage.getItem(STORAGE_KEYS.STAFF_USER);
    if (staff) {
      return JSON.parse(staff);
    }

    // Finally check regular localStorage (for backwards compatibility)
    staff = localStorage.getItem(STORAGE_KEYS.STAFF_USER);
    if (staff) {
      return JSON.parse(staff);
    }

    return null;
  },

  // Alias for consistency with the Login page
  async getCurrentUser() {
    return this.getCurrentStaff();
  },

  async checkPermission(area) {
    const staff = await this.getCurrentStaff();
    if (!staff) return false;

    const perms = staff.rolePermissions;
    if (!perms) return false;

    return perms.areas.includes(area) || perms.areas.includes("all");
  },

  async canCreate() {
    const staff = await this.getCurrentStaff();
    return staff?.rolePermissions?.canCreate || false;
  },

  async canEdit() {
    const staff = await this.getCurrentStaff();
    return staff?.rolePermissions?.canEdit || false;
  },

  async canDelete() {
    const staff = await this.getCurrentStaff();
    return staff?.rolePermissions?.canDelete || false;
  },

  async listStaff() {
    await delay(200);
    const staffUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS) || "[]");
    return staffUsers.map(({ password, ...rest }) => rest);
  },

  async createStaff(staffData) {
    await delay(300);
    const currentStaff = await this.getCurrentStaff();
    if (!currentStaff?.rolePermissions?.canManageStaff) {
      throw new Error("No permission to manage staff");
    }

    const staffUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS) || "[]");

    if (staffUsers.find((s) => s.email === staffData.email)) {
      throw new Error("Email already exists");
    }

    // Hash the password before storing
    const hashedPassword = staffData.password ? await hashPassword(staffData.password) : null;

    const newStaff = {
      id: generateId("staff"),
      ...staffData,
      password: hashedPassword,
      created_at: new Date().toISOString(),
    };

    staffUsers.push(newStaff);
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(staffUsers));

    const { password, ...safeStaff } = newStaff;
    return safeStaff;
  },

  async updateStaff(staffId, updates) {
    await delay(300);
    const currentStaff = await this.getCurrentStaff();
    if (!currentStaff?.rolePermissions?.canManageStaff) {
      throw new Error("No permission to manage staff");
    }

    const staffUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS) || "[]");
    const index = staffUsers.findIndex((s) => s.id === staffId);

    if (index === -1) throw new Error("Staff not found");

    staffUsers[index] = { ...staffUsers[index], ...updates, updated_at: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(staffUsers));

    const { password, ...safeStaff } = staffUsers[index];
    return safeStaff;
  },

  async deleteStaff(staffId) {
    await delay(300);
    const currentStaff = await this.getCurrentStaff();
    if (!currentStaff?.rolePermissions?.canManageStaff) {
      throw new Error("No permission to manage staff");
    }

    if (currentStaff.id === staffId) {
      throw new Error("Cannot delete your own account");
    }

    const staffUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS) || "[]");
    const filtered = staffUsers.filter((s) => s.id !== staffId);
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(filtered));

    return { success: true };
  },
};

// Analytics service for admin dashboard
const analyticsService = {
  async trackPageView(page) {
    const analytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANALYTICS) || "{}");
    analytics.pageViews = analytics.pageViews || {};
    analytics.pageViews[page] = (analytics.pageViews[page] || 0) + 1;
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
  },

  async trackSearch(query) {
    const analytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANALYTICS) || "{}");
    analytics.searches = analytics.searches || [];
    analytics.searches.push({ query, timestamp: new Date().toISOString() });
    // Keep only last 100 searches
    if (analytics.searches.length > 100) {
      analytics.searches = analytics.searches.slice(-100);
    }
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
  },

  async trackAIQuestion(question) {
    const analytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANALYTICS) || "{}");
    analytics.aiQuestions = analytics.aiQuestions || [];
    analytics.aiQuestions.push({ question, timestamp: new Date().toISOString() });
    // Keep only last 100 questions
    if (analytics.aiQuestions.length > 100) {
      analytics.aiQuestions = analytics.aiQuestions.slice(-100);
    }
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
  },

  async getAnalytics() {
    await delay(200);
    const analytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANALYTICS) || "{}");
    const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || "[]");
    const bookings = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS) || "[]");
    const activities = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES) || "[]");
    const shops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPS) || "[]");

    return {
      ...analytics,
      totalEvents: events.length,
      totalActivities: activities.length,
      totalShops: shops.length,
      totalBookings: bookings.length,
      recentBookings: bookings.slice(-10).reverse(),
      topSearches: this.getTopSearches(analytics.searches || []),
      topAIQuestions: this.getTopQuestions(analytics.aiQuestions || []),
    };
  },

  getTopSearches(searches) {
    const counts = {};
    searches.forEach((s) => {
      const q = s.query.toLowerCase();
      counts[q] = (counts[q] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([query, count]) => ({ query, count }));
  },

  getTopQuestions(questions) {
    const counts = {};
    questions.forEach((q) => {
      const text = q.question.toLowerCase().slice(0, 50);
      counts[text] = (counts[text] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([question, count]) => ({ question, count }));
  },
};

// Export the complete API service
export const api = {
  entities: {
    Event: createEntityService(STORAGE_KEYS.EVENTS, "evt"),
    Activity: createEntityService(STORAGE_KEYS.ACTIVITIES, "act"),
    Shop: createEntityService(STORAGE_KEYS.SHOPS, "shop"),
    Location: createEntityService(STORAGE_KEYS.LOCATIONS, "loc"),
    Announcement: createEntityService(STORAGE_KEYS.ANNOUNCEMENTS, "ann"),
  },
  auth: authService,
  adminAuth: adminAuthService,
  bookings: bookingsService,
  agents: agentsService,
  analytics: analyticsService,
  rolePermissions,
};

export default api;
