# Gracia Visitor App - Product Definition & Governance

## 1. Target Users

### Primary User Segments

| Segment | Description | Key Needs |
|---------|-------------|-----------|
| **Families** | Parents with children visiting for leisure | Kid-friendly activities, feeding times, play zones, cafe locations |
| **Schools** | Educational groups and field trips | Workshop schedules, group activities, educational content |
| **Entrepreneurs** | Business visitors, training attendees | Training centre info, meeting spaces, networking events |
| **General Visitors** | Walk-in tourists and locals | Overview of farm, events, navigation |

### User Personas

**Family Visitor - Sarah (35)**
- Visiting with 2 kids (ages 5 and 8)
- Wants to know: feeding times, kid zones, where to eat
- Pain points: getting lost, missing activities, kids getting bored

**School Coordinator - Mr. Ahmed (42)**
- Organizing field trip for 30 students
- Wants to know: educational workshops, group booking, schedules
- Pain points: coordinating large groups, finding age-appropriate activities

**Entrepreneur - Fatima (28)**
- Attending business training at the centre
- Wants to know: training schedule, amenities, parking
- Pain points: finding the training centre, knowing what's available

---

## 2. Success Metrics

### Engagement Metrics
| Metric | Target | Measurement |
|--------|--------|-------------|
| Daily Active Users | 500+ on busy days | Analytics |
| Session Duration | 5+ minutes | Analytics |
| Pages per Session | 4+ pages | Analytics |
| AI Assistant Usage | 30% of users | Conversation logs |

### Navigation Metrics
| Metric | Target | Measurement |
|--------|--------|-------------|
| Map Views | 60% of users | Page analytics |
| Zone Tap Interactions | 3+ per session | Event tracking |
| "Navigate" Button Clicks | 40% of map users | Event tracking |

### Conversion Metrics
| Metric | Target | Measurement |
|--------|--------|-------------|
| Event Bookings | 20% of event viewers | Booking data |
| Return Visitors | 25% monthly | User tracking |
| Shop/Cafe Visits | Increase by 15% | On-site surveys |

---

## 3. Supported Platforms

### Phase 1 (Current)
- **Web App** (Progressive Web App - PWA ready)
- Responsive design: Mobile-first, tablet, desktop
- Browser support: Chrome, Safari, Firefox, Edge

### Phase 2 (Future)
- **Android App** (React Native or Flutter wrapper)
- **iOS App** (React Native or Flutter wrapper)

### Platform Decision Rationale
- Web-first allows rapid iteration and instant updates
- No app store approval delays
- PWA enables offline access and home screen installation
- Native apps can wrap the web app later for app store presence

---

## 4. Online vs Offline Behaviour

### Always Available (Offline)
| Feature | Implementation |
|---------|----------------|
| Cached map | Service worker caches map assets |
| Today's schedule | Cache daily schedule on first load |
| Saved events | User's bookmarked items stored locally |
| Basic navigation | Offline map with zone info |
| Emergency info | Critical info cached |

### Requires Connection
| Feature | Reason |
|---------|--------|
| AI Assistant | Requires server for responses |
| Live updates | Real-time event changes |
| Booking | Server confirmation needed |
| Push notifications | Requires connection |

### Caching Strategy
```
- Cache static assets (images, icons, fonts)
- Cache today's events/activities on first load
- Cache map tiles and zone data
- Show "Offline Mode" banner when disconnected
- Queue bookings for sync when reconnected
```

---

## 5. User Journeys

### Journey 1: Family Day Out
```
1. ARRIVAL → Open app, see "Welcome to Gracia" home screen
2. DISCOVER → Browse today's events, see carousel highlights
3. PLAN → Tap "Events" → Filter by "Families" → See feeding times
4. NAVIGATE → Tap event → "View on Map" → Follow route to Animal Yard
5. EXPLORE → Check other zones nearby on map
6. ASK AI → "Where can we get lunch?" → Get cafe recommendations
7. VISIT → Navigate to cafe, enjoy meal
8. LEAVE → See "Thank you for visiting" (future feature)
```

### Journey 2: School Field Trip
```
1. PRE-VISIT → Coordinator views educational activities
2. ARRIVAL → Group checks in, coordinator opens app
3. SCHEDULE → View pre-booked workshop times
4. NAVIGATE → Lead group to Training Centre
5. ACTIVITIES → Track completion of scheduled activities
6. EMERGENCIES → Quick access to emergency info and exits
```

### Journey 3: Quick Question
```
1. ANYWHERE → Tap floating AI button
2. ASK → "What time does the cafe close?"
3. ANSWER → Instant response with hours
4. ACTION → Optional "Navigate to Cafe" button
```

---

## 6. Content Ownership

### Content Types & Owners

| Content Type | Owner | Update Frequency |
|--------------|-------|------------------|
| Events | Event Manager | Daily/Weekly |
| Activities | Content Editor | Weekly |
| Shop Info | Shop Partners / Content Editor | As needed |
| Zone Info | Content Editor | Monthly |
| Announcements | Super Admin / Content Editor | As needed |
| Emergency Alerts | Super Admin | Immediate |
| AI Knowledge Base | Content Editor | Weekly |

### Approval Workflow
```
DRAFT → REVIEW → APPROVED → PUBLISHED

- Regular content: Editor creates → Auto-publish
- Featured content: Editor creates → Admin approves → Publish
- Emergency alerts: Admin creates → Immediate publish
```

---

## 7. Staff Update Workflow

### Daily Updates (Event Manager)
1. Log into Admin Dashboard
2. Review today's events
3. Update any time changes
4. Add last-minute events
5. Changes reflect immediately in app

### Weekly Updates (Content Editor)
1. Review upcoming week's content
2. Update activity schedules
3. Refresh shop hours if changed
4. Update AI knowledge base
5. Review analytics for improvements

### Emergency Updates (Super Admin)
1. One-click emergency alert
2. Immediate push to all users
3. Banner displayed on all screens
4. Override all other content

---

## 8. Staff Roles & Permissions

### Role Definitions

| Role | Access Level | Capabilities |
|------|--------------|--------------|
| **Super Admin** | Full | All features, user management, emergency controls, system settings |
| **Content Editor** | High | Create/edit all content, manage media, update AI knowledge base |
| **Event Manager** | Medium | Create/edit events only, view analytics for events |
| **Support Staff** | Low | View-only access, respond to user feedback |

### Permission Matrix

| Action | Super Admin | Content Editor | Event Manager | Support |
|--------|:-----------:|:--------------:|:-------------:|:-------:|
| Create Events | ✓ | ✓ | ✓ | - |
| Edit Events | ✓ | ✓ | ✓ | - |
| Delete Events | ✓ | ✓ | - | - |
| Create Activities | ✓ | ✓ | - | - |
| Edit Shops | ✓ | ✓ | - | - |
| Edit Zones | ✓ | ✓ | - | - |
| Send Alerts | ✓ | - | - | - |
| Manage Users | ✓ | - | - | - |
| View Analytics | ✓ | ✓ | ✓ | ✓ |
| AI Knowledge | ✓ | ✓ | - | - |

---

## 9. Emergency Override Access

### Emergency Scenarios

| Scenario | Action | Authority |
|----------|--------|-----------|
| Weather Emergency | Close zones, alert visitors | Super Admin |
| Medical Emergency | Display first aid locations | Super Admin |
| Evacuation | Show exit routes, emergency contacts | Super Admin |
| System Outage | Display offline message | Automatic |

### Emergency Features
1. **Emergency Alert Banner** - Red banner on all screens
2. **Quick Contacts** - One-tap emergency numbers
3. **Exit Routes** - Highlighted on map
4. **Zone Closures** - Instant zone status update
5. **Push Notification** - Immediate alert to all users

### Emergency Access Protocol
```
1. Super Admin logs in with emergency credentials
2. Accesses Emergency Control Panel
3. Selects emergency type
4. System automatically:
   - Displays banner on all app screens
   - Sends push notification
   - Updates map with relevant info
   - Logs emergency event
```

---

## Document History
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Dec 2024 | Claude | Initial document |
