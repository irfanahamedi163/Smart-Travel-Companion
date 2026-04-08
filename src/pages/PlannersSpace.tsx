import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarRange, MapPin, IndianRupee, Users, Clock, Car, Minus, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTripPlanner, type BudgetType, type TimingType, type VehicleType } from "@/context/TripPlannerContext";
import { TripPackagesGrid } from "@/components/TripPackagesGrid";
import { toast } from "sonner";

const PlannersSpace = () => {
  const { packages, addPackage, companionPackages, addCompanionPackage, deleteCompanionPackage, bookCompanionPackage } = useTripPlanner();

  const [placeName, setPlaceName] = useState("");
  const [budgetType, setBudgetType] = useState<BudgetType | "">("");
  const [duration, setDuration] = useState("");
  const [roomsIncluded, setRoomsIncluded] = useState(1);
  const [timingType, setTimingType] = useState<TimingType>("range");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [customTiming, setCustomTiming] = useState("");
  const [totalCost, setTotalCost] = useState<number | "">("");
  const [shortDescription, setShortDescription] = useState("");

  // Companion package form state
  const [companionPlaceName, setCompanionPlaceName] = useState("");
  const [companionTiming, setCompanionTiming] = useState("");
  const [companionVehicleType, setCompanionVehicleType] = useState<VehicleType | "">("");
  const [companionStartDate, setCompanionStartDate] = useState("");
  const [companionEndDate, setCompanionEndDate] = useState("");
  const [companionDescription, setCompanionDescription] = useState("");

  // Booking state for companion packages
  const [bookingSeats, setBookingSeats] = useState<{ [key: string]: number }>({});

  const [formError, setFormError] = useState<string | null>(null);
  const [companionFormError, setCompanionFormError] = useState<string | null>(null);

  const [adding, setAdding] = useState(false);
  const [addingCompanion, setAddingCompanion] = useState(false);

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!placeName.trim()) {
      setFormError("Place name is required.");
      return;
    }
    if (!budgetType) {
      setFormError("Please select a budget type.");
      return;
    }
    if (!duration.trim()) {
      setFormError("Duration is required.");
      return;
    }
    if (!roomsIncluded || roomsIncluded < 1) {
      setFormError("Rooms included must be at least 1.");
      return;
    }
    if (timingType === "range") {
      if (!startDate || !endDate) {
        setFormError("Please select both start and end dates.");
        return;
      }
    } else if (!customTiming.trim()) {
      setFormError("Please enter a timing description.");
      return;
    }
    if (totalCost === "" || Number(totalCost) <= 0) {
      setFormError("Total cost must be greater than 0.");
      return;
    }
    if (!shortDescription.trim()) {
      setFormError("Short description is required.");
      return;
    }

    setAdding(true);
    try {
      await addPackage({
      placeName: placeName.trim(),
      budgetType,
      duration: duration.trim(),
      roomsIncluded,
      timingType,
      startDate: timingType === "range" ? startDate : undefined,
      endDate: timingType === "range" ? endDate : undefined,
      customTiming: timingType === "custom" ? customTiming.trim() : undefined,
      totalCost: Number(totalCost),
      shortDescription: shortDescription.trim(),
      });
      setPlaceName("");
    setBudgetType("");
    setDuration("");
    setRoomsIncluded(1);
    setTimingType("range");
    setStartDate("");
    setEndDate("");
    setCustomTiming("");
    setTotalCost("");
      setShortDescription("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to add package");
    } finally {
      setAdding(false);
    }
  };

  const handleAddCompanionPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompanionFormError(null);

    if (!companionPlaceName.trim()) {
      setCompanionFormError("Place name is required.");
      return;
    }
    if (!companionTiming.trim()) {
      setCompanionFormError("Timing is required.");
      return;
    }
    if (!companionVehicleType) {
      setCompanionFormError("Please select a vehicle type.");
      return;
    }

    setAddingCompanion(true);
    try {
      await addCompanionPackage({
        placeName: companionPlaceName.trim(),
        timing: companionTiming.trim(),
        vehicleType: companionVehicleType,
        startDate: companionStartDate || undefined,
        endDate: companionEndDate || undefined,
        description: companionDescription.trim() || undefined,
      });
      setCompanionPlaceName("");
      setCompanionTiming("");
      setCompanionVehicleType("");
      setCompanionStartDate("");
      setCompanionEndDate("");
      setCompanionDescription("");
    } catch (err) {
      setCompanionFormError(err instanceof Error ? err.message : "Failed to add companion package");
    } finally {
      setAddingCompanion(false);
    }
  };

  const handleBookCompanionPackage = async (packageId: string) => {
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
        <h1 className="text-3xl font-bold mb-2">Planners Space</h1>
        <p className="text-muted-foreground">
          Create tailored trip packages for a destination with low, medium, and high budget options.
        </p>
      </motion.div>

      <Card>
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Create Trip Package</CardTitle>
            <CardDescription>
              Define place, budget band, stay details, and pricing for reusable packages.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddPackage} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="placeName">Place Name</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="placeName"
                  className="pl-9"
                  placeholder="e.g. Manali, Himachal Pradesh"
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Budget Type</Label>
              <Select value={budgetType} onValueChange={(val: BudgetType) => setBudgetType(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                placeholder='e.g. "3 Days 2 Nights"'
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="roomsIncluded">Rooms Included</Label>
              <Input
                id="roomsIncluded"
                type="number"
                min={1}
                value={roomsIncluded}
                onChange={(e) => setRoomsIncluded(Number(e.target.value) || 1)}
              />
            </div>

            <div className="space-y-2">
              <Label>Timing</Label>
              <div className="flex gap-2 text-xs mb-2">
                <button
                  type="button"
                  onClick={() => setTimingType("range")}
                  className={`flex-1 inline-flex items-center justify-center rounded-md border px-3 py-1.5 ${
                    timingType === "range"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  Date range
                </button>
                <button
                  type="button"
                  onClick={() => setTimingType("custom")}
                  className={`flex-1 inline-flex items-center justify-center rounded-md border px-3 py-1.5 ${
                    timingType === "custom"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  Day-wise timing
                </button>
              </div>
              {timingType === "range" ? (
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="startDate" className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarRange className="h-3 w-3" /> Start date
                    </Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="endDate" className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarRange className="h-3 w-3" /> End date
                    </Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <Textarea
                  placeholder="e.g. Day 1: Local sightseeing, Day 2: Adventure activities..."
                  value={customTiming}
                  onChange={(e) => setCustomTiming(e.target.value)}
                  className="min-h-[80px]"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="totalCost">Total Cost</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="totalCost"
                  type="number"
                  min={0}
                  className="pl-9"
                  placeholder="e.g. 25000"
                  value={totalCost}
                  onChange={(e) => setTotalCost(e.target.value === "" ? "" : Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="shortDescription">Short Description</Label>
              <Textarea
                id="shortDescription"
                placeholder="Highlight inclusions, experiences, and who this package is best suited for."
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="min-h-[100px]"
              />
            </div>

            <div className="md:col-span-2 flex flex-col items-start gap-2">
              {formError && <p className="text-xs text-red-600">{formError}</p>}
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              disabled={adding}
              >
                {adding ? "Adding..." : "Add Package"}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Packages List</h2>
        <TripPackagesGrid packages={packages} showDeleteButtons={true} />
      </section>

      {/* Companions Space Section */}
      <Card>
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Companions Space</CardTitle>
            <CardDescription>
              Create companion packages for group travel with vehicle-based seating capacity.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCompanionPackage} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="companionPlaceName">Place Name</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="companionPlaceName"
                  className="pl-9"
                  placeholder="e.g. Palani"
                  value={companionPlaceName}
                  onChange={(e) => setCompanionPlaceName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="companionTiming">Timing</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="companionTiming"
                  className="pl-9"
                  placeholder="e.g. 6.00 AM"
                  value={companionTiming}
                  onChange={(e) => setCompanionTiming(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Vehicle Type</Label>
              <div className="relative">
                <Car className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Select value={companionVehicleType} onValueChange={(val: VehicleType) => setCompanionVehicleType(val)}>
                  <SelectTrigger className="pl-9">
                    <SelectValue placeholder="Select vehicle type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bus">Bus (35 seats)</SelectItem>
                    <SelectItem value="car">Car (4 seats)</SelectItem>
                    <SelectItem value="van">Van (12 seats)</SelectItem>
                    <SelectItem value="train">Train (50 seats)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Date Range (Optional)</Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="companionStartDate" className="text-xs text-muted-foreground flex items-center gap-1">
                    <CalendarRange className="h-3 w-3" /> Start date
                  </Label>
                  <Input
                    id="companionStartDate"
                    type="date"
                    value={companionStartDate}
                    onChange={(e) => setCompanionStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="companionEndDate" className="text-xs text-muted-foreground flex items-center gap-1">
                    <CalendarRange className="h-3 w-3" /> End date
                  </Label>
                  <Input
                    id="companionEndDate"
                    type="date"
                    value={companionEndDate}
                    onChange={(e) => setCompanionEndDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="companionDescription">Description (Optional)</Label>
              <Textarea
                id="companionDescription"
                placeholder="Additional details about the companion package..."
                value={companionDescription}
                onChange={(e) => setCompanionDescription(e.target.value)}
                className="min-h-[80px]"
              />
            </div>

            <div className="md:col-span-2 flex flex-col items-start gap-2">
              {companionFormError && <p className="text-xs text-red-600">{companionFormError}</p>}
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                disabled={addingCompanion}
              >
                {addingCompanion ? "Adding..." : "Add Companion Package"}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Companion Packages List</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {companionPackages.map((pkg, i) => {
            const availableSeats = pkg.maxSeats - pkg.currentBookings;
            const seatsToBook = bookingSeats[pkg.id] || 1;

            return (
              <motion.div key={pkg.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg">{pkg.placeName}</h3>
                      <button
                        onClick={() => deleteCompanionPackage(pkg.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{pkg.timing}</span>
                      </div>
                      {(pkg.startDate || pkg.endDate) && (
                        <div className="flex items-center gap-2">
                          <CalendarRange className="h-4 w-4" />
                          <span>
                            {pkg.startDate && pkg.endDate
                              ? `${new Date(pkg.startDate).toLocaleDateString()} - ${new Date(pkg.endDate).toLocaleDateString()}`
                              : pkg.startDate
                              ? `From ${new Date(pkg.startDate).toLocaleDateString()}`
                              : `Until ${new Date(pkg.endDate!).toLocaleDateString()}`
                            }
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4" />
                        <span className="capitalize">{pkg.vehicleType} ({pkg.maxSeats} seats)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{pkg.currentBookings}/{pkg.maxSeats} booked</span>
                      </div>
                    </div>
                    {pkg.description && (
                      <p className="text-sm text-muted-foreground">{pkg.description}</p>
                    )}

                    {availableSeats > 0 ? (
                      <div className="w-full space-y-2">
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-sm">Seats:</span>
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => decrementSeats(pkg.id)}
                              disabled={seatsToBook <= 1}
                              className="h-8 w-8"
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">{seatsToBook}</span>
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => incrementSeats(pkg.id, availableSeats)}
                              disabled={seatsToBook >= availableSeats}
                              className="h-8 w-8"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <Button
                          className="w-full mt-2"
                          onClick={() => handleBookCompanionPackage(pkg.id)}
                        >
                          Book {seatsToBook} Seat{seatsToBook > 1 ? 's' : ''}
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center text-sm text-muted-foreground">Fully Booked</div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
        {companionPackages.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No companion packages created yet.</p>
        )}
      </section>
    </div>
  );
};

export default PlannersSpace;

