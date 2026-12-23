import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useRideApp } from "../context/rideAppStore";
import "../styles/srcpApp.css";
import {
  BellIcon,
  CalendarIcon,
  CarIcon,
  CloseIcon,
  CompassIcon,
  CreditCardIcon,
  DashboardIcon,
  HistoryIcon,
  LogOutIcon,
  MenuIcon,
  UserIcon,
} from "./Icons";

interface AppLayoutProps {
  breadcrumb: string;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ breadcrumb, children }) => {
  const navigate = useNavigate();
  const { user, notifications, markAllNotificationsRead } = useRideApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotiDropdown, setShowNotiDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAllNotiModal, setShowAllNotiModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const [formattedDate] = useState(() =>
    new Date().toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  );

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    navigate("/");
  };

  return (
    <div className="srcp-shell">
      <div
        className={`srcp-sidebar-overlay ${mobileMenuOpen ? "open" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Consistent Navigation Sidebar */}
      <aside className={`srcp-sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div>
          <div className="srcp-sidebar-brand">
            <div className="srcp-brand-mark">
              <CarIcon size={21} />
            </div>
            <div>
              <div className="srcp-brand-title">SRSCP</div>
              <div className="srcp-brand-sub">Smart Ride &amp; Carpool</div>
            </div>
          </div>

          <div className="srcp-nav-label">Navigation</div>
          <nav className="srcp-nav-list" aria-label="Main navigation">
            <NavLink
              to="/user/dashboard"
              className={({ isActive }) =>
                `srcp-nav-item ${isActive ? "active" : ""}`
              }
              onClick={() => setMobileMenuOpen(false)}
            >
              <DashboardIcon size={18} />
              <span>User Dashboard</span>
            </NavLink>

            <NavLink
              to="/services/catalog"
              className={({ isActive }) =>
                `srcp-nav-item ${isActive ? "active" : ""}`
              }
              onClick={() => setMobileMenuOpen(false)}
            >
              <CompassIcon size={18} />
              <span>Find Services</span>
            </NavLink>

            <button
              type="button"
              className="srcp-nav-item"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/user/dashboard#upcoming");
              }}
            >
              <CalendarIcon size={18} />
              <span>My Bookings</span>
            </button>

            <button
              type="button"
              className="srcp-nav-item"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/user/dashboard#history");
              }}
            >
              <HistoryIcon size={18} />
              <span>Ride History</span>
            </button>

            <button
              type="button"
              className="srcp-nav-item"
              onClick={() => {
                setMobileMenuOpen(false);
                setShowProfileModal(true);
              }}
            >
              <UserIcon size={18} />
              <span>My Profile</span>
            </button>
          </nav>
        </div>

        <div className="srcp-sidebar-footer">
          <div className="srcp-user-chip">
            <div className="srcp-avatar">{user.avatarInitials}</div>
            <div style={{ minWidth: 0 }}>
              <div className="srcp-user-chip-name">{user.name}</div>
              <div className="srcp-user-chip-role">{user.role}</div>
            </div>
          </div>
          <button
            type="button"
            className="srcp-nav-item"
            onClick={handleLogout}
          >
            <LogOutIcon size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="srcp-main-wrap">
        <header className="srcp-topbar">
          <div className="srcp-topbar-left">
            <button
              type="button"
              className="srcp-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <MenuIcon size={18} />
            </button>

            <div className="srcp-breadcrumb">
              <span>SRSCP</span>
              <span>/</span>
              <span className="srcp-breadcrumb-current">{breadcrumb}</span>
            </div>
          </div>

          <div className="srcp-topbar-right">
            <span className="srcp-date-pill">
              <CalendarIcon size={14} />
              <span>{formattedDate}</span>
            </span>

            {/* Notification Bell */}
            <button
              type="button"
              className="srcp-icon-btn"
              aria-label="Notifications"
              onClick={() => {
                setShowNotiDropdown((prev) => !prev);
                setShowProfileMenu(false);
              }}
            >
              <BellIcon size={18} />
              {unreadCount > 0 && (
                <span className="srcp-badge-dot">{unreadCount}</span>
              )}
            </button>

            {/* Profile Menu Trigger */}
            <button
              type="button"
              className="srcp-profile-btn"
              onClick={() => {
                setShowProfileMenu((prev) => !prev);
                setShowNotiDropdown(false);
              }}
            >
              <div
                className="srcp-avatar"
                style={{ width: 32, height: 32, fontSize: 12 }}
              >
                {user.avatarInitials}
              </div>
              <span className="srcp-profile-btn-name">{user.name}</span>
            </button>

            {/* Notifications Dropdown */}
            {showNotiDropdown && (
              <div className="srcp-dropdown">
                <div className="srcp-dropdown-header">
                  <span>Notifications ({unreadCount} unread)</span>
                  <button
                    type="button"
                    className="srcp-link-btn"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </button>
                </div>
                <div style={{ padding: 12, maxHeight: 290, overflowY: "auto" }}>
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
                              fontSize: 12.5,
                              fontWeight: 700,
                              color: "#0f172a",
                            }}
                          >
                            {item.title}
                          </div>
                          <div
                            style={{
                              fontSize: 11.5,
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
                </div>
                <div
                  style={{
                    padding: "10px 16px",
                    borderTop: "1px solid #f1f5f9",
                    textAlign: "center",
                  }}
                >
                  <button
                    type="button"
                    className="srcp-link-btn"
                    onClick={() => {
                      setShowNotiDropdown(false);
                      setShowAllNotiModal(true);
                    }}
                  >
                    View All Notifications
                  </button>
                </div>
              </div>
            )}

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="srcp-dropdown srcp-dropdown-sm">
                <div style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>
                    {user.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                    {user.email}
                  </div>
                </div>
                <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 2 }}>
                  <button
                    type="button"
                    className="srcp-suggestion-item"
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowProfileModal(true);
                    }}
                  >
                    <UserIcon size={15} />
                    <span>My Profile</span>
                  </button>
                  <button
                    type="button"
                    className="srcp-suggestion-item"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/services/catalog");
                    }}
                  >
                    <CompassIcon size={15} />
                    <span>Find Available Services</span>
                  </button>
                  <button
                    type="button"
                    className="srcp-suggestion-item"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/user/dashboard#history");
                    }}
                  >
                    <CreditCardIcon size={15} />
                    <span>Payments &amp; History</span>
                  </button>
                  <button
                    type="button"
                    className="srcp-suggestion-item"
                    style={{ color: "#dc2626" }}
                    onClick={handleLogout}
                  >
                    <LogOutIcon size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="srcp-page">{children}</main>
      </div>

      {/* View All Notifications Modal */}
      {showAllNotiModal && (
        <div className="srcp-modal-backdrop" onClick={() => setShowAllNotiModal(false)}>
          <div className="srcp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="srcp-card-header" style={{ marginBottom: 14 }}>
              <div>
                <h3 className="srcp-card-title">All Notifications</h3>
                <p className="srcp-card-sub">
                  Recent updates for your rides and payments
                </p>
              </div>
              <button
                type="button"
                className="srcp-icon-btn"
                aria-label="Close"
                onClick={() => setShowAllNotiModal(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>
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
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 12.5, color: "#475569", marginTop: 2 }}>
                      {item.message}
                    </div>
                    <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 4 }}>
                      {item.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
              <button
                type="button"
                className="srcp-btn srcp-btn-secondary"
                onClick={markAllNotificationsRead}
              >
                Mark All as Read
              </button>
              <button
                type="button"
                className="srcp-btn srcp-btn-primary"
                onClick={() => setShowAllNotiModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {showProfileModal && (
        <div className="srcp-modal-backdrop" onClick={() => setShowProfileModal(false)}>
          <div className="srcp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="srcp-card-header" style={{ marginBottom: 16 }}>
              <h3 className="srcp-card-title">Commuter Profile</h3>
              <button
                type="button"
                className="srcp-icon-btn"
                aria-label="Close"
                onClick={() => setShowProfileModal(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <div className="srcp-avatar" style={{ width: 56, height: 56, fontSize: 18 }}>
                {user.avatarInitials}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#0f172a" }}>
                  {user.name}
                </div>
                <div style={{ fontSize: 13, color: "#64748b" }}>
                  {user.role} · Rating {user.rating} ★
                </div>
              </div>
            </div>
            <div style={{ display: "grid", gap: 10, fontSize: 13.5, color: "#334155" }}>
              <div><strong>Email:</strong> {user.email}</div>
              <div><strong>Phone:</strong> {user.phone}</div>
              <div><strong>Home City:</strong> {user.city}</div>
              <div><strong>Member Since:</strong> {user.memberSince}</div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <button
                type="button"
                className="srcp-btn srcp-btn-primary"
                onClick={() => setShowProfileModal(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
