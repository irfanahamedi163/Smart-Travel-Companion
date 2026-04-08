import { motion } from "framer-motion";
import { useTripPlanner } from "@/context/TripPlannerContext";
import { useAuth } from "@/context/AuthContext";
import { TripPackagesGrid } from "@/components/TripPackagesGrid";

const TripPlanner = () => {
  const { packages } = useTripPlanner();
  const { role } = useAuth();

  return (
    <div className="container py-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Trip Planner</h1>
        <p className="text-muted-foreground">
          Browse all packages created in Planners Space and book the one that fits your group.
        </p>
      </motion.div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Available Packages</h2>
        <TripPackagesGrid packages={packages} showDeleteButtons={role === "admin"} />
      </section>
    </div>
  );
};

export default TripPlanner;
