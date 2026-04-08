import { motion } from "framer-motion";
import { useEffect } from "react";
import { ClipboardList } from "lucide-react";
import { useTripPlanner } from "@/context/TripPlannerContext";
import { BookingCard } from "@/components/BookingCard";

const CustomerBookings = () => {
  const { bookings, deleteBooking, refresh } = useTripPlanner();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="container py-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <ClipboardList className="h-8 w-8 text-primary" />
          Customer Bookings
        </h1>
        <p className="text-muted-foreground">
          All packages chosen and booked by customers. View organiser details and booking dates.
        </p>
      </motion.div>

      {bookings.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/30 px-6 py-12 text-center text-muted-foreground">
          <ClipboardList className="mx-auto h-12 w-12 opacity-50 mb-3" />
          <p className="font-medium">No bookings yet</p>
          <p className="text-sm mt-1">When customers book packages from Trip Planner, they will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((booking, i) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <BookingCard booking={booking} showOrganiserDetails onDelete={deleteBooking} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerBookings;
