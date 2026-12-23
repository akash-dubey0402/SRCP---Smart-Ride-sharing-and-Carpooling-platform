import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BookmarkIcon,
  CalendarIcon,
  CarIcon,
  ClockIcon,
  FilterIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  StarIcon,
  SwapIcon,
  UsersIcon,
} from "../components/Icons";
import { useRideApp } from "../context/rideAppStore";
import {
  DEFAULT_SEARCH_CRITERIA,
  LOCATION_SUGGESTIONS,
  RideService,
} from "../data/mockRideData";

type SortOption =
  | "recommended"
  | "lowest_price"
  | "highest_rating"
  | "earliest_departure";

const MarketplaceCatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    services,
    savedServiceIds,
    toggleSavedService,
    searchCriteria,
    setSearchCriteria,
    hasSearched,
    setHasSearched,
  } = useRideApp();

  // Applied search query (updated when Search Services button is clicked)
  const [appliedSearch, setAppliedSearch] = useState(searchCriteria);

  // Location autocomplete visibility
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);

  // Validation & Loading states
  const [validationError, setValidationError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Advanced filters
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [filterTimeSlot, setFilterTimeSlot] = useState<
    "all" | "morning" | "afternoon" | "evening"
  >(searchCriteria.timeSlot);
  const [vehicleType, setVehicleType] = useState<string>("all");
  const [minSeats, setMinSeats] = useState<number>(0);
  const [acPreference, setAcPreference] = useState<"all" | "ac" | "non_ac">(
    "all"
  );
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDetour, setMaxDetour] = useState<number>(30);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  const fromSuggestions = useMemo(() => {
    const q = searchCriteria.from.trim().toLowerCase();
    return LOCATION_SUGGESTIONS.filter((city) =>
      q ? city.toLowerCase().includes(q) : true
    );
  }, [searchCriteria.from]);

  const toSuggestions = useMemo(() => {
    const q = searchCriteria.to.trim().toLowerCase();
    return LOCATION_SUGGESTIONS.filter((city) =>
      q ? city.toLowerCase().includes(q) : true
    );
  }, [searchCriteria.to]);

  const handleSwapLocations = () => {
    setValidationError("");
    setSearchCriteria((prev) => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fromClean = searchCriteria.from.trim();
    const toClean = searchCriteria.to.trim();

    if (
      fromClean &&
      toClean &&
      fromClean.toLowerCase() === toClean.toLowerCase()
    ) {
      setValidationError(
        "Pickup and destination locations cannot be the same."
      );
      return;
    }

    if (!searchCriteria.date) {
      setValidationError("Please choose a valid travel date.");
      return;
    }

    if (searchCriteria.passengers < 1 || searchCriteria.passengers > 6) {
      setValidationError("Passengers must be between 1 and 6.");
      return;
    }

    setValidationError("");
    setIsSearching(true);
    setFilterTimeSlot(searchCriteria.timeSlot);

    window.setTimeout(() => {
      setAppliedSearch({ ...searchCriteria });
      setHasSearched(true);
      setIsSearching(false);
    }, 240);
  };

  const handleClearFilters = () => {
    setValidationError("");
    setSearchCriteria(DEFAULT_SEARCH_CRITERIA);
    setAppliedSearch(DEFAULT_SEARCH_CRITERIA);
    setHasSearched(false);
    setMaxPrice(1000);
    setFilterTimeSlot("all");
    setVehicleType("all");
    setMinSeats(0);
    setAcPreference("all");
    setMinRating(0);
    setMaxDetour(30);
    setSortBy("recommended");
  };

  const filteredServices = useMemo(() => {
    const fromQuery = appliedSearch.from.trim().toLowerCase();
    const toQuery = appliedSearch.to.trim().toLowerCase();

    const list = services.filter((srv) => {
      if (fromQuery && !srv.from.toLowerCase().includes(fromQuery)) {
        return false;
      }
      if (toQuery && !srv.to.toLowerCase().includes(toQuery)) {
        return false;
      }
      if (filterTimeSlot !== "all" && srv.timeSlot !== filterTimeSlot) {
        return false;
      }
      if (srv.pricePerSeat > maxPrice) {
        return false;
      }
      if (vehicleType !== "all" && srv.vehicleType !== vehicleType) {
        return false;
      }
      if (minSeats > 0 && srv.availableSeats < minSeats) {
        return false;
      }
      if (acPreference === "ac" && !srv.ac) {
        return false;
      }
      if (acPreference === "non_ac" && srv.ac) {
        return false;
      }
      if (srv.providerRating < minRating) {
        return false;
      }
      if (srv.maxDetourMinutes > maxDetour) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "lowest_price":
        sorted.sort((a, b) => a.pricePerSeat - b.pricePerSeat);
        break;
      case "highest_rating":
        sorted.sort((a, b) => b.providerRating - a.providerRating);
        break;
      case "earliest_departure":
        sorted.sort((a, b) => a.departureMinutes - b.departureMinutes);
        break;
      default:
        // Recommended: available rides first, then highest rating
        sorted.sort((a, b) => {
          const aFull = a.availableSeats === 0 ? 1 : 0;
          const bFull = b.availableSeats === 0 ? 1 : 0;
          if (aFull !== bFull) return aFull - bFull;
          return b.providerRating - a.providerRating;
        });
        break;
    }

    return sorted;
  }, [
    services,
    appliedSearch,
    filterTimeSlot,
    maxPrice,
    vehicleType,
    minSeats,
    acPreference,
    minRating,
    maxDetour,
    sortBy,
  ]);

  const handleViewDetails = (service: RideService) => {
    navigate(`/booking/schedule/${service.id}`, {
      state: {
        service,
        searchCriteria: {
          ...searchCriteria,
          passengers:
            service.availableSeats > 0
              ? Math.min(searchCriteria.passengers, service.availableSeats)
              : 1,
        },
      },
    });
  };

  return (
    <AppLayout breadcrumb="Service Catalog">
      {/* A. Page Header */}
      <div className="srcp-page-header">
        <div>
          <button
            type="button"
            className="srcp-btn srcp-btn-secondary"
            style={{ padding: "7px 14px", fontSize: 13, marginBottom: 12 }}
            onClick={() => navigate("/user/dashboard")}
          >
            <ArrowLeftIcon size={15} />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="srcp-page-title">Find Your Perfect Ride</h1>
          <p className="srcp-page-subtitle">
            Discover available rides that match your route, schedule and budget.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="srcp-badge srcp-badge-info" style={{ padding: "7px 14px" }}>
            {filteredServices.length} ride{filteredServices.length === 1 ? "" : "s"} available
          </span>
        </div>
      </div>

      {/* B. Search Panel */}
      <section className="srcp-search-panel" aria-label="Search rides">
        <form onSubmit={handleSearchSubmit}>
          <div className="srcp-search-grid">
            {/* From Location */}
            <div style={{ position: "relative" }}>
              <label className="srcp-field-label" htmlFor="catalog-from">
                From Location
              </label>
              <div className="srcp-input-box">
                <span className="srcp-input-box-icon">
                  <MapPinIcon size={16} />
                </span>
                <input
                  id="catalog-from"
                  className="srcp-control"
                  type="text"
                  placeholder="e.g., Chandigarh"
                  value={searchCriteria.from}
                  onFocus={() => setShowFromSuggestions(true)}
                  onBlur={() =>
                    window.setTimeout(() => setShowFromSuggestions(false), 150)
                  }
                  onChange={(e) => {
                    setValidationError("");
                    setSearchCriteria((prev) => ({
                      ...prev,
                      from: e.target.value,
                    }));
                  }}
                />
              </div>

              {showFromSuggestions && fromSuggestions.length > 0 && (
                <div className="srcp-suggestions">
                  {fromSuggestions.map((city) => (
                    <button
                      key={city}
                      type="button"
                      className="srcp-suggestion-item"
                      onMouseDown={() => {
                        setSearchCriteria((prev) => ({ ...prev, from: city }));
                        setShowFromSuggestions(false);
                      }}
                    >
                      <MapPinIcon size={14} />
                      <span>{city}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Swap Locations */}
            <div>
              <button
                type="button"
                className="srcp-swap-btn"
                title="Swap locations"
                aria-label="Swap pickup and destination"
                onClick={handleSwapLocations}
              >
                <SwapIcon size={17} />
              </button>
            </div>

            {/* To Location */}
            <div style={{ position: "relative" }}>
              <label className="srcp-field-label" htmlFor="catalog-to">
                To Location
              </label>
              <div className="srcp-input-box">
                <span className="srcp-input-box-icon">
                  <MapPinIcon size={16} />
                </span>
                <input
                  id="catalog-to"
                  className="srcp-control"
                  type="text"
                  placeholder="e.g., Delhi"
                  value={searchCriteria.to}
                  onFocus={() => setShowToSuggestions(true)}
                  onBlur={() =>
                    window.setTimeout(() => setShowToSuggestions(false), 150)
                  }
                  onChange={(e) => {
                    setValidationError("");
                    setSearchCriteria((prev) => ({
                      ...prev,
                      to: e.target.value,
                    }));
                  }}
                />
              </div>

              {showToSuggestions && toSuggestions.length > 0 && (
                <div className="srcp-suggestions">
                  {toSuggestions.map((city) => (
                    <button
                      key={city}
                      type="button"
                      className="srcp-suggestion-item"
                      onMouseDown={() => {
                        setSearchCriteria((prev) => ({ ...prev, to: city }));
                        setShowToSuggestions(false);
                      }}
                    >
                      <MapPinIcon size={14} />
                      <span>{city}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Travel Date */}
            <div>
              <label className="srcp-field-label" htmlFor="catalog-date">
                Travel Date
              </label>
              <div className="srcp-input-box">
                <span className="srcp-input-box-icon">
                  <CalendarIcon size={16} />
                </span>
                <input
                  id="catalog-date"
                  className="srcp-control"
                  type="date"
                  value={searchCriteria.date}
                  onChange={(e) => {
                    setValidationError("");
                    setSearchCriteria((prev) => ({
                      ...prev,
                      date: e.target.value,
                    }));
                  }}
                />
              </div>
            </div>

            {/* Preferred Time Slot */}
            <div>
              <label className="srcp-field-label" htmlFor="catalog-time">
                Preferred Time
              </label>
              <div className="srcp-input-box">
                <span className="srcp-input-box-icon">
                  <ClockIcon size={16} />
                </span>
                <select
                  id="catalog-time"
                  className="srcp-control"
                  value={searchCriteria.timeSlot}
                  onChange={(e) =>
                    setSearchCriteria((prev) => ({
                      ...prev,
                      timeSlot: e.target.value as
                        | "all"
                        | "morning"
                        | "afternoon"
                        | "evening",
                    }))
                  }
                >
                  <option value="all">Any Time Slot</option>
                  <option value="morning">Morning (06:00–12:00)</option>
                  <option value="afternoon">Afternoon (12:00–17:00)</option>
                  <option value="evening">Evening (17:00–22:00)</option>
                </select>
              </div>
            </div>

            {/* Passengers */}
            <div>
              <label className="srcp-field-label" htmlFor="catalog-passengers">
                Passengers
              </label>
              <div className="srcp-input-box">
                <span className="srcp-input-box-icon">
                  <UsersIcon size={16} />
                </span>
                <select
                  id="catalog-passengers"
                  className="srcp-control"
                  value={searchCriteria.passengers}
                  onChange={(e) =>
                    setSearchCriteria((prev) => ({
                      ...prev,
                      passengers: Number(e.target.value),
                    }))
                  }
                >
                  {[1, 2, 3, 4].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "Passenger" : "Passengers"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button */}
            <div>
              <button
                type="submit"
                className="srcp-btn srcp-btn-primary"
                style={{ height: 44, width: "100%", whiteSpace: "nowrap" }}
              >
                <SearchIcon size={16} />
                <span>Search Services</span>
              </button>
            </div>
          </div>

          {/* Quick Route Presets */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
              marginTop: 14,
              paddingTop: 12,
              borderTop: "1px solid #f1f5f9",
              fontSize: 12.5,
              color: "#64748b",
            }}
          >
            <span>Popular routes:</span>
            {[
              { from: "Chandigarh", to: "Delhi" },
              { from: "Rajpura", to: "Chandigarh" },
              { from: "Mohali", to: "Amritsar" },
              { from: "Delhi", to: "Chandigarh" },
            ].map((route) => (
              <button
                key={`${route.from}-${route.to}`}
                type="button"
                className="srcp-chip"
                onClick={() => {
                  const next = {
                    ...searchCriteria,
                    from: route.from,
                    to: route.to,
                  };
                  setSearchCriteria(next);
                  setAppliedSearch(next);
                  setHasSearched(true);
                  setValidationError("");
                }}
              >
                {route.from} → {route.to}
              </button>
            ))}
          </div>

          {validationError && (
            <div
              className="srcp-badge srcp-badge-danger"
              role="alert"
              style={{
                marginTop: 12,
                padding: "9px 14px",
                borderRadius: 10,
                display: "flex",
                width: "fit-content",
              }}
            >
              <AlertCircleIcon size={15} />
              <span>{validationError}</span>
            </div>
          )}
        </form>
      </section>

      {/* C. Advanced Filters & D. Available Services Listing */}
      <div className="srcp-catalog-layout">
        {/* Filters Sidebar */}
        <aside className="srcp-card" aria-label="Advanced filters">
          <div className="srcp-card-header" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FilterIcon size={17} />
              <h2 className="srcp-card-title" style={{ fontSize: 15.5 }}>
                Advanced Filters
              </h2>
            </div>
            <button
              type="button"
              className="srcp-link-btn"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          </div>

          {/* Sort By */}
          <div className="srcp-filter-group">
            <label className="srcp-filter-title" htmlFor="sort-select">
              Sort By
            </label>
            <select
              id="sort-select"
              className="srcp-control srcp-control-plain"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="recommended">Recommended</option>
              <option value="lowest_price">Lowest Price</option>
              <option value="highest_rating">Highest Rating</option>
              <option value="earliest_departure">Earliest Departure</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="srcp-filter-group">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span className="srcp-filter-title" style={{ margin: 0 }}>
                Max Price
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#2563eb" }}>
                ₹{maxPrice}
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={1000}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#2563eb" }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11.5,
                color: "#94a3b8",
              }}
            >
              <span>₹200</span>
              <span>₹1,000</span>
            </div>
          </div>

          {/* Departure Time */}
          <div className="srcp-filter-group">
            <div className="srcp-filter-title">Departure Time</div>
            <div className="srcp-chip-group">
              {[
                { key: "all", label: "All" },
                { key: "morning", label: "Morning" },
                { key: "afternoon", label: "Afternoon" },
                { key: "evening", label: "Evening" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`srcp-chip ${filterTimeSlot === opt.key ? "active" : ""}`}
                  onClick={() =>
                    setFilterTimeSlot(
                      opt.key as "all" | "morning" | "afternoon" | "evening"
                    )
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle Type */}
          <div className="srcp-filter-group">
            <label className="srcp-filter-title" htmlFor="vehicle-type-select">
              Vehicle Type
            </label>
            <select
              id="vehicle-type-select"
              className="srcp-control srcp-control-plain"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
            >
              <option value="all">All Vehicles</option>
              <option value="SUV">SUV</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Compact SUV">Compact SUV</option>
              <option value="MPV">MPV</option>
            </select>
          </div>

          {/* Available Seats */}
          <div className="srcp-filter-group">
            <div className="srcp-filter-title">Available Seats</div>
            <div className="srcp-chip-group">
              {[
                { val: 0, label: "All" },
                { val: 1, label: "1+ Seat" },
                { val: 2, label: "2+ Seats" },
                { val: 3, label: "3+ Seats" },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={`srcp-chip ${minSeats === opt.val ? "active" : ""}`}
                  onClick={() => setMinSeats(opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* AC / Non-AC */}
          <div className="srcp-filter-group">
            <div className="srcp-filter-title">Comfort (AC / Non-AC)</div>
            <div className="srcp-chip-group">
              {[
                { key: "all", label: "All" },
                { key: "ac", label: "AC Only" },
                { key: "non_ac", label: "Non-AC" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`srcp-chip ${acPreference === opt.key ? "active" : ""}`}
                  onClick={() =>
                    setAcPreference(opt.key as "all" | "ac" | "non_ac")
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Provider Rating */}
          <div className="srcp-filter-group">
            <div className="srcp-filter-title">Service Provider Rating</div>
            <div className="srcp-chip-group">
              {[
                { val: 0, label: "Any" },
                { val: 4.5, label: "4.5+ ★" },
                { val: 4.8, label: "4.8+ ★" },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={`srcp-chip ${minRating === opt.val ? "active" : ""}`}
                  onClick={() => setMinRating(opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Maximum Detour */}
          <div className="srcp-filter-group">
            <label className="srcp-filter-title" htmlFor="detour-select">
              Maximum Detour
            </label>
            <select
              id="detour-select"
              className="srcp-control srcp-control-plain"
              value={maxDetour}
              onChange={(e) => setMaxDetour(Number(e.target.value))}
            >
              <option value={30}>Any Detour</option>
              <option value={0}>0 mins (Direct)</option>
              <option value={5}>Up to 5 mins</option>
              <option value={10}>Up to 10 mins</option>
              <option value={15}>Up to 15 mins</option>
            </select>
          </div>
        </aside>

        {/* Results Column */}
        <section aria-label="Available rides listing">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div style={{ fontSize: 14, color: "#475569", fontWeight: 500 }}>
              {hasSearched && (appliedSearch.from || appliedSearch.to) ? (
                <>
                  Showing <strong>{filteredServices.length}</strong> ride
                  {filteredServices.length === 1 ? "" : "s"} for{" "}
                  <strong>{appliedSearch.from || "Any Pickup"}</strong> →{" "}
                  <strong>{appliedSearch.to || "Any Destination"}</strong>
                </>
              ) : (
                <>
                  Showing <strong>{filteredServices.length}</strong> sample
                  rides ready to book
                </>
              )}
            </div>
          </div>

          {/* Loading Skeleton */}
          {isSearching ? (
            <div className="srcp-service-list">
              {[1, 2, 3].map((item) => (
                <div key={item} className="srcp-service-card">
                  <div
                    className="srcp-skeleton"
                    style={{ height: 24, width: "45%", marginBottom: 14 }}
                  />
                  <div
                    className="srcp-skeleton"
                    style={{ height: 16, width: "80%", marginBottom: 10 }}
                  />
                  <div
                    className="srcp-skeleton"
                    style={{ height: 38, width: "30%" }}
                  />
                </div>
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            /* Empty State */
            <div className="srcp-card" style={{ textAlign: "center", padding: "48px 24px" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "#eff6ff",
                  color: "#2563eb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 14px",
                }}
              >
                <SearchIcon size={24} />
              </div>
              <h3 style={{ margin: "0 0 8px 0", fontSize: 20, color: "#0f172a" }}>
                No rides found
              </h3>
              <p
                style={{
                  margin: "0 auto 20px",
                  maxWidth: 420,
                  fontSize: 14,
                  color: "#64748b",
                }}
              >
                No carpooling services matched your selected route or filter
                criteria. Try adjusting your filters or clearing your search.
              </p>
              <button
                type="button"
                className="srcp-btn srcp-btn-primary"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            /* Services Listing Cards */
            <div className="srcp-service-list">
              {filteredServices.map((srv) => {
                const isFull = srv.availableSeats === 0;
                const isSaved = savedServiceIds.includes(srv.id);
                const estimatedTotal =
                  srv.pricePerSeat * Math.max(1, searchCriteria.passengers);

                return (
                  <article
                    key={srv.id}
                    className={`srcp-service-card ${isFull ? "full" : ""}`}
                  >
                    <div className="srcp-service-grid">
                      {/* Journey & Vehicle Column */}
                      <div>
                        <div className="srcp-timeline-inline">
                          <div className="srcp-time-block">
                            <strong>{srv.departureTime}</strong>
                            <span>{srv.from}</span>
                          </div>

                          <div className="srcp-route-connector">
                            <span
                              style={{
                                fontSize: 11.5,
                                color: "#64748b",
                                fontWeight: 600,
                              }}
                            >
                              {srv.duration} · {srv.distance}
                            </span>
                            <div className="srcp-route-bar" />
                            <span style={{ fontSize: 11, color: "#94a3b8" }}>
                              Max detour {srv.maxDetourMinutes}m
                            </span>
                          </div>

                          <div className="srcp-time-block" style={{ textAlign: "right" }}>
                            <strong>{srv.arrivalTime}</strong>
                            <span>{srv.to}</span>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 10,
                            alignItems: "center",
                            fontSize: 12.5,
                            color: "#475569",
                          }}
                        >
                          <span className="srcp-badge srcp-badge-neutral">
                            <CalendarIcon size={12} />
                            {searchCriteria.date || srv.date}
                          </span>
                          <span className="srcp-badge srcp-badge-neutral">
                            <CarIcon size={12} />
                            {srv.vehicleName} ({srv.vehicleType}) · {srv.vehicleNumberMasked}
                          </span>
                          <span
                            className={`srcp-badge ${
                              srv.ac ? "srcp-badge-info" : "srcp-badge-neutral"
                            }`}
                          >
                            <SnowflakeIcon size={12} />
                            {srv.ac ? "AC" : "Non-AC"}
                          </span>
                        </div>
                      </div>

                      {/* Provider & Availability Column */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 10,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div
                            className="srcp-avatar"
                            style={{ background: srv.providerAvatarColor }}
                          >
                            {srv.providerInitials}
                          </div>
                          <div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                fontWeight: 700,
                                fontSize: 14,
                                color: "#0f172a",
                              }}
                            >
                              <span>{srv.providerName}</span>
                              <span style={{ color: "#2563eb", display: "inline-flex" }}>
                                <ShieldCheckIcon size={14} />
                              </span>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 5,
                                fontSize: 12.5,
                                color: "#64748b",
                              }}
                            >
                              <span style={{ color: "#f59e0b", display: "inline-flex" }}>
                                <StarIcon size={13} />
                              </span>
                              <strong style={{ color: "#0f172a" }}>
                                {srv.providerRating.toFixed(1)}
                              </strong>
                              <span>({srv.providerReviews} reviews)</span>
                            </div>
                          </div>
                        </div>

                        <div style={{ fontSize: 12.5, color: "#475569" }}>
                          <div>
                            <strong>Total Seats:</strong> {srv.totalSeats} ·{" "}
                            <strong>Booked:</strong> {srv.bookedSeats} ·{" "}
                            <strong
                              style={{
                                color: isFull ? "#dc2626" : "#15803d",
                              }}
                            >
                              Remaining: {srv.availableSeats}
                            </strong>
                          </div>
                        </div>
                      </div>

                      {/* Pricing & Action Column */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          justifyContent: "space-between",
                          gap: 12,
                          minWidth: 165,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {isFull ? (
                            <span className="srcp-badge srcp-badge-danger">
                              Fully Booked
                            </span>
                          ) : (
                            <span className="srcp-badge srcp-badge-success">
                              {srv.availableSeats} Seat
                              {srv.availableSeats === 1 ? "" : "s"} Left
                            </span>
                          )}
                          <button
                            type="button"
                            className="srcp-icon-btn"
                            style={{
                              width: 34,
                              height: 34,
                              color: isSaved ? "#2563eb" : "#64748b",
                            }}
                            title={
                              isSaved
                                ? "Remove from saved"
                                : "Save / Favourite"
                            }
                            aria-label="Toggle favourite ride"
                            onClick={() => toggleSavedService(srv.id)}
                          >
                            <BookmarkIcon size={16} filled={isSaved} />
                          </button>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <div
                            style={{
                              fontSize: 22,
                              fontWeight: 800,
                              color: "#0f172a",
                              lineHeight: 1.1,
                            }}
                          >
                            ₹{srv.pricePerSeat}
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 500,
                                color: "#64748b",
                              }}
                            >
                              {" "}
                              / seat
                            </span>
                          </div>
                          {searchCriteria.passengers > 1 && (
                            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                              Total ({searchCriteria.passengers} seats): ₹
                              {estimatedTotal}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          className={`srcp-btn ${
                            isFull ? "srcp-btn-secondary" : "srcp-btn-primary"
                          }`}
                          disabled={isFull}
                          style={{ width: "100%" }}
                          onClick={() => handleViewDetails(srv)}
                        >
                          {isFull ? "Fully Booked" : "View Details"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default MarketplaceCatalogPage;
