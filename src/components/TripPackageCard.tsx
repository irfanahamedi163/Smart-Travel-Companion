import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { TripPackage } from "@/context/TripPlannerContext";
import { useState } from "react";

interface TripPackageCardProps {
  pkg: TripPackage;
  onChoose: () => void;
  onDelete?: (packageId: string) => Promise<void>;
  showDeleteButton?: boolean;
}

const budgetVariant = (budget: TripPackage["budgetType"]) => {
  switch (budget) {
    case "Low":
      return "outline" as const;
    case "Medium":
      return "secondary" as const;
    case "High":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
};

export const TripPackageCard = ({ pkg, onChoose, onDelete, showDeleteButton = false }: TripPackageCardProps) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const timingLabel =
    pkg.timingType === "range" && pkg.startDate && pkg.endDate
      ? `${pkg.startDate} → ${pkg.endDate}`
      : pkg.customTiming || "Timing not specified";

  const handleDelete = async () => {
    if (!onDelete || !window.confirm("Are you sure you want to delete this package?")) return;
    setIsDeleting(true);
    try {
      await onDelete(pkg.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg font-semibold">{pkg.placeName}</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">{pkg.duration}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={budgetVariant(pkg.budgetType)} className="text-xs">
              {pkg.budgetType} Budget
            </Badge>
            {showDeleteButton && onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3 pt-0">
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div>
            <p className="font-medium text-foreground">Rooms</p>
            <p>{pkg.roomsIncluded}</p>
          </div>
          <div>
            <p className="font-medium text-foreground">Timing</p>
            <p>{timingLabel}</p>
          </div>
          <div>
            <p className="font-medium text-foreground">Total Cost</p>
            <p className="font-semibold text-primary">₹{pkg.totalCost.toLocaleString()}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-3 mt-1">{pkg.shortDescription}</p>
        <button
          type="button"
          onClick={onChoose}
          className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Choose
        </button>
      </CardContent>
    </Card>
  );
};

