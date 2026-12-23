import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppLayout } from "../components/AppLayout";
import {
  ArrowRightIcon,
  CalendarIcon,
  CarIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  CompassIcon,
  CreditCardIcon,
  HelpCircleIcon,
  HistoryIcon,
  MapPinIcon,
  TrendingUpIcon,
  UserIcon,
  WalletIcon,
} from "../components/Icons";
import { useRideApp } from "../context/rideAppStore";
import {
  BookingRecord,
  MONTHLY_ANALYTICS_DATA,
} from "../data/mockRideData";

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    upcomingBookings,
    bookingHistory,
    notifications,
    markAllNotificationsRead,
  } = useRideApp();

  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    null
  );
  const [activeInfoModal, setActiveInfoModal] = useState<
    null | "payments" | "profile" | "support" | "notifications"
  >(null);

  const demoAddedBookings = upcomingBookings.filter((b) => b.isDemo);
  const totalBookingsCount = 24 + demoAddedBookings.length;
  const upcomingCount = upcomingBookings.length;
  const completedCount = 18;
  const extraSpend = demoAddedBookings.reduce((sum, b) => sum + b.fare, 0);
  const totalSpendingFormatted = `₹${(4500 + extraSpend).toLocaleString("en-IN")}`;

  const [todayFormatted] = useState(() =>
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  );

  const getStatusBadgeClass = (status: BookingRecord["status"]) => {
    switch (status) {
      case "Completed":
      case "Confirmed":
        return "srcp-badge srcp-badge-success";
      case "Pending":
        return "srcp-badge srcp-badge-warning";
      case "Cancelled":
        return "srcp-badge srcp-badge-danger";
      default:
        return "srcp-badge srcp-badge-neutral";
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <AppLayout breadcrumb="User Dashboard">
      {/* A. Dashboard Header */}
      <div className="srcp-page-header">
        <div>
          <h1 className="srcp-page-title">Good Morning, {user.name}!</h1>
          <p className="srcp-page-subtitle">
            Here&apos;s an overview of your travel activities.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="srcp-badge srcp-badge-info" style={{ padding: "7px 14px" }}>
            <CalendarIcon size={14} />
            <span>{todayFormatted}</span>
          </span>
        </div>
      </div>

      {/* B. Statistics Cards */}
      <section className="srcp-stats-grid" aria-label="Travel statistics">
        <div className="srcp-stat-card">
          <div className="srcp-stat-top">
            <div
              className="srcp-stat-icon"
              style={{ background: "#eff6ff", color: "#2563eb" }}
            >
              <CarIcon size={21} />
            </div>
            <span className="srcp-stat-trend">
              <TrendingUpIcon size={13} />
              +12%
            </span>
          </div>
          <div>
            <div className="srcp-stat-value">{totalBookingsCount}</div>
            <div className="srcp-stat-label">Total Bookings</div>
          </div>
        </div>

        <div className="srcp-stat-card">
          <div className="srcp-stat-top">
            <div
              className="srcp-stat-icon"
              style={{ background: "#fef3c7", color: "#d97706" }}
            >
              <CalendarIcon size={21} />
            </div>
            <span
              className="srcp-stat-trend"
              style={{ background: "#fef3c7", color: "#b45309" }}
            >
              Scheduled
            </span>
          </div>
          <div>
            <div className="srcp-stat-value">{upcomingCount}</div>
            <div className="srcp-stat-label">Upcoming Bookings</div>
          </div>
        </div>

        <div className="srcp-stat-card">
          <div className="srcp-stat-top">
            <div
              className="srcp-stat-icon"
              style={{ background: "#dcfce7", color: "#16a34a" }}
            >
              <CheckCircleIcon size={21} />
            </div>
            <span
              className="srcp-stat-trend"
              style={{ background: "#dcfce7", color: "#15803d" }}
            >
              94% On-Time
            </span>
          </div>
          <div>
            <div className="srcp-stat-value">{completedCount}</div>
            <div className="srcp-stat-label">Completed Bookings</div>
          </div>
        </div>

        <div className="srcp-stat-card">
          <div className="srcp-stat-top">
            <div
              className="srcp-stat-icon"
              style={{ background: "#f3e8ff", color: "#7c3aed" }}
            >
              <WalletIcon size={21} />
            </div>
            <span
              className="srcp-stat-trend"
              style={{ background: "#f3e8ff", color: "#6d28d9" }}
            >
              Saved ₹1,850
            </span>
          </div>
          <div>
            <div className="srcp-stat-value">{totalSpendingFormatted}</div>
            <div className="srcp-stat-label">Total Spending</div>
          </div>
        </div>
      </section>

      {/* C. Find Available Services – Primary Action */}
      <section className="srcp-hero-banner" aria-label="Find a ride">
        <div>
          <div className="srcp-hero-banner-pill">
            <CompassIcon size={14} />
            <span>Smart Carpool Matching</span>
          </div>
          <h2>Where would you like to go?</h2>
          <p>
            Find comfortable and affordable rides that match your travel plans.
          </p>
        </div>

        <button
          type="button"
          className="srcp-hero-cta"
          onClick={() => navigate("/services/catalog")}
        >
          <span>Find Available Services</span>
          <ArrowRightIcon size={18} />
        </button>
      </section>

      {/* D. Upcoming Bookings & G. Quick Actions / H. Notifications */}
      <div className="srcp-dash-grid">
        {/* D. Upcoming Bookings */}
        <section id="upcoming" className="srcp-card">
          <div className="srcp-card-header">
            <div>
              <h2 className="srcp-card-title">Upcoming Bookings</h2>
              <p className="srcp-card-sub">
                Your scheduled intercity and daily carpool journeys
              </p>
            </div>
            <button
              type="button"
              className="srcp-btn srcp-btn-secondary"
              style={{ padding: "7px 12px", fontSize: 12.5 }}
              onClick={() => navigate("/services/catalog")}
            >
              + Book New Ride
            </button>
          </div>

          <div className="srcp-upcoming-list">
            {upcomingBookings.map((booking) => (
              <div key={booking.id} className="srcp-booking-card">
                <div className="srcp-booking-top">
                  <span className="srcp-booking-id">{booking.id}</span>
                  <span className={getStatusBadgeClass(booking.status)}>
                    {booking.status}
                  </span>
                </div>

                <div className="srcp-route-line">
                  <MapPinIcon size={17} />
                  <span>{booking.from}</span>
                  <ArrowRightIcon size={16} />
                  <span>{booking.to}</span>
                </div>

                <div className="srcp-booking-meta">
                  <span>
                    <CalendarIcon size={14} />
                    {booking.date}
                  </span>
                  <span>
                    <ClockIcon size={14} />
                    {booking.departureTime}
                  </span>
                  <span>
                    <UserIcon size={14} />
                    {booking.providerName}
                  </span>
                  <span>
                    <CarIcon size={14} />
                    {booking.vehicleInfo}
                  </span>
                </div>

                <div className="srcp-booking-bottom">
                  <div className="srcp-fare-text">₹{booking.fare}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="srcp-btn srcp-btn-ghost"
                      style={{ padding: "7px 14px", fontSize: 13 }}
                      onClick={() => setSelectedBooking(booking)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Quick Actions + Notifications */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {/* G. Quick Actions */}
          <section className="srcp-card">
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="srcp-card-title">Quick Actions</h2>
                <p className="srcp-card-sub">Shortcuts to key features</p>
              </div>
            </div>

            <div className="srcp-quick-grid">
              <button
                type="button"
                className="srcp-quick-item"
                onClick={() => navigate("/services/catalog")}
              >
                <div className="srcp-quick-icon">
                  <CompassIcon size={18} />
                </div>
                <div>
                  <div className="srcp-quick-title">Find a Ride</div>
                  <div className="srcp-quick-sub">Browse services</div>
                </div>
              </button>

              <button
                type="button"
                className="srcp-quick-item"
                onClick={() => scrollToSection("upcoming")}
              >
                <div className="srcp-quick-icon">
                  <CalendarIcon size={18} />
                </div>
                <div>
                  <div className="srcp-quick-title">My Bookings</div>
                  <div className="srcp-quick-sub">{upcomingCount} active</div>
                </div>
              </button>

              <button
                type="button"
                className="srcp-quick-item"
                onClick={() => scrollToSection("history")}
              >
                <div className="srcp-quick-icon">
                  <HistoryIcon size={18} />
                </div>
                <div>
                  <div className="srcp-quick-title">Ride History</div>
                  <div className="srcp-quick-sub">Past trips</div>
                </div>
              </button>

              <button
                type="button"
                className="srcp-quick-item"
                onClick={() => setActiveInfoModal("payments")}
              >
                <div className="srcp-quick-icon">
                  <CreditCardIcon size={18} />
                </div>
                <div>
                  <div className="srcp-quick-title">Payments</div>
                  <div className="srcp-quick-sub">UPI &amp; Receipts</div>
                </div>
              </button>

              <button
                type="button"
                className="srcp-quick-item"
                onClick={() => setActiveInfoModal("profile")}
              >
                <div className="srcp-quick-icon">
                  <UserIcon size={18} />
                </div>
                <div>
                  <div className="srcp-quick-title">My Profile</div>
                  <div className="srcp-quick-sub">Account details</div>
                </div>
              </button>

              <button
                type="button"
                className="srcp-quick-item"
                onClick={() => setActiveInfoModal("support")}
              >
                <div className="srcp-quick-icon">
                  <HelpCircleIcon size={18} />
                </div>
                <div>
                  <div className="srcp-quick-title">Help &amp; Support</div>
                  <div className="srcp-quick-sub">24/7 assistance</div>
                </div>
              </button>
            </div>
          </section>

          {/* H. Notifications */}
          <section className="srcp-card">
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="srcp-card-title">Notifications</h2>
                <p className="srcp-card-sub">Recent ride &amp; payment alerts</p>
              </div>
              <button
                type="button"
                className="srcp-link-btn"
                onClick={() => setActiveInfoModal("notifications")}
              >
                View All
              </button>
            </div>

            <div className="srcp-noti-list">
              {notifications.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className={`srcp-noti-item ${item.unread ? "unread" : ""}`}
                >
                  <span
                    className="srcp-noti-dot"
                    style={{
                      background:
                        item.type === "success"
                          ? "#16a34a"
                          : item.type === "danger"
                          ? "#dc2626"
                          : "#2563eb",
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#64748b",
                        marginTop: 2,
                      }}
                    >
                      {item.message}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#94a3b8",
                        marginTop: 4,
                      }}
                    >
                      {item.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* F. Ride Activity Analytics & E. Recent Booking History */}
      <div className="srcp-dash-grid" style={{ marginBottom: 0 }}>
        {/* E. Recent Booking History */}
        <section id="history" className="srcp-card">
          <div className="srcp-card-header">
            <div>
              <h2 className="srcp-card-title">Recent Booking History</h2>
              <p className="srcp-card-sub">Latest five recorded trips</p>
            </div>
            <span className="srcp-badge srcp-badge-neutral">Last 5 rides</span>
          </div>

          <div className="srcp-table-wrap">
            <table className="srcp-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Date</th>
                  <th>Fare</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookingHistory.slice(0, 5).map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 700, color: "#0f172a" }}>
                      {row.id}
                    </td>
                    <td>{row.from}</td>
                    <td>{row.to}</td>
                    <td>{row.date}</td>
                    <td style={{ fontWeight: 700 }}>₹{row.fare}</td>
                    <td>
                      <span className={getStatusBadgeClass(row.status)}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* F. Ride Activity Analytics */}
        <section className="srcp-card">
          <div className="srcp-card-header">
            <div>
              <h2 className="srcp-card-title">Ride Activity Analytics</h2>
              <p className="srcp-card-sub">
                Monthly rides &amp; spending overview
              </p>
            </div>
          </div>

          <div style={{ width: "100%", height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={MONTHLY_ANALYTICS_DATA}
                margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 10px 25px rgba(15,23,42,0.12)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  yAxisId="left"
                  dataKey="rides"
                  name="Monthly Rides"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  barSize={24}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="spending"
                  name="Spending (₹)"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#0ea5e9" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="srcp-modal-backdrop"
          onClick={() => setSelectedBooking(null)}
        >
          <div className="srcp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <div>
                <h3 className="srcp-card-title">
                  Booking Details · {selectedBooking.id}
                </h3>
                <p className="srcp-card-sub">
                  {selectedBooking.from} → {selectedBooking.to}
                </p>
              </div>
              <button
                type="button"
                className="srcp-icon-btn"
                aria-label="Close"
                onClick={() => setSelectedBooking(null)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div style={{ display: "grid", gap: 10, fontSize: 14, color: "#334155" }}>
              <div>
                <strong>Status:</strong>{" "}
                <span className={getStatusBadgeClass(selectedBooking.status)}>
                  {selectedBooking.status}
                </span>
              </div>
              <div>
                <strong>Travel Date:</strong> {selectedBooking.date}
              </div>
              <div>
                <strong>Departure Time:</strong> {selectedBooking.departureTime}
              </div>
              <div>
                <strong>Service Provider:</strong> {selectedBooking.providerName}
              </div>
              <div>
                <strong>Vehicle:</strong> {selectedBooking.vehicleInfo}
              </div>
              {selectedBooking.pickupPoint && (
                <div>
                  <strong>Pickup Point:</strong> {selectedBooking.pickupPoint}
                </div>
              )}
              <div>
                <strong>Seats Reserved:</strong> {selectedBooking.passengers}
              </div>
              <div>
                <strong>Total Fare:</strong> ₹{selectedBooking.fare}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 20,
              }}
            >
              {selectedBooking.serviceId && (
                <button
                  type="button"
                  className="srcp-btn srcp-btn-secondary"
                  onClick={() => {
                    const targetId = selectedBooking.serviceId;
                    setSelectedBooking(null);
                    navigate(`/booking/schedule/${targetId}`);
                  }}
                >
                  Open Service Page
                </button>
              )}
              <button
                type="button"
                className="srcp-btn srcp-btn-primary"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Action Modals (Payments, Profile, Support, All Notifications) */}
      {activeInfoModal && (
        <div
          className="srcp-modal-backdrop"
          onClick={() => setActiveInfoModal(null)}
        >
          <div className="srcp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <h3 className="srcp-card-title">
                {activeInfoModal === "payments" && "Payments & Wallet"}
                {activeInfoModal === "profile" && "My Profile"}
                {activeInfoModal === "support" && "Help & Support"}
                {activeInfoModal === "notifications" && "All Notifications"}
              </h3>
              <button
                type="button"
                className="srcp-icon-btn"
                aria-label="Close"
                onClick={() => setActiveInfoModal(null)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            {activeInfoModal === "payments" && (
              <div style={{ display: "grid", gap: 12, fontSize: 13.5, color: "#334155" }}>
                <div className="srcp-booking-card" style={{ background: "#f8fafc" }}>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    Total Spent Across Rides
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#0f172a" }}>
                    {totalSpendingFormatted}
                  </div>
                  <div style={{ fontSize: 12, color: "#15803d", marginTop: 4 }}>
                    Default Payment Method: UPI (akash@okaxis)
                  </div>
                </div>
                <p style={{ margin: 0 }}>
                  All completed carpool rides include transparent fare splits and
                  instant digital receipts.
                </p>
              </div>
            )}

            {activeInfoModal === "profile" && (
              <div style={{ display: "grid", gap: 10, fontSize: 14, color: "#334155" }}>
                <div><strong>Full Name:</strong> {user.name}</div>
                <div><strong>Email:</strong> {user.email}</div>
                <div><strong>Phone:</strong> {user.phone}</div>
                <div><strong>City:</strong> {user.city}</div>
                <div><strong>Member Since:</strong> {user.memberSince}</div>
                <div><strong>Commuter Rating:</strong> {user.rating} ★</div>
              </div>
            )}

            {activeInfoModal === "support" && (
              <div style={{ display: "grid", gap: 12, fontSize: 13.5, color: "#334155" }}>
                <p style={{ margin: 0 }}>
                  Need help with a ride booking, pickup point, or cancellation?
                </p>
                <div className="srcp-booking-card" style={{ background: "#f8fafc" }}>
                  <div><strong>Support Email:</strong> support@srcp-mobility.in</div>
                  <div style={{ marginTop: 6 }}>
                    <strong>Emergency Helpline:</strong> 1800-102-SRCP (24/7)
                  </div>
                </div>
              </div>
            )}

            {activeInfoModal === "notifications" && (
              <div className="srcp-noti-list">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`srcp-noti-item ${item.unread ? "unread" : ""}`}
                  >
                    <span
                      className="srcp-noti-dot"
                      style={{
                        background:
                          item.type === "success"
                            ? "#16a34a"
                            : item.type === "danger"
                            ? "#dc2626"
                            : "#2563eb",
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                        {item.message}
                      </div>
                      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
                        {item.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
              {activeInfoModal === "notifications" && (
                <button
                  type="button"
                  className="srcp-btn srcp-btn-secondary"
                  onClick={markAllNotificationsRead}
                >
                  Mark All Read
                </button>
              )}
              <button
                type="button"
                className="srcp-btn srcp-btn-primary"
                onClick={() => setActiveInfoModal(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default DashboardPage;
