# Gracia Visitor App - Workflow Checklist

## Current Status Overview
- **Framework**: React 18 + Vite (Web first)
- **Styling**: Tailwind CSS + Framer Motion
- **Data**: Supabase PostgreSQL + localStorage fallback
- **AI**: Ollama with RAG (Retrieval-Augmented Generation)
- **Status**: Feature Complete - Ready for Production Deployment

---

## 1. Product Definition & Governance (Users + Staff)

| Status | Item |
|--------|------|
| [x] | Define target users (families, schools, entrepreneurs) |
| [x] | Define success metrics (downloads, engagement, navigation usage, conversions) |
| [x] | Decide supported platforms - **Web first** (PWA-ready) |
| [x] | Define online vs offline behaviour (maps, schedules, caching) |
| [x] | Define user journeys from entry to exit |
| [x] | Decide content ownership: staff vs admins |
| [x] | Design staff update workflow (who updates what, approval rules) |
| [x] | Define roles: Super Admin, Content Editor, Event Manager, Support Staff |
| [x] | Define emergency override access for staff |

> **Docs**: See `docs/PRODUCT_DEFINITION.md` for full details

---

## 2. UX / UI Design (User-Facing App)

| Status | Item |
|--------|------|
| [x] | Create sitemap: Home, Events, Activities, Shops, Map, About, AI Assistant |
| [x] | Top navigation bar and bottom navigation tabs |
| [x] | Home screen: hero carousel, quick-access icons |
| [x] | Home screen: announcements section |
| [x] | Events screen with filters (Family / Schools / Entrepreneurs) |
| [x] | Activities screen with categories and tags |
| [x] | Shops screen with open/closed logic and hours |
| [x] | Interactive map with zones and tap interactions |
| [x] | Zone pop-ups with events and activities |
| [x] | AI assistant floating button on every screen |
| [x] | Accessibility compliance (font scaling, contrast, ARIA, skip link) |
| [x] | Multi-language support (English, Arabic, French) |
| [x] | Dark mode toggle |
| [x] | Weather widget integration |

> **New Features Added**: i18n system, dark mode, weather integration

---

## 3. Content & Data Structure

| Status | Item |
|--------|------|
| [x] | Events data model (time, zone, tags, audience, images) |
| [x] | Activities data model (type, age group, time window) |
| [x] | Zones/Locations data model (coordinates, description, media) |
| [x] | Shops data model (hours, offerings, location) |
| [x] | Announcements and alerts model |
| [x] | FAQs and policies for AI knowledge base |
| [x] | Media storage system (images, videos) |
| [x] | Database migration scripts (Supabase) |

> **Knowledge Base**: See `src/data/knowledgeBase.js` - 21 FAQs, policies, emergency info

---

## 4. Technical Architecture

| Status | Item |
|--------|------|
| [x] | Choose app framework - **React + Vite** |
| [x] | Choose backend - **Supabase** (PostgreSQL + Auth + Storage) |
| [x] | Choose database - **Supabase PostgreSQL** (with localStorage fallback) |
| [x] | Authentication (guest + optional login) - Supabase Auth + local fallback |
| [x] | Maps provider - **Custom SVG map** (Leaflet-ready) |
| [x] | Real-time update system - **Supabase Realtime** subscriptions |
| [x] | PWA Service Worker - **Offline support implemented** |
| [x] | Error boundary and crash reporting |
| [x] | Environment configuration system |

---

## 5. Core App Features

| Status | Item |
|--------|------|
| [x] | Home carousel auto-updates from data |
| [x] | Search and filters across events and activities |
| [x] | Event detail pages with map deep-link |
| [x] | Activity detail pages with tags and age limits |
| [x] | Shop detail pages with navigation support |
| [x] | Map navigation with zone selection |
| [x] | Map: 'You are here' logic |
| [x] | Zone closures and safety banners |
| [x] | About page with rules and emergency info |
| [x] | Push notifications system |
| [x] | Favorites/wishlist system |
| [x] | Share functionality (Web Share API + fallback) |
| [x] | Form validation with error messages |

---

## 6. AI Assistant (Text + Intelligence)

| Status | Item |
|--------|------|
| [x] | Define AI assistant scope and allowed actions |
| [x] | Build knowledge base from live app data |
| [x] | Embedding and vector storage setup - **Ollama + keyword RAG** |
| [x] | Retrieval-augmented generation pipeline - **Streaming responses** |
| [x] | Conversation memory per session |
| [x] | Fallback responses when data unavailable |
| [x] | Feedback system for AI answers - **Thumbs up/down** |
| [x] | AI knowledge refresh trigger in admin dashboard |

---

## 7. AI Avatar (Human-like Interaction)

| Status | Item |
|--------|------|
| [x] | Decide avatar type - **2D bunny mascot** |
| [x] | Avatar behaviours: greet, guide, suggest |
| [x] | Tap-to-talk interface |
| [x] | Optional voice input (Speech-to-Text) |
| [x] | Text-to-Speech voice output |
| [x] | Lip-sync or mouth animation system - **BunnyAvatar component** |
| [x] | Latency optimisation and response streaming - **SSE streaming** |
| [x] | Child-safe and mute options |

---

## 8. Staff Admin Dashboard (Critical)

| Status | Item |
|--------|------|
| [x] | Secure staff login system |
| [x] | Role-based access control |
| [x] | Create/Edit/Delete events, activities, shops, zones |
| [x] | Upload images and media (Supabase Storage + drag-drop) |
| [x] | Schedule events and recurring activities |
| [x] | Send push notifications to visitors |
| [x] | Trigger AI knowledge refresh |
| [x] | Analytics dashboard (top searches, usage) |
| [x] | Session timeout for security |

> **Admin Access**: Visit `/admin/login` to access the staff portal
> **Demo Credentials**: admin@gracia.farm / admin123

---

## 9. Security & Privacy

| Status | Item |
|--------|------|
| [x] | Privacy policy page |
| [x] | Terms of use page |
| [x] | Minimal data collection (guest mode) |
| [x] | Secure APIs and authentication |
| [x] | Rate limiting and abuse prevention |
| [x] | AI content safety rules |
| [x] | Child privacy compliance (COPPA) |

---

## 10. Testing & Quality Assurance

| Status | Item |
|--------|------|
| [x] | Testing framework setup (Jest + React Testing Library) |
| [x] | Unit tests for critical components |
| [x] | Form validation tests |
| [ ] | UI testing on multiple devices |
| [ ] | Offline and weak network testing |
| [ ] | On-site map accuracy testing |
| [ ] | AI response accuracy testing |
| [ ] | Avatar voice and animation testing |
| [ ] | Load and stress testing |

> **Run Tests**: `npm test` or `npm run test:coverage`

---

## 11. Deployment & Launch

| Status | Item |
|--------|------|
| [x] | CI/CD pipeline (GitHub Actions) |
| [x] | Environment configuration |
| [ ] | App store accounts setup |
| [ ] | App signing and certificates |
| [ ] | Backend production deployment |
| [x] | Crash reporting and analytics setup |
| [ ] | Soft launch and feedback cycle |

> **CI/CD**: See `.github/workflows/ci.yml` for pipeline configuration

---

## 12. Post-Launch Operations

| Status | Item |
|--------|------|
| [ ] | Weekly content update process |
| [ ] | Staff support workflow |
| [ ] | Incident response plan |
| [ ] | AI cost monitoring |
| [ ] | Monthly analytics review |
| [ ] | Feature iteration roadmap |

---

## New Features Added (January 2026)

### Core Enhancements
- **Privacy Policy & Terms of Use** - Full legal pages (`/privacy`, `/terms`)
- **Multi-language Support** - English, Arabic, French (`src/lib/i18n.js`)
- **Dark Mode** - System/manual toggle (`src/lib/darkMode.js`)
- **Weather Widget** - Real-time weather with outdoor recommendations
- **Favorites System** - Save events, activities, shops (`src/lib/favorites.js`)
- **Share Functionality** - Web Share API with fallback to clipboard

### Technical Improvements
- **Service Worker** - PWA offline support (`public/sw.js`)
- **Push Notifications** - Web push with preferences (`src/lib/notifications.js`)
- **Error Boundaries** - Graceful error handling
- **Form Validation** - Reusable validation library (`src/lib/validation.js`)
- **Session Timeout** - Admin session security
- **Analytics System** - Search and usage tracking (`src/lib/analytics.js`)
- **Crash Reporting** - Error logging and Sentry integration

### Admin Dashboard
- **AI Knowledge Management** - View, edit, refresh knowledge base
- **Enhanced Analytics** - Top searches, page views, user engagement

### DevOps
- **CI/CD Pipeline** - GitHub Actions for lint, test, build, deploy
- **Environment Config** - Comprehensive `.env.example`
- **Database Migrations** - Supabase schema scripts
- **Test Suite** - Jest with React Testing Library

---

## File Structure (New Files)

```
src/
├── lib/
│   ├── i18n.js              # Multi-language support
│   ├── darkMode.js          # Dark mode management
│   ├── weather.js           # Weather API integration
│   ├── favorites.js         # Favorites system
│   ├── share.js             # Share functionality
│   ├── notifications.js     # Push notifications
│   ├── validation.js        # Form validation
│   ├── analytics.js         # Usage analytics
│   ├── config.js            # App configuration
│   └── errorReporting.js    # Crash reporting
├── components/
│   ├── ErrorBoundary.jsx    # Error handling
│   ├── MapView.jsx          # Interactive map
│   ├── WeatherWidget.jsx    # Weather display
│   ├── ShareButton.jsx      # Share component
│   ├── FavoriteButton.jsx   # Favorite toggle
│   └── ThemeToggle.jsx      # Dark mode toggle
├── hooks/
│   └── useSessionTimeout.js # Admin session management
└── test/
    ├── setup.js             # Jest configuration
    ├── utils.jsx            # Test utilities
    └── __mocks__/           # Mock files

Pages/
├── PrivacyPolicy.js         # Privacy policy page
├── TermsOfUse.js            # Terms of use page
└── Admin/
    └── AdminAIKnowledge.js  # AI knowledge management

public/
├── sw.js                    # Service worker
├── manifest.json            # PWA manifest
└── offline.html             # Offline fallback

.github/
└── workflows/
    ├── ci.yml               # Main CI/CD pipeline
    └── backend-ci.yml       # Backend CI

supabase/
└── migrations/
    └── 001_initial_schema.sql
```

---

## Running the Application

### Frontend
```bash
npm install
npm run dev        # Dev server on localhost:3000
npm run build      # Production build
npm run preview    # Preview build
npm run lint       # ESLint check
npm run test       # Run tests
npm run test:coverage  # Tests with coverage
```

### Backend (AI Server)
```bash
cd backend
npm install
npm start          # Start on port 3002
```

### Requirements
- Node.js 18+
- Ollama running (for AI features)
- Supabase account (optional, falls back to localStorage)

---

*Last Updated: January 2026*
*Status: Feature Complete - Ready for Production Testing*
