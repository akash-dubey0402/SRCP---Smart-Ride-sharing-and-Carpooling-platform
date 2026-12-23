import React, { createContext, useContext } from "react";
import {
  BookingRecord,
  NotificationItem,
  RideService,
  SearchCriteria,
  UserProfile,
} from "../data/mockRideData";

export interface NewBookingPayload {
  serviceId: string;
  passengers: number;
  pickupPoint: string;
  notes: string;
  totalFare: number;
}

export interface RideAppContextValue {
  user: UserProfile;
  services: RideService[];
  upcomingBookings: BookingRecord[];
  bookingHistory: BookingRecord[];
  notifications: NotificationItem[];
  savedServiceIds: string[];
  searchCriteria: SearchCriteria;
  hasSearched: boolean;
  setSearchCriteria: React.Dispatch<React.SetStateAction<SearchCriteria>>;
  setHasSearched: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSavedService: (serviceId: string) => void;
  markAllNotificationsRead: () => void;
  createDemoBooking: (payload: NewBookingPayload) => BookingRecord | null;
  getServiceById: (serviceId: string) => RideService | undefined;
}

export const RideAppContext = createContext<RideAppContextValue | null>(null);

export const useRideApp = (): RideAppContextValue => {
  const ctx = useContext(RideAppContext);
  if (!ctx) {
    throw new Error("useRideApp must be used inside RideAppProvider");
  }
  return ctx;
};
