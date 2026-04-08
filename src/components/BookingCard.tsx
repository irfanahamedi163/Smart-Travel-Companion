import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "@/context/TripPlannerContext";
import { Calendar, MapPin, Phone, Users, FileText, ExternalLink, Trash2 } from "lucide-react";
import { useState } from "react";

interface BookingCardProps {
  booking: Booking;
  showOrganiserDetails?: boolean;
  onDelete?: (bookingId: string) => Promise<void>;
}

export const BookingCard = ({ booking, showOrganiserDetails = true, onDelete }: BookingCardProps) => {
  const { packageSnapshot: pkg, organiser, bookedAt } = booking;
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;
    if (!window.confirm("Are you sure you want to delete this booking?")) return;
    
    setDeleting(true);
    try {
      await onDelete(booking.id);
    } catch (err) {
      console.error("Failed to delete booking:", err);
      setDeleting(false);
    }
  };

  const timingLabel =
    pkg.timingType === "range" && pkg.startDate && pkg.endDate
      ? `${pkg.startDate} → ${pkg.endDate}`
      : pkg.customTiming || "—";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg font-semibold">{pkg.placeName}</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{pkg.duration}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {pkg.budgetType} Budget
            </Badge>
            {showOrganiserDetails && onDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center rounded-md p-2 hover:bg-destructive/10 text-destructive hover:text-destructive transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/50"
                title="Delete booking"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>Rooms: {pkg.roomsIncluded}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Calendar className="h-4 w-4 shrink-0" />
            <span className="truncate" title={timingLabel}>
              {timingLabel}
            </span>
          </div>
          <div className="col-span-2 font-medium text-primary">
            Total: ₹{pkg.totalCost.toLocaleString()}
          </div>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{pkg.shortDescription}</p>

        {showOrganiserDetails && (
          <div className="border-t pt-3 space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Booked by
            </p>
            <p className="text-sm font-medium">{organiser.registeredEmail || "—"}</p>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" />
                {organiser.phoneNumber}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                M: {organiser.maleCount} F: {organiser.femaleCount} C: {organiser.childrenCount}
              </span>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground/80 uppercase tracking-wide">Aadhar documents</p>
              <div className="flex flex-wrap gap-2">
                {organiser.organiserAadharData ? (
                  <a
                    href={organiser.organiserAadharData}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={organiser.organiserAadharName || "organiser-aadhar"}
                    className="inline-flex items-center gap-1 text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary/50 rounded"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span>Trip organiser Aadhar</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <span>Trip organiser: {organiser.organiserAadharName || "—"}</span>
                )}
                {organiser.memberAadharData ? (
                  <a
                    href={organiser.memberAadharData}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={organiser.memberAadharName || "member-aadhar"}
                    className="inline-flex items-center gap-1 text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary/50 rounded"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span>Member Aadhar</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  organiser.memberAadharName && (
                    <span>Member: {organiser.memberAadharName}</span>
                  )
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Booked on {new Date(bookedAt).toLocaleString()}
            </p>
          </div>
        )}

        {!showOrganiserDetails && (
          <p className="text-xs text-muted-foreground border-t pt-2">
            Booked on {new Date(bookedAt).toLocaleString()}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
