import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plane, DollarSign, Users, MessageSquare, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { mockUser, dashboardStats, recentActivity, upcomingTrips } from "@/data/mockData";

const iconMap: Record<string, React.ReactNode> = {
  Plane: <Plane className="h-5 w-5" />,
  DollarSign: <DollarSign className="h-5 w-5" />,
  Users: <Users className="h-5 w-5" />,
  MessageSquare: <MessageSquare className="h-5 w-5" />,
};

const Dashboard = () => (
  <div className="container py-8 space-y-8">
    {/* Welcome */}
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
      <img src={mockUser.avatar} alt="Avatar" className="h-14 w-14 rounded-full object-cover ring-2 ring-primary/20" />
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {mockUser.name.split(" ")[0]}!</h1>
        <p className="text-muted-foreground">Here's your travel overview</p>
      </div>
    </motion.div>

    {/* Stats */}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {dashboardStats.map((s, i) => (
        <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-2.5 rounded-lg bg-primary/10 text-primary">{iconMap[s.icon]}</div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>

    {/* Quick Actions */}
    <div className="flex flex-wrap gap-3">
      <Button asChild><Link to="/trip-planner">Plan a Trip</Link></Button>
      <Button asChild variant="outline"><Link to="/companions">Find Companions</Link></Button>
      <Button asChild variant="outline"><Link to="/expenses">Track Expenses</Link></Button>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Upcoming Trips */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Upcoming Trips</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {upcomingTrips.map((t) => (
            <div key={t.id} className="flex gap-4 items-center">
              <img src={t.image} alt={t.destination} className="h-16 w-24 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{t.destination}</p>
                <p className="text-sm text-muted-foreground">{t.date}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                t.status === "Confirmed" ? "bg-secondary/20 text-secondary" :
                t.status === "Planning" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent-foreground"
              }`}>{t.status}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Recent Activity</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {recentActivity.map((a) => (
            <div key={a.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <p className="text-sm">{a.text}</p>
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-3">{a.time}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  </div>
);

export default Dashboard;
