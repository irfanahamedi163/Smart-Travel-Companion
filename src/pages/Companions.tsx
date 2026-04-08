import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Clock, Car, Users, CalendarRange, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTripPlanner } from "@/context/TripPlannerContext";
import { toast } from "sonner";

const Companions = () => {
  const { companionPackages, bookCompanionPackage } = useTripPlanner();
  const [filter, setFilter] = useState("");
  const [bookingSeats, setBookingSeats] = useState<{ [key: string]: number }>({});

  const filtered = companionPackages.filter(
    (c) =>
      c.placeName.toLowerCase().includes(filter.toLowerCase()) ||
      c.timing.toLowerCase().includes(filter.toLowerCase()) ||
      c.vehicleType.toLowerCase().includes(filter.toLowerCase())
  );

  const handleBookPackage = async (packageId: string) => {
    const seats = bookingSeats[packageId] || 1;
    try {
      await bookCompanionPackage(packageId, seats);
      toast.success(`Successfully booked ${seats} seat(s)!`);
      setBookingSeats(prev => ({ ...prev, [packageId]: 1 })); // Reset to 1
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to book package");
    }
  };

  const incrementSeats = (packageId: string, maxAvailable: number) => {
    setBookingSeats(prev => ({
      ...prev,
      [packageId]: Math.min((prev[packageId] || 1) + 1, maxAvailable)
    }));
  };

  const decrementSeats = (packageId: string) => {
    setBookingSeats(prev => ({
      ...prev,
      [packageId]: Math.max((prev[packageId] || 1) - 1, 1)
    }));
  };

  return (
    <div className="container py-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Companion Matching</h1>
        <p className="text-muted-foreground">Find like-minded travelers for your next adventure</p>
      </motion.div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input className="pl-10" placeholder="Filter by place, timing, or vehicle type..." value={filter} onChange={(e) => setFilter(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((c, i) => {
          const availableSeats = c.maxSeats - c.currentBookings;
          const seatsToBook = bookingSeats[c.id] || 1;

          return (
            <motion.div key={c.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                  <div className="w-full">
                    <h3 className="font-semibold text-lg">{c.placeName}</h3>
                    <div className="space-y-2 mt-3 text-sm text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{c.timing}</span>
                      </div>
                      {(c.startDate || c.endDate) && (
                        <div className="flex items-center justify-center gap-2">
                          <CalendarRange className="h-4 w-4" />
                          <span>
                            {c.startDate && c.endDate
                              ? `${new Date(c.startDate).toLocaleDateString()} - ${new Date(c.endDate).toLocaleDateString()}`
                              : c.startDate
                              ? `From ${new Date(c.startDate).toLocaleDateString()}`
                              : `Until ${new Date(c.endDate!).toLocaleDateString()}`
                            }
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-center gap-2">
                        <Car className="h-4 w-4" />
                        <span className="capitalize">{c.vehicleType}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{c.currentBookings}/{c.maxSeats} booked</span>
                      </div>
                    </div>
                  </div>

                  {c.description && (
                    <p className="text-sm text-muted-foreground">{c.description}</p>
                  )}

                  {availableSeats > 0 ? (
                    <div className="w-full space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm">Seats:</span>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => decrementSeats(c.id)}
                            disabled={seatsToBook <= 1}
                            className="h-8 w-8"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">{seatsToBook}</span>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => incrementSeats(c.id, availableSeats)}
                            disabled={seatsToBook >= availableSeats}
                            className="h-8 w-8"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <Button
                        className="w-full mt-2"
                        onClick={() => handleBookPackage(c.id)}
                      >
                        Book {seatsToBook} Seat{seatsToBook > 1 ? 's' : ''}
                      </Button>
                    </div>
                  ) : (
                    <Badge variant="secondary" className="mt-2">Fully Booked</Badge>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No companion packages available</h3>
          <p className="text-muted-foreground">Check back later for new group travel opportunities.</p>
        </div>
      )}
    </div>
  );
};

export default Companions;
