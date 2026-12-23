import React, { useState } from "react";
import {
  BookingRecord,
  DEFAULT_SEARCH_CRITERIA,
  INITIAL_BOOKING_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_SERVICES,
  INITIAL_UPCOMING_BOOKINGS,
  MOCK_USER,
  NotificationItem,
  RideService,
  SearchCriteria,
} from "../data/mockRideData";
import { NewBookingPayload, RideAppContext } from "./rideAppStore";

export const RideAppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [services, setServices] = useState<RideService[]>(INITIAL_SERVICES);
  const [upcomingBookings, setUpcomingBookings] = useState<BookingRecord[]>(
    INITIAL_UPCOMING_BOOKINGS
  );
  const [bookingHistory] = useState<BookingRecord[]>(INITIAL_BOOKING_HISTORY);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>(["srv-1"]);
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>(
    DEFAULT_SEARCH_CRITERIA
  );
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const toggleSavedService = (serviceId: string) => {
    setSavedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
  };

  const getServiceById = (serviceId: string) =>
    services.find((srv) => srv.id === serviceId);

  const createDemoBooking = ({
    serviceId,
    passengers,
    pickupPoint,
    totalFare,
  }: NewBookingPayload): BookingRecord | null => {
    const target = services.find((srv) => srv.id === serviceId);
    if (!target || target.availableSeats < passengers || passengers < 1) {
      return null;
    }

    const nextBookingNumber = 404 + upcomingBookings.length;
    const newBooking: BookingRecord = {
      id: `BK-2026-${nextBookingNumber}`,
      serviceId: target.id,
      from: target.from,
      to: target.to,
      date: target.date,
      departureTime: target.departureTime,
      providerName: target.providerName,
      vehicleInfo: `${target.vehicleName} · ${target.vehicleNumberMasked}`,
      passengers,
      pickupPoint,
      fare: totalFare,
      status: "Confirmed",
      isDemo: true,
    };

    setServices((prev) =>
      prev.map((srv) =>
        srv.id === serviceId
          ? {
              ...srv,
              bookedSeats: srv.bookedSeats + passengers,
              availableSeats: Math.max(0, srv.availableSeats - passengers),
            }
          : srv
      )
    );

    setUpcomingBookings((prev) => [newBooking, ...prev]);

    setNotifications((prev) => [
      {
        id: `noti-${Date.now()}`,
        title: "Your booking has been confirmed.",
        message: `${target.from} → ${target.to} with ${target.providerName} (${passengers} seat${passengers > 1 ? "s" : ""}, ${newBooking.id}).`,
        time: "Just now",
        type: "success",
        unread: true,
      },
      ...prev,
    ]);

    return newBooking;
  };

  return (
    <RideAppContext.Provider
      value={{
        user: MOCK_USER,
        services,
        upcomingBookings,
        bookingHistory,
        notifications,
        savedServiceIds,
        searchCriteria,
        hasSearched,
        setSearchCriteria,
        setHasSearched,
        toggleSavedService,
        markAllNotificationsRead,
        createDemoBooking,
        getServiceById,
      }}
    >
      {children}
    </RideAppContext.Provider>
  );
};
