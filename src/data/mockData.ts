export const mockUser = {
  name: "Irfan Ahamed",
  email: "irfan.ahamed@email.com",
  avatar: "https://i.postimg.cc/D0CN2q6T/Whats-App-Image-2026-01-20-at-4-25-24-PM.jpg",
  bio: "Adventure seeker & culture enthusiast. 23 countries and counting!",
  preferences: ["Adventure", "Culture", "Photography", "Food"],
  stats: { trips: 23, countries: 15, photos: 847, reviews: 34 },
};

export const upcomingTrips = [
  { id: 1, destination: "Bali, Indonesia", date: "Mar 15 - Mar 28", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=250&fit=crop", status: "Confirmed" },
  { id: 2, destination: "Tokyo, Japan", date: "May 1 - May 14", image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=250&fit=crop", status: "Planning" },
  { id: 3, destination: "Santorini, Greece", date: "Jul 10 - Jul 20", image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400&h=250&fit=crop", status: "Wishlist" },
];

export const dashboardStats = [
  { label: "Upcoming Trips", value: "3", icon: "Plane" },
  { label: "Travel Budget", value: "$4,250", icon: "DollarSign" },
  { label: "Matched Companions", value: "12", icon: "Users" },
  { label: "Community Posts", value: "34", icon: "MessageSquare" },
];

export const recentActivity = [
  { id: 1, text: "Booked flight to Bali", time: "2 hours ago", type: "booking" },
  { id: 2, text: "Matched with Sarah K. for Tokyo trip", time: "5 hours ago", type: "match" },
  { id: 3, text: "Added $500 to travel budget", time: "1 day ago", type: "budget" },
  { id: 4, text: "Posted a review for Paris trip", time: "2 days ago", type: "review" },
  { id: 5, text: "Updated itinerary for Santorini", time: "3 days ago", type: "itinerary" },
];

export const itineraryDays = [
  {
    day: 1, title: "Arrival & Exploration",
    activities: [
      { time: "10:00 AM", location: "Ngurah Rai Airport", description: "Arrive and transfer to hotel", cost: 25 },
      { time: "1:00 PM", location: "Ubud Palace", description: "Explore the royal palace and art market", cost: 10 },
      { time: "5:00 PM", location: "Tegallalang Rice Terraces", description: "Sunset walk through rice paddies", cost: 15 },
      { time: "7:30 PM", location: "Locavore Restaurant", description: "Dinner with local cuisine", cost: 45 },
    ],
  },
  {
    day: 2, title: "Temples & Culture",
    activities: [
      { time: "8:00 AM", location: "Tirta Empul Temple", description: "Purification ceremony at holy spring", cost: 5 },
      { time: "11:00 AM", location: "Gunung Kawi", description: "Ancient rock-cut shrines in the valley", cost: 8 },
      { time: "2:00 PM", location: "Bali Swing", description: "Thrilling swings over the jungle canopy", cost: 35 },
      { time: "6:00 PM", location: "Jimbaran Bay", description: "Seafood dinner on the beach", cost: 40 },
    ],
  },
  {
    day: 3, title: "Adventure Day",
    activities: [
      { time: "5:30 AM", location: "Mount Batur", description: "Sunrise trek to the volcano summit", cost: 60 },
      { time: "11:00 AM", location: "Kintamani", description: "Hot springs and coffee plantation visit", cost: 20 },
      { time: "3:00 PM", location: "Tegenungan Waterfall", description: "Swimming at the waterfall", cost: 5 },
      { time: "7:00 PM", location: "Bebek Bengil", description: "Famous crispy duck dinner", cost: 30 },
    ],
  },
];

export const companions = [
];

export const weatherData = [
  { city: "Bali", temp: "31°C", condition: "Sunny", humidity: "75%", icon: "Sun" },
  { city: "Tokyo", temp: "18°C", condition: "Cloudy", humidity: "60%", icon: "Cloud" },
  { city: "Santorini", temp: "24°C", condition: "Clear", humidity: "45%", icon: "Sun" },
  { city: "Paris", temp: "12°C", condition: "Rainy", humidity: "80%", icon: "CloudRain" },
];

export const travelAlerts = [
  { id: 1, title: "Flight Update", message: "Your flight to Bali has been confirmed. Gate B12.", type: "info", time: "1h ago" },
  { id: 2, title: "Weather Alert", message: "Heavy rain expected in Tokyo next week. Pack accordingly.", type: "warning", time: "3h ago" },
  { id: 3, title: "Travel Advisory", message: "New visa requirements for Indonesia effective April 2026.", type: "alert", time: "1d ago" },
  { id: 4, title: "Price Drop", message: "Hotel rates in Santorini dropped 20% for your dates!", type: "success", time: "2d ago" },
];

export const expenses = [
  { id: 1, category: "Food", description: "Local restaurant dinner", amount: 45, date: "Mar 15" },
  { id: 2, category: "Transport", description: "Airport transfer", amount: 25, date: "Mar 15" },
  { id: 3, category: "Lodging", description: "Hotel (3 nights)", amount: 320, date: "Mar 15" },
  { id: 4, category: "Activities", description: "Temple tour", amount: 15, date: "Mar 16" },
  { id: 5, category: "Food", description: "Beachside lunch", amount: 28, date: "Mar 16" },
  { id: 6, category: "Transport", description: "Scooter rental", amount: 12, date: "Mar 16" },
  { id: 7, category: "Activities", description: "Surf lesson", amount: 50, date: "Mar 17" },
  { id: 8, category: "Food", description: "Street food tour", amount: 35, date: "Mar 17" },
];

export const expenseChartData = [
  { name: "Food", value: 108, fill: "hsl(199, 89%, 48%)" },
  { name: "Transport", value: 37, fill: "hsl(174, 60%, 51%)" },
  { name: "Lodging", value: 320, fill: "hsl(38, 92%, 60%)" },
  { name: "Activities", value: 65, fill: "hsl(210, 60%, 18%)" },
];

export const communityReviews = [
  { id: 1, user: "Emma Wilson", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop&crop=face", destination: "Bali, Indonesia", rating: 5, comment: "Absolutely magical! The temples, the food, the people — everything was perfect. Can't wait to go back!", date: "Feb 2026" },
  { id: 2, user: "David Chen", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face", destination: "Tokyo, Japan", rating: 4, comment: "An incredible mix of tradition and modernity. The food scene is unmatched. Shibuya crossing is a must-see!", date: "Jan 2026" },
  { id: 3, user: "Sofia Martinez", avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=80&h=80&fit=crop&crop=face", destination: "Santorini, Greece", rating: 5, comment: "The sunsets are as breathtaking as they say. Oia is like a painting come to life. Perfect for couples!", date: "Dec 2025" },
];

export const galleryPhotos = [
  { id: 1, src: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=300&fit=crop", caption: "Bali Rice Terraces" },
  { id: 2, src: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=300&fit=crop", caption: "Tokyo Skyline" },
  { id: 3, src: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400&h=300&fit=crop", caption: "Santorini Sunset" },
  { id: 4, src: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=300&fit=crop", caption: "Paris Eiffel Tower" },
  { id: 5, src: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&h=300&fit=crop", caption: "Mountain Lake" },
  { id: 6, src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop", caption: "Tropical Beach" },
];

export const features = [
  { title: "Trip Planning", description: "AI-powered itineraries tailored to your style", icon: "Map" },
  { title: "Companion Matching", description: "Find like-minded travelers for your next adventure", icon: "Users" },
  { title: "Expense Tracking", description: "Keep your travel budget organized and transparent", icon: "Wallet" },
  { title: "Live Navigation", description: "Real-time maps and directions wherever you go", icon: "Navigation" },
  { title: "Weather Updates", description: "Stay prepared with up-to-date forecasts", icon: "CloudSun" },
  { title: "Community Reviews", description: "Read and share authentic travel experiences", icon: "Star" },
];
