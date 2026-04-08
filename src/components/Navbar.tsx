import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { mockUser } from "@/data/mockData";
import { useAuth, type UserRole } from "@/context/AuthContext";

const navLinks: { to: string; label: string; roles?: UserRole[] }[] = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/planners-space", label: "Planners Space", roles: ["admin"] },
  { to: "/customer-bookings", label: "Customer Bookings", roles: ["admin"] },
  { to: "/trip-planner", label: "Trip Planner" },
  { to: "/booked-packages", label: "Booked Packages" },
  { to: "/companions", label: "Companions" },
  { to: "/navigation", label: "Nav & Alerts" },
  { to: "/expenses", label: "Expenses" },
  { to: "/community", label: "Community" },
];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { email, role, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const visibleLinks =
    role === "admin"
      ? navLinks.filter((link) => link.roles?.includes("admin"))
      : navLinks.filter((link) => !link.roles);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <Plane className="h-6 w-6 text-primary" />
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">TravelMate</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {visibleLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {email && (
            <span className="text-xs text-muted-foreground max-w-[140px] truncate">
              {email}
            </span>
          )}
          <Link to="/profile">
            <img src={mockUser.avatar} alt="Avatar" className="h-8 w-8 rounded-full object-cover ring-2 ring-primary/20" />
          </Link>
          {email && (
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetTitle className="flex items-center gap-2 mb-6">
              <Plane className="h-5 w-5 text-primary" />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-bold">TravelMate</span>
            </SheetTitle>
            <nav className="flex flex-col gap-1">
              {visibleLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                className="px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                Profile
              </Link>
              {email && (
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setOpen(false);
                  }}
                  className="mt-2 px-3 py-2.5 rounded-md text-sm font-medium text-red-500 hover:bg-red-50 text-left"
                >
                  Logout
                </button>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Navbar;
