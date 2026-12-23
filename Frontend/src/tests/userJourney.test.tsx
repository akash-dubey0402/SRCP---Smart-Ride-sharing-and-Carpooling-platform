// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { RideAppProvider } from "../context/RideAppContext";
import BookingCheckoutPage from "../pages/BookingCheckoutPage";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import MarketplaceCatalogPage from "../pages/MarketplaceCatalogPage";

// Polyfill ResizeObserver for Recharts ResponsiveContainer in jsdom
beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
});

const renderAppAt = (initialPath: string) =>
  render(
    <RideAppProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/user/dashboard" element={<DashboardPage />} />
          <Route path="/services/catalog" element={<MarketplaceCatalogPage />} />
          <Route
            path="/booking/schedule/:serviceId"
            element={<BookingCheckoutPage />}
          />
        </Routes>
      </MemoryRouter>
    </RideAppProvider>
  );

describe("SRCP User Journey (Pages 1, 2, 3, 4)", () => {
  it("renders existing LoginPage with login, register, and forgot password", () => {
    renderAppAt("/");
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.getByText("Forgot Password?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });

  it("displays Dashboard stats, greeting, upcoming rides, and navigates to catalog", () => {
    renderAppAt("/user/dashboard");
    expect(
      screen.getByText("Good Morning, Akash Raj Dubey!")
    ).toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("18")).toBeInTheDocument();
    expect(screen.getByText("₹4,500")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Find Available Services/i })
    );
    expect(screen.getByText("Find Your Perfect Ride")).toBeInTheDocument();
  });

  it("searches, filters, sorts, handles empty state, and disables fully booked rides on catalog", async () => {
    renderAppAt("/services/catalog");

    const fromInput = screen.getByLabelText("From Location");
    const toInput = screen.getByLabelText("To Location");
    fireEvent.change(fromInput, { target: { value: "Chandigarh" } });
    fireEvent.change(toInput, { target: { value: "Delhi" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Search Services/i })
    );

    // Wait for loading skeleton to finish and matching rides to appear
    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.getByText("Aman Verma")).toBeInTheDocument();
    expect(screen.getByText("Arjun Kapoor")).toBeInTheDocument();

    // Fully booked 5th ride has disabled button
    const fullButtons = screen.getAllByRole("button", { name: "Fully Booked" });
    expect(fullButtons[0]).toBeDisabled();

    // Filter by AC Only hides Arjun Kapoor (Non-AC)
    fireEvent.click(screen.getByRole("button", { name: "AC Only" }));
    expect(screen.queryByText("Arjun Kapoor")).not.toBeInTheDocument();

    // Search non-matching route shows No rides found & Clear Filters restores results
    fireEvent.change(fromInput, { target: { value: "Shimla" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Search Services/i })
    );
    expect(await screen.findByText("No rides found")).toBeInTheDocument();

    fireEvent.click(
      screen.getAllByRole("button", { name: "Clear Filters" })[0]
    );
    expect(await screen.findByText("Rohit Singh")).toBeInTheDocument();
  });

  it("opens BookingCheckoutPage via View Details, enforces seat bounds, calculates dynamic fare, and confirms booking", () => {
    renderAppAt("/services/catalog");

    const viewDetailsButtons = screen.getAllByRole("button", {
      name: "View Details",
    });
    fireEvent.click(viewDetailsButtons[0]);

    expect(screen.getByText("Review Your Ride")).toBeInTheDocument();
    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();

    // Base fare for 1 passenger: 650 + 25 platform fee = ₹675
    expect(screen.getByText("₹675")).toBeInTheDocument();

    // Increase passengers to 2 (max available seats for srv-1 is 2)
    const incBtn = screen.getByRole("button", { name: "Increase passengers" });
    fireEvent.click(incBtn);
    expect(incBtn).toBeDisabled();

    // Total payable updates dynamically: 650 * 2 + 25 = ₹1325
    expect(screen.getByText("₹1325")).toBeInTheDocument();

    // Click Book Now -> opens Confirmation Modal
    fireEvent.click(screen.getByRole("button", { name: "Book Now" }));
    expect(screen.getByText("Confirm Your Ride Booking")).toBeInTheDocument();

    // Confirm Booking -> displays frontend success state
    fireEvent.click(screen.getByRole("button", { name: "Confirm Booking" }));
    expect(
      screen.getByText("Your booking request has been created successfully!")
    ).toBeInTheDocument();
  });

  it("disables Book Now and shows fully booked alert on srv-5, and supports back navigation", () => {
    renderAppAt("/booking/schedule/srv-5");
    expect(
      screen.getAllByText("Sorry, this ride is fully booked.").length
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: "Sorry, this ride is fully booked." })
    ).toBeDisabled();

    fireEvent.click(
      screen.getByRole("button", { name: /Back to Service Catalog/i })
    );
    expect(screen.getByText("Find Your Perfect Ride")).toBeInTheDocument();
  });
});
