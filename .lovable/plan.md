

# Smart Travel Companion 🌍✈️

A modern, mobile-first travel web application with a blue/teal travel-themed design, smooth animations, and card-based layouts. All data is mock/dummy — no backend required.

---

## Design System
- **Color palette**: Blue, teal, and white travel theme with accent colors for highlights
- **Typography**: Clean, modern fonts with clear hierarchy
- **Components**: Reusable card-based layouts, consistent spacing, smooth fade/scale animations
- **Dark mode**: Supported via toggle on the profile page

---

## Pages & Features

### 1. Landing Page
- Hero section with a stunning travel background image, headline, and CTA buttons (Get Started / Learn More)
- Features section showcasing app highlights (Trip Planning, Companion Matching, Expense Tracking, etc.) in icon cards
- Footer with links

### 2. Login & Signup Pages
- Clean form layouts with email/password fields
- Toggle between Login and Signup
- Mock authentication (no real backend) — redirects to Dashboard on submit

### 3. User Dashboard
- Welcome greeting with user avatar
- Summary cards: Upcoming Trips, Travel Budget, Matched Companions, Community Posts
- Quick action buttons to navigate to key pages
- Recent activity feed

### 4. Trip Planner
- Destination search input and date picker
- AI-generated itinerary displayed as a day-by-day timeline with activity cards (dummy data)
- Each activity shows time, location, description, and estimated cost
- Option to "regenerate" itinerary (reshuffles dummy data)

### 5. Companion Matching
- Grid of traveler profile cards with photo, name, destination, travel style tags
- Filter by destination or travel style
- "Connect" button on each card with toast confirmation

### 6. Navigation & Alerts
- Map placeholder section (styled container with placeholder image/text)
- Weather section showing current weather cards for popular destinations (dummy data)
- Travel alerts/notifications list

### 7. Expense Tracker
- Summary cards for total budget, spent, and remaining
- Expense list with categories (food, transport, lodging, activities)
- Pie chart and bar chart using Recharts to visualize spending by category
- Add expense form (saves to local state)

### 8. Community Page
- Travel reviews section with star ratings and user comments in cards
- Photo gallery grid with lightbox-style preview
- "Share your experience" prompt

### 9. User Profile
- Profile info display (avatar, name, email, bio)
- Edit profile form
- Dark mode toggle switch
- Travel preferences and stats

---

## Navigation
- Responsive top navbar with logo, page links, and user avatar
- Mobile hamburger menu with slide-out drawer
- Active page highlighting

---

## Technical Approach
- React + TypeScript + Tailwind CSS
- React Router for page navigation
- Recharts for expense charts
- All dummy/mock data — no backend
- Reusable UI components (cards, forms, navigation)
- Smooth animations on page transitions and interactions

