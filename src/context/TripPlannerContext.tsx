/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiPackages, apiBookings, apiCompanions } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export type BudgetType = "Low" | "Medium" | "High";

export type TimingType = "range" | "custom";

export type VehicleType = "bus" | "car" | "van" | "train";

export interface TripPackage {
  id: string;
  placeName: string;
  budgetType: BudgetType;
  duration: string;
  roomsIncluded: number;
  timingType: TimingType;
  startDate?: string;
  endDate?: string;
  customTiming?: string;
  totalCost: number;
  shortDescription: string;
  createdAt: string;
}

export interface CompanionPackage {
  id: string;
  placeName: string;
  timing: string;
  vehicleType: VehicleType;
  maxSeats: number;
  currentBookings: number;
  startDate?: string;
  endDate?: string;
  description?: string;
  createdAt: string;
}

export interface CompanionBooking {
  id: string;
  companionPackageId: string;
  seatsBooked: number;
  bookedAt: string;
  userName?: string;
  userEmail?: string;
}

export interface OrganiserDetails {
  registeredEmail: string;
  maleCount: number;
  femaleCount: number;
  childrenCount: number;
  phoneNumber: string;
  organiserAadharName: string;
  memberAadharName: string;
  organiserAadharData?: string;
  memberAadharData?: string;
}

export interface Booking {
  id: string;
  packageId: string;
  packageSnapshot: TripPackage;
  organiser: OrganiserDetails;
  bookedAt: string;
}

interface TripPlannerContextValue {
  packages: TripPackage[];
  bookings: Booking[];
  companionPackages: CompanionPackage[];
  companionBookings: CompanionBooking[];
  loading: boolean;
  addPackage: (pkg: Omit<TripPackage, "id" | "createdAt">) => Promise<void>;
  addBooking: (booking: Omit<Booking, "id" | "bookedAt">) => Promise<void>;
  deleteBooking: (bookingId: string) => Promise<void>;
  deletePackage: (packageId: string) => Promise<void>;
  addCompanionPackage: (pkg: Omit<CompanionPackage, "id" | "createdAt" | "maxSeats" | "currentBookings">) => Promise<void>;
  bookCompanionPackage: (companionId: string, seatsBooked: number) => Promise<void>;
  deleteCompanionPackage: (companionId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const TripPlannerContext = createContext<TripPlannerContextValue | undefined>(undefined);

function toPackage(row: Record<string, unknown>): TripPackage {
  return {
    id: String(row.id || ""),
    placeName: String(row.placeName || ""),
    budgetType: (row.budgetType as BudgetType) || "Low",
    duration: String(row.duration || ""),
    roomsIncluded: Number(row.roomsIncluded) || 1,
    timingType: (row.timingType as TimingType) || "range",
    startDate: row.startDate as string | undefined,
    endDate: row.endDate as string | undefined,
    customTiming: row.customTiming as string | undefined,
    totalCost: Number(row.totalCost) || 0,
    shortDescription: String(row.shortDescription || ""),
    createdAt: String(row.createdAt || new Date().toISOString()),
  };
}

function toCompanionPackage(row: Record<string, unknown>): CompanionPackage {
  return {
    id: String(row.id || ""),
    placeName: String(row.placeName || ""),
    timing: String(row.timing || ""),
    vehicleType: (row.vehicleType as VehicleType) || "bus",
    maxSeats: Number(row.maxSeats) || 0,
    currentBookings: Number(row.currentBookings) || 0,
    startDate: row.startDate as string | undefined,
    endDate: row.endDate as string | undefined,
    description: row.description as string | undefined,
    createdAt: String(row.createdAt || new Date().toISOString()),
  };
}

function toCompanionBooking(row: Record<string, unknown>): CompanionBooking {
  return {
    id: String(row.id || ""),
    companionPackageId: String(row.companionPackageId || ""),
    seatsBooked: Number(row.seatsBooked) || 1,
    bookedAt: String(row.bookedAt || ""),
    userName: row.name as string | undefined,
    userEmail: row.email as string | undefined,
  };
}

function toBooking(row: Record<string, unknown>): Booking {
  const organiser = (row.organiser ?? {}) as Record<string, unknown>;
  const snapshot = (row.packageSnapshot ?? {}) as Record<string, unknown>;
  return {
    id: String(row.id || ""),
    packageId: String(row.packageId || ""),
    packageSnapshot: toPackage({ ...snapshot, id: snapshot.id || row.packageId }),
    organiser: {
      registeredEmail: String(organiser.registeredEmail || ""),
      maleCount: Number(organiser.maleCount) || 0,
      femaleCount: Number(organiser.femaleCount) || 0,
      childrenCount: Number(organiser.childrenCount) || 0,
      phoneNumber: String(organiser.phoneNumber || ""),
      organiserAadharName: String(organiser.organiserAadharName || ""),
      memberAadharName: String(organiser.memberAadharName || ""),
      organiserAadharData: organiser.organiserAadharData as string | undefined,
      memberAadharData: organiser.memberAadharData as string | undefined,
    },
    bookedAt: String(row.bookedAt || ""),
  };
}

export const TripPlannerProvider = ({ children }: { children: React.ReactNode }) => {
  const { email } = useAuth();
  const [packages, setPackages] = useState<TripPackage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [companionPackages, setCompanionPackages] = useState<CompanionPackage[]>([]);
  const [companionBookings, setCompanionBookings] = useState<CompanionBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const token = window.localStorage.getItem("authToken");
    if (!token) {
      setPackages([]);
      setBookings([]);
      setCompanionPackages([]);
      setCompanionBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true); // Set loading to true when starting fetch

    // Fetch data individually to prevent one failure from affecting others
    try {
      const [pkgsRes, bksRes, companionPkgsRes] = await Promise.allSettled([
        apiPackages.list(),
        apiBookings.list(),
        apiCompanions.list()
      ]);

      // Handle packages
      if (pkgsRes.status === 'fulfilled') {
        setPackages(pkgsRes.value.map(toPackage));
      } else {
        console.error("Failed to fetch packages:", pkgsRes.reason);
        setPackages([]); // Clear on error
      }

      // Handle bookings
      if (bksRes.status === 'fulfilled') {
        setBookings(bksRes.value.map(toBooking));
      } else {
        console.error("Failed to fetch bookings:", bksRes.reason);
        setBookings([]); // Clear on error
      }

      // Handle companion packages
      if (companionPkgsRes.status === 'fulfilled') {
        setCompanionPackages(companionPkgsRes.value.map(toCompanionPackage));
      } else {
        console.error("Failed to fetch companion packages:", companionPkgsRes.reason);
        setCompanionPackages([]); // Clear on error
      }
    } catch (err) {
      console.error("Unexpected error in fetchData:", err);
      // Clear all data on unexpected error
      setPackages([]);
      setBookings([]);
      setCompanionPackages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Clear data when user changes or logs out
  useEffect(() => {
    if (!email) {
      setPackages([]);
      setBookings([]);
      setCompanionPackages([]);
      setCompanionBookings([]);
      setLoading(false);
    }
  }, [email]);

  const addPackage = async (pkg: Omit<TripPackage, "id" | "createdAt">) => {
    const created = (await apiPackages.create(pkg)) as Record<string, unknown>;
    setPackages((prev) => [...prev, toPackage(created)]);
  };

  const addBooking = async (booking: Omit<Booking, "id" | "bookedAt">) => {
    const payload = {
      ...booking,
      organiser: {
        ...booking.organiser,
        organiserAadharPath: booking.organiser.organiserAadharData ?? undefined,
        memberAadharPath: booking.organiser.memberAadharData ?? undefined,
      },
    };
    await apiBookings.create(payload);
    await fetchData();
  };

  const deleteBooking = async (bookingId: string) => {
    await apiBookings.delete(bookingId);
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const deletePackage = async (packageId: string) => {
    await apiPackages.delete(packageId);
    setPackages((prev) => prev.filter((p) => p.id !== packageId));
  };

  const addCompanionPackage = async (pkg: Omit<CompanionPackage, "id" | "createdAt" | "maxSeats" | "currentBookings">) => {
    const created = (await apiCompanions.create(pkg)) as Record<string, unknown>;
    setCompanionPackages((prev) => [...prev, toCompanionPackage(created)]);
  };

  const bookCompanionPackage = async (companionId: string, seatsBooked: number) => {
    await apiCompanions.book(companionId, seatsBooked);
    await fetchData(); // Refresh to get updated booking counts
  };

  const deleteCompanionPackage = async (companionId: string) => {
    await apiCompanions.delete(companionId);
    setCompanionPackages((prev) => prev.filter((p) => p.id !== companionId));
  };

  return (
    <TripPlannerContext.Provider
      value={{
        packages,
        bookings,
        companionPackages,
        companionBookings,
        loading,
        addPackage,
        addBooking,
        deleteBooking,
        deletePackage,
        addCompanionPackage,
        bookCompanionPackage,
        deleteCompanionPackage,
        refresh: fetchData,
      }}
    >
      {children}
    </TripPlannerContext.Provider>
  );
};

export const useTripPlanner = () => {
  const ctx = useContext(TripPlannerContext);
  if (!ctx) {
    throw new Error("useTripPlanner must be used within a TripPlannerProvider");
  }
  return ctx;
};
