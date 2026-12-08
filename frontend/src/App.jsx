
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

// Lazy loading of Agent Panel
const AgentPanel = lazy(() => import("./pages/AgentPanel"));

function App() {
  return (
    <>
      <NavBar />

      <div style={{ padding: "20px" }}>
        <Routes>
          {/* Login Page */}
          <Route path="/" element={<LoginPage />} />

          {/* Customer Booking Page */}
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />

          {/* Customer Parcel History */}
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />

          {/* Agent Panel */}
          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRole="agent">
                <Suspense fallback={<p>Loading agent tools...</p>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Invalid Routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
