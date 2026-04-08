import { motion } from "framer-motion";
import { PackageCheck } from "lucide-react";
import { useTripPlanner } from "@/context/TripPlannerContext";
import { useAuth } from "@/context/AuthContext";
import { BookingCard } from "@/components/BookingCard";
import { useToast } from "@/hooks/use-toast";

const BookedPackages = () => {
  const { bookings, deleteBooking } = useTripPlanner();
  const { email } = useAuth();
  const { toast } = useToast();

  const myBookings = bookings.filter(
    (b) => b.organiser.registeredEmail?.toLowerCase() === email?.toLowerCase()
  );

  const handleDeleteBooking = async (bookingId: string) => {
    try {
      await deleteBooking(bookingId);
      toast({
        title: "Success",
        description: "Booking deleted successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to delete booking",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container py-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <PackageCheck className="h-8 w-8 text-primary" />
          Booked Packages
        </h1>
        <p className="text-muted-foreground">
          Packages you have booked. Your organiser details and booking history.
        </p>
      </motion.div>

      {myBookings.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/30 px-6 py-12 text-center text-muted-foreground">
          <PackageCheck className="mx-auto h-12 w-12 opacity-50 mb-3" />
          <p className="font-medium">No booked packages</p>
          <p className="text-sm mt-1">Book a package from the Trip Planner page to see it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myBookings.map((booking, i) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <BookingCard 
                booking={booking} 
                showOrganiserDetails={true} 
                onDelete={handleDeleteBooking}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookedPackages;
