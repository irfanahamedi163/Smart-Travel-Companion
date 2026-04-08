import { Plane } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-border/50 bg-muted/30 mt-auto">
    <div className="container py-10">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg mb-3">
            <Plane className="h-5 w-5 text-primary" />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">TravelMate</span>
          </div>
          <p className="text-sm text-muted-foreground">Your smart travel companion for unforgettable adventures.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Explore</h4>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/trip-planner" className="hover:text-foreground transition-colors">Trip Planner</Link>
            <Link to="/companions" className="hover:text-foreground transition-colors">Find Companions</Link>
            <Link to="/community" className="hover:text-foreground transition-colors">Community</Link>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Tools</h4>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/expenses" className="hover:text-foreground transition-colors">Expense Tracker</Link>
            <Link to="/navigation" className="hover:text-foreground transition-colors">Navigation</Link>
            <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Account</h4>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/profile" className="hover:text-foreground transition-colors">Profile</Link>
            <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-border/50 mt-8 pt-6 text-center text-sm text-muted-foreground">
        © 2026 TravelMate. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
