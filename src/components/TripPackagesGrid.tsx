import { useState } from "react";
import { TripPackageCard } from "@/components/TripPackageCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTripPlanner, type TripPackage } from "@/context/TripPlannerContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

interface TripPackagesGridProps {
  packages: TripPackage[];
  showDeleteButtons?: boolean;
}

export const TripPackagesGrid = ({ packages, showDeleteButtons = false }: TripPackagesGridProps) => {
  const [selected, setSelected] = useState<TripPackage | null>(null);
  const [open, setOpen] = useState(false);
  const { deletePackage } = useTripPlanner();

  const groups = packages.reduce<Record<string, TripPackage[]>>((acc, pkg) => {
    const key = pkg.placeName.toLowerCase();
    if (!acc[key]) acc[key] = [];
    acc[key].push(pkg);
    return acc;
  }, {});

  const handleChoose = (pkg: TripPackage) => {
    setSelected(pkg);
    setOpen(true);
  };

  const handleDelete = async (packageId: string) => {
    try {
      await deletePackage(packageId);
      toast.success("Package deleted successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete package");
    }
  };

  return (
    <>
      <div className="space-y-6">
        {Object.entries(groups).map(([placeKey, pkgs]) => (
          <section key={placeKey} className="space-y-3">
            <h2 className="text-lg font-semibold">{pkgs[0]?.placeName}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {pkgs.map((pkg) => (
                <TripPackageCard
                  key={pkg.id}
                  pkg={pkg}
                  onChoose={() => handleChoose(pkg)}
                  onDelete={showDeleteButtons ? handleDelete : undefined}
                  showDeleteButton={showDeleteButtons}
                />
              ))}
            </div>
          </section>
        ))}
        {packages.length === 0 && (
          <p className="text-sm text-muted-foreground border border-dashed rounded-md px-4 py-6 text-center">
            No packages created yet. Start by adding a trip package above.
          </p>
        )}
      </div>
      {selected && (
        <AddOrganiserDialog
          open={open}
          onOpenChange={setOpen}
          selectedPackage={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
};

interface AddOrganiserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPackage: TripPackage;
  onClose: () => void;
}

const AddOrganiserDialog = ({ open, onOpenChange, selectedPackage, onClose }: AddOrganiserDialogProps) => {
  const { email } = useAuth();
  const { addBooking } = useTripPlanner();

  const [registeredEmail, setRegisteredEmail] = useState(email ?? "");
  const [maleCount, setMaleCount] = useState(0);
  const [femaleCount, setFemaleCount] = useState(0);
  const [childrenCount, setChildrenCount] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [organiserAadhar, setOrganiserAadhar] = useState<File | null>(null);
  const [memberAadhar, setMemberAadhar] = useState<File | null>(null);

  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [aadharError, setAadharError] = useState<string | null>(null);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  const resetState = () => {
    setRegisteredEmail(email ?? "");
    setMaleCount(0);
    setFemaleCount(0);
    setChildrenCount(0);
    setPhoneNumber("");
    setOrganiserAadhar(null);
    setMemberAadhar(null);
    setPhoneError(null);
    setAadharError(null);
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    setAadharError(null);

    if (!/^\d{10}$/.test(phoneNumber)) {
      setPhoneError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!organiserAadhar || !memberAadhar) {
      setAadharError("Both Aadhar uploads are required.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedTypes.includes(organiserAadhar.type) || !allowedTypes.includes(memberAadhar.type)) {
      setAadharError("Aadhar files must be JPG, PNG, or PDF.");
      return;
    }

    setBookingInProgress(true);
    try {
      const [organiserData, memberData] = await Promise.all([
        readFileAsDataUrl(organiserAadhar),
        readFileAsDataUrl(memberAadhar),
      ]);

      await addBooking({
        packageId: selectedPackage.id,
        packageSnapshot: selectedPackage,
        organiser: {
          registeredEmail: registeredEmail || "",
          maleCount,
          femaleCount,
          childrenCount,
          phoneNumber,
          organiserAadharName: organiserAadhar.name,
          memberAadharName: memberAadhar.name,
          organiserAadharData: organiserData,
          memberAadharData: memberData,
        },
      });

      toast.success("Package booked successfully");
      resetState();
      onOpenChange(false);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setBookingInProgress(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          resetState();
          onClose();
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add Organiser</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleBook} className="space-y-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">{selectedPackage.placeName}</p>
            <p className="text-xs text-muted-foreground">
              {selectedPackage.duration} • {selectedPackage.budgetType} budget
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="registeredEmail">Registered Email</Label>
            <Input
              id="registeredEmail"
              type="email"
              value={registeredEmail}
              onChange={(e) => setRegisteredEmail(e.target.value)}
              placeholder="planner@email.com"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="maleCount">Male Count</Label>
              <Input
                id="maleCount"
                type="number"
                min={0}
                value={maleCount}
                onChange={(e) => setMaleCount(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="femaleCount">Female Count</Label>
              <Input
                id="femaleCount"
                type="number"
                min={0}
                value={femaleCount}
                onChange={(e) => setFemaleCount(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="childrenCount">Children Count</Label>
              <Input
                id="childrenCount"
                type="number"
                min={0}
                value={childrenCount}
                onChange={(e) => setChildrenCount(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">
              Phone Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="phoneNumber"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile number"
            />
            {phoneError && <p className="text-xs text-red-600">{phoneError}</p>}
          </div>

          <div className="space-y-2">
            <Label>
              Aadhar Card Upload <span className="text-red-500">*</span>
            </Label>
            <div className="grid gap-3">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Trip organiser Aadhar upload</p>
                <Input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setOrganiserAadhar(e.target.files?.[0] ?? null)}
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Additional member Aadhar upload</p>
                <Input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setMemberAadhar(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
            {aadharError && <p className="text-xs text-red-600">{aadharError}</p>}
            <p className="text-[11px] text-muted-foreground">
              Accepted formats: JPG, PNG, PDF. File names will be stored with your booking for reference.
            </p>
          </div>

          <div className="space-y-2 border-t pt-3">
            <Label>Contact Us</Label>
            <p className="text-sm text-muted-foreground">
              For any help with your booking, call{" "}
              <a href="tel:9025878268" className="text-primary hover:underline font-medium">
                9025878268
              </a>
              .
            </p>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={bookingInProgress}
              className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-70 disabled:pointer-events-none"
            >
              {bookingInProgress ? "Booking..." : "Book Package"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

