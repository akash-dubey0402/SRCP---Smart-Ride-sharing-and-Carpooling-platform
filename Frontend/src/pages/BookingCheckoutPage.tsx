import React, { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CalendarIcon,
  CarIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  InfoIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  StarIcon,
  UsersIcon,
} from "../components/Icons";
import { useRideApp } from "../context/rideAppStore";
import {
  BookingRecord,
  PLATFORM_FEE,
  RideService,
  SearchCriteria,
} from "../data/mockRideData";

interface LocationState {
  service?: RideService;
  searchCriteria?: SearchCriteria;
}

const BookingCheckoutPage: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) || null;

  const { getServiceById, searchCriteria, createDemoBooking } = useRideApp();

  // Always prefer live context service so seat updates reflect immediately
  const service = useMemo(() => {
    if (serviceId) {
      return getServiceById(serviceId) || state?.service;
    }
    return state?.service;
  }, [serviceId, getServiceById, state]);

  const initialPassengers = useMemo(() => {
    const requested =
      state?.searchCriteria?.passengers ?? searchCriteria.passengers ?? 1;
    if (!service || service.availableSeats === 0) return 1;
    return Math.min(Math.max(1, requested), service.availableSeats);
  }, [service, state, searchCriteria.passengers]);

  const [passengers, setPassengers] = useState<number>(initialPassengers);
  const [pickupPoint, setPickupPoint] = useState<string>(
    service?.pickupPoints[0] || ""
  );
  const [notes, setNotes] = useState<string>("");
  const [validationError, setValidationError] = useState<string>("");
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);

  if (!service) {
    return (
      <AppLayout breadcrumb="Booking & Scheduling">
        <div className="srcp-card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <h2 style={{ margin: "0 0 8px 0" }}>Service Not Found</h2>
          <p style={{ color: "#64748b", margin: "0 0 20px 0" }}>
            The selected ride could not be located. Please choose a ride from the
            service catalog.
          </p>
          <button
            type="button"
            className="srcp-btn srcp-btn-primary"
            onClick={() => navigate("/services/catalog")}
          >
            Back to Service Catalog
          </button>
        </div>
      </AppLayout>
    );
  }

  const isFullyBooked = service.availableSeats <= 0;
  const effectivePassengers = isFullyBooked
    ? 0
    : Math.min(passengers, service.availableSeats);
  const baseFare = service.pricePerSeat * effectivePassengers;
  const platformFee = isFullyBooked ? 0 : PLATFORM_FEE;
  const totalPayable = baseFare + platformFee;
  const selectedPickup = pickupPoint || service.pickupPoints[0] || service.from;
  const displayDate =
    state?.searchCriteria?.date || searchCriteria.date || service.date;

  const handleOpenConfirmModal = () => {
    if (isFullyBooked) {
      setValidationError("Sorry, this ride is fully booked.");
      return;
    }
    if (effectivePassengers < 1 || effectivePassengers > service.availableSeats) {
      setValidationError(
        `Please select between 1 and ${service.availableSeats} passenger(s).`
      );
      return;
    }
    if (!selectedPickup.trim()) {
      setValidationError("Please choose a pickup point.");
      return;
    }

    setValidationError("");
    setShowConfirmModal(true);
  };

  const handleConfirmBooking = () => {
    const created = createDemoBooking({
      serviceId: service.id,
      passengers: effectivePassengers,
      pickupPoint: selectedPickup,
      notes,
      totalFare: totalPayable,
    });

    setShowConfirmModal(false);
    if (created) {
      setConfirmedBooking(created);
    } else {
      setValidationError("Sorry, this ride is fully booked.");
    }
  };

  // Success State after confirming frontend demo booking
  if (confirmedBooking) {
    return (
      <AppLayout breadcrumb="Booking Confirmed">
        <div
          className="srcp-card"
          style={{
            maxWidth: 680,
            margin: "12px auto",
            textAlign: "center",
            padding: "36px 28px",
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#dcfce7",
              color: "#16a34a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <CheckCircleIcon size={34} />
          </div>

          <span className="srcp-badge srcp-badge-info" style={{ marginBottom: 12 }}>
            Frontend UI Demonstration
          </span>

          <h1 className="srcp-page-title" style={{ fontSize: 24 }}>
            Your booking request has been created successfully!
          </h1>
          <p className="srcp-page-subtitle" style={{ marginBottom: 22 }}>
            Reference ID <strong>{confirmedBooking.id}</strong> has been added to
            your dashboard upcoming rides (local frontend state only).
          </p>

          <div
            className="srcp-booking-card"
            style={{
              textAlign: "left",
              background: "#f8fafc",
              marginBottom: 22,
            }}
          >
            <div style={{ display: "grid", gap: 8, fontSize: 13.5, color: "#334155" }}>
              <div>
                <strong>Route:</strong> {confirmedBooking.from} →{" "}
                {confirmedBooking.to}
              </div>
              <div>
                <strong>Pickup Point:</strong> {confirmedBooking.pickupPoint}
              </div>
              <div>
                <strong>Date &amp; Time:</strong> {displayDate} ·{" "}
                {confirmedBooking.departureTime}
              </div>
              <div>
                <strong>Provider &amp; Vehicle:</strong>{" "}
                {confirmedBooking.providerName} ({confirmedBooking.vehicleInfo})
              </div>
              <div>
                <strong>Passengers:</strong> {confirmedBooking.passengers}
              </div>
              <div>
                <strong>Total Payable:</strong> ₹{confirmedBooking.fare}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className="srcp-btn srcp-btn-primary"
              onClick={() => navigate("/user/dashboard")}
            >
              Go to User Dashboard
            </button>
            <button
              type="button"
              className="srcp-btn srcp-btn-secondary"
              onClick={() => navigate("/services/catalog")}
            >
              Browse More Rides
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumb="Booking & Scheduling">
      {/* A. Page Header */}
      <div className="srcp-page-header">
        <div>
          <button
            type="button"
            className="srcp-btn srcp-btn-secondary"
            style={{ padding: "7px 14px", fontSize: 13, marginBottom: 12 }}
            onClick={() => navigate("/services/catalog")}
          >
            <ArrowLeftIcon size={15} />
            <span>Back to Service Catalog</span>
          </button>
          <h1 className="srcp-page-title">Review Your Ride</h1>
          <p className="srcp-page-subtitle">
            Check the ride details and confirm your travel requirements.
          </p>
        </div>

        <span
          className={`srcp-badge ${
            isFullyBooked ? "srcp-badge-danger" : "srcp-badge-success"
          }`}
          style={{ padding: "7px 14px" }}
        >
          {isFullyBooked
            ? "Fully Booked"
            : `${service.availableSeats} Seat${
                service.availableSeats === 1 ? "" : "s"
              } Available`}
        </span>
      </div>

      <div className="srcp-booking-layout">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* B. Selected Service Details + Route Timeline */}
          <section className="srcp-card">
            <div className="srcp-card-header">
              <div>
                <h2 className="srcp-card-title">Selected Ride &amp; Route Timeline</h2>
                <p className="srcp-card-sub">
                  {displayDate} · {service.distance} · Est. {service.duration}
                </p>
              </div>
              <span className="srcp-badge srcp-badge-info">
                <SnowflakeIcon size={13} />
                {service.ac ? "AC Ride" : "Non-AC"}
              </span>
            </div>

            <div className="srcp-route-timeline-v">
              <div className="srcp-timeline-stop">
                <span className="srcp-timeline-dot" />
                <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                  DEPARTURE · {service.departureTime}
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                  {service.from}
                </div>
                <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
                  Pickup point: {selectedPickup}
                </div>
              </div>

              <div
                style={{
                  fontSize: 12.5,
                  color: "#475569",
                  background: "#f8fafc",
                  padding: "8px 12px",
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                  width: "fit-content",
                }}
              >
                <ClockIcon size={13} />{" "}
                <strong>{service.duration}</strong> travel time ({service.distance})
              </div>

              <div className="srcp-timeline-stop">
                <span
                  className="srcp-timeline-dot"
                  style={{ borderColor: "#0ea5e9" }}
                />
                <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                  ESTIMATED ARRIVAL · {service.arrivalTime}
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                  {service.to}
                </div>
                <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
                  Central city drop-off corridor
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                paddingTop: 14,
                borderTop: "1px solid #f1f5f9",
                fontSize: 13,
                color: "#334155",
              }}
            >
              <span className="srcp-badge srcp-badge-neutral">
                <CarIcon size={13} />
                {service.vehicleName} ({service.vehicleType})
              </span>
              <span className="srcp-badge srcp-badge-neutral">
                Reg: {service.vehicleNumberMasked}
              </span>
              <span className="srcp-badge srcp-badge-neutral">
                <CalendarIcon size={13} />
                {displayDate}
              </span>
            </div>
          </section>

          {/* C. Service Provider Information */}
          <section className="srcp-card">
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <h2 className="srcp-card-title">Service Provider Information</h2>
              <span className="srcp-badge srcp-badge-info">
                <ShieldCheckIcon size={13} />
                Verified Provider
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <div
                className="srcp-avatar"
                style={{
                  width: 56,
                  height: 56,
                  fontSize: 18,
                  background: service.providerAvatarColor,
                }}
              >
                {service.providerInitials}
              </div>

              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                  {service.providerName}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 14,
                    marginTop: 4,
                    fontSize: 13,
                    color: "#475569",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <span style={{ color: "#f59e0b", display: "inline-flex" }}>
                      <StarIcon size={14} />
                    </span>
                    <strong>{service.providerRating.toFixed(1)}</strong> (
                    {service.providerReviews} reviews)
                  </span>
                  <span>
                    <strong>{service.providerCompletedRides}</strong> completed rides
                  </span>
                  <span>Member since {service.providerMemberSince}</span>
                </div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>
                  Vehicle: <strong>{service.vehicleName}</strong> ·{" "}
                  {service.vehicleType} ({service.vehicleNumberMasked})
                </div>
              </div>
            </div>
          </section>

          {/* D. Availability Details */}
          <section className="srcp-card">
            <div className="srcp-card-header" style={{ marginBottom: 8 }}>
              <div>
                <h2 className="srcp-card-title">Seat Availability Details</h2>
                <p className="srcp-card-sub">
                  Live capacity breakdown for this vehicle
                </p>
              </div>
              <span
                className={`srcp-badge ${
                  isFullyBooked ? "srcp-badge-danger" : "srcp-badge-success"
                }`}
              >
                {isFullyBooked ? "Full" : "Seats Open"}
              </span>
            </div>

            <div className="srcp-seat-grid">
              <div className="srcp-seat-stat">
                <strong>{service.totalSeats}</strong>
                <span>Total Seats</span>
              </div>
              <div className="srcp-seat-stat">
                <strong>{service.bookedSeats}</strong>
                <span>Booked Seats</span>
              </div>
              <div
                className="srcp-seat-stat"
                style={{
                  background: isFullyBooked ? "#fef2f2" : "#f0fdf4",
                  borderColor: isFullyBooked ? "#fecaca" : "#bbf7d0",
                }}
              >
                <strong style={{ color: isFullyBooked ? "#dc2626" : "#15803d" }}>
                  {service.availableSeats}
                </strong>
                <span>Available Seats</span>
              </div>
            </div>

            {/* Visual Seat Occupancy Bar */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              {Array.from({ length: service.totalSeats }).map((_, idx) => {
                const isBooked = idx < service.bookedSeats;
                return (
                  <span
                    key={idx}
                    className={`srcp-badge ${
                      isBooked ? "srcp-badge-neutral" : "srcp-badge-success"
                    }`}
                  >
                    <UsersIcon size={12} />
                    Seat {idx + 1}: {isBooked ? "Booked" : "Available"}
                  </span>
                );
              })}
            </div>

            {isFullyBooked && (
              <div
                className="srcp-badge srcp-badge-danger"
                role="alert"
                style={{
                  marginTop: 14,
                  padding: "11px 14px",
                  borderRadius: 12,
                  display: "flex",
                  width: "100%",
                  fontSize: 13.5,
                }}
              >
                <AlertCircleIcon size={17} />
                <span>Sorry, this ride is fully booked.</span>
              </div>
            )}
          </section>

          {/* Cancellation Policy & Travel Instructions */}
          <section className="srcp-card">
            <h2 className="srcp-card-title" style={{ marginBottom: 12 }}>
              Cancellation Policy &amp; Travel Instructions
            </h2>
            <div style={{ display: "grid", gap: 10, fontSize: 13.5, color: "#475569" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ color: "#2563eb", marginTop: 2 }}>
                  <InfoIcon size={16} />
                </span>
                <span>
                  <strong>Free Cancellation:</strong> Cancel up to 4 hours before
                  departure for a 100% refund. Cancellations within 4 hours
                  incur a 25% fee.
                </span>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ color: "#2563eb", marginTop: 2 }}>
                  <ClockIcon size={16} />
                </span>
                <span>
                  <strong>Arrive Early:</strong> Please reach your selected pickup
                  point at least 10 minutes prior to departure.
                </span>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ color: "#2563eb", marginTop: 2 }}>
                  <ShieldCheckIcon size={16} />
                </span>
                <span>
                  <strong>Luggage &amp; Verification:</strong> Carry a valid
                  government ID and limit luggage to 1 medium cabin bag per seat.
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: E. Passenger Info + F. Fare Summary + G. Book Now */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* E. Passenger and Booking Information */}
          <section className="srcp-card">
            <h2 className="srcp-card-title" style={{ marginBottom: 16 }}>
              Passenger &amp; Booking Information
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Passenger Count */}
              <div>
                <label className="srcp-field-label">
                  Number of Passengers (Max: {service.availableSeats})
                </label>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div className="srcp-stepper">
                    <button
                      type="button"
                      aria-label="Decrease passengers"
                      disabled={isFullyBooked || effectivePassengers <= 1}
                      onClick={() =>
                        setPassengers((prev) => Math.max(1, prev - 1))
                      }
                    >
                      −
                    </button>
                    <strong style={{ minWidth: 20, textAlign: "center" }}>
                      {isFullyBooked ? 0 : effectivePassengers}
                    </strong>
                    <button
                      type="button"
                      aria-label="Increase passengers"
                      disabled={
                        isFullyBooked ||
                        effectivePassengers >= service.availableSeats
                      }
                      onClick={() =>
                        setPassengers((prev) =>
                          Math.min(service.availableSeats, prev + 1)
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                  <span style={{ fontSize: 12.5, color: "#64748b" }}>
                    {isFullyBooked
                      ? "0 seats available"
                      : `${service.availableSeats} seat${
                          service.availableSeats > 1 ? "s" : ""
                        } remaining`}
                  </span>
                </div>
              </div>

              {/* Pickup Point */}
              <div>
                <label className="srcp-field-label" htmlFor="pickup-select">
                  Select Pickup Point
                </label>
                <div className="srcp-input-box">
                  <span className="srcp-input-box-icon">
                    <MapPinIcon size={16} />
                  </span>
                  <select
                    id="pickup-select"
                    className="srcp-control"
                    disabled={isFullyBooked}
                    value={selectedPickup}
                    onChange={(e) => setPickupPoint(e.target.value)}
                  >
                    {service.pickupPoints.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="srcp-field-label" htmlFor="booking-notes">
                  Special Instructions / Notes (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  disabled={isFullyBooked}
                  className="srcp-control srcp-control-plain"
                  style={{ height: "auto", padding: "10px 12px", resize: "vertical" }}
                  placeholder="e.g., Carrying 1 small backpack, waiting near Gate 2..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* F. Fare Summary & G. Book Now */}
          <section className="srcp-card">
            <h2 className="srcp-card-title" style={{ marginBottom: 12 }}>
              Fare Summary
            </h2>

            <div className="srcp-fare-row">
              <span>Price per passenger</span>
              <strong>₹{service.pricePerSeat}</strong>
            </div>
            <div className="srcp-fare-row">
              <span>Number of passengers</span>
              <strong>{effectivePassengers}</strong>
            </div>
            <div className="srcp-fare-row">
              <span>Base fare</span>
              <strong>₹{baseFare}</strong>
            </div>
            <div className="srcp-fare-row">
              <span>Platform fee</span>
              <strong>₹{platformFee}</strong>
            </div>

            <div className="srcp-fare-total">
              <span>Total Payable</span>
              <span>₹{totalPayable}</span>
            </div>

            {validationError && (
              <div
                className="srcp-badge srcp-badge-danger"
                role="alert"
                style={{
                  marginTop: 14,
                  padding: "9px 12px",
                  borderRadius: 10,
                  display: "flex",
                  width: "100%",
                }}
              >
                <AlertCircleIcon size={15} />
                <span>{validationError}</span>
              </div>
            )}

            <button
              type="button"
              className="srcp-btn srcp-btn-primary srcp-btn-lg"
              disabled={isFullyBooked}
              style={{ width: "100%", marginTop: 18 }}
              onClick={handleOpenConfirmModal}
            >
              {isFullyBooked ? "Sorry, this ride is fully booked." : "Book Now"}
            </button>

            <p
              style={{
                fontSize: 12,
                color: "#64748b",
                textAlign: "center",
                margin: "10px 0 0 0",
              }}
            >
              Frontend UI preview · No real charge or database record is created
            </p>
          </section>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="srcp-modal-backdrop"
          onClick={() => setShowConfirmModal(false)}
        >
          <div className="srcp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <div>
                <h3 className="srcp-card-title">Confirm Your Ride Booking</h3>
                <p className="srcp-card-sub">
                  Review your trip summary before confirming
                </p>
              </div>
              <button
                type="button"
                className="srcp-icon-btn"
                aria-label="Close"
                onClick={() => setShowConfirmModal(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div
              className="srcp-booking-card"
              style={{ background: "#f8fafc", marginBottom: 16 }}
            >
              <div style={{ display: "grid", gap: 8, fontSize: 13.5, color: "#334155" }}>
                <div>
                  <strong>Route:</strong> {service.from} → {service.to}
                </div>
                <div>
                  <strong>Date &amp; Departure:</strong> {displayDate} ·{" "}
                  {service.departureTime}
                </div>
                <div>
                  <strong>Pickup Point:</strong> {selectedPickup}
                </div>
                <div>
                  <strong>Provider:</strong> {service.providerName} (
                  {service.vehicleName})
                </div>
                <div>
                  <strong>Passengers:</strong> {effectivePassengers}
                </div>
                {notes.trim() && (
                  <div>
                    <strong>Notes:</strong> {notes.trim()}
                  </div>
                )}
                <div
                  style={{
                    paddingTop: 8,
                    borderTop: "1px solid #e2e8f0",
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#0f172a",
                  }}
                >
                  Total Payable: ₹{totalPayable}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="srcp-btn srcp-btn-secondary"
                onClick={() => setShowConfirmModal(false)}
              >
                Go Back
              </button>
              <button
                type="button"
                className="srcp-btn srcp-btn-primary"
                onClick={handleConfirmBooking}
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default BookingCheckoutPage;
