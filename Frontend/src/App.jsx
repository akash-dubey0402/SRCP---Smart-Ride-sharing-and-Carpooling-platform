import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RideAppProvider } from "./context/RideAppContext";
import BookingCheckoutPage from "./pages/BookingCheckoutPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import MarketplaceCatalogPage from "./pages/MarketplaceCatalogPage";

function App() {
  return (
    <RideAppProvider>
      <BrowserRouter>
        <Routes>
          {/* Existing Auth / Login / Register / Forgot & Reset Password */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<LoginPage />} />
          <Route path="/reset-password" element={<LoginPage />} />

          {/* Post-login redirect target from LoginPage.tsx */}
          <Route
            path="/dashboard"
            element={<Navigate to="/user/dashboard" replace />}
          />

          {/* Page 2: User Dashboard */}
          <Route path="/user/dashboard" element={<DashboardPage />} />

          {/* Page 3: Service Catalog / Find Available Services */}
          <Route path="/services/catalog" element={<MarketplaceCatalogPage />} />

          {/* Page 4: Booking and Scheduling */}
          <Route
            path="/booking/schedule/:serviceId"
            element={<BookingCheckoutPage />}
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </RideAppProvider>
  );
}

export default App;
