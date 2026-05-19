import { Routes, Route, Navigate } from "react-router";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Auth pages
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";

// Public pages
import { HomePage } from "./pages/HomePage";
import { ProductsPage } from "./pages/ProductsPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";

// Farmer pages
import { FarmerDashboard } from "./pages/farmer/FarmerDashboard";
import { MyProducts } from "./pages/farmer/MyProducts";
import { AddProduct } from "./pages/farmer/AddProduct";
import { EditProduct } from "./pages/farmer/EditProduct";
import { FarmerOrders } from "./pages/farmer/FarmerOrders";

// Trader pages
import { TraderDashboard } from "./pages/trader/TraderDashboard";
import { TraderOrders } from "./pages/trader/TraderOrders";

// Admin pages
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { PendingApprovals } from "./pages/admin/PendingApprovals";
import { UserManagement } from "./pages/admin/UserManagement";
import { Analytics } from "./pages/admin/Analytics";
import { AdminOrders } from "./pages/admin/AdminOrders";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Farmer routes */}
      <Route
        path="/farmer"
        element={
          <ProtectedRoute allowedRoles={["FARMER"]}>
            <FarmerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/products"
        element={
          <ProtectedRoute allowedRoles={["FARMER"]}>
            <MyProducts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/products/new"
        element={
          <ProtectedRoute allowedRoles={["FARMER"]}>
            <AddProduct />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/products/edit/:id"
        element={
          <ProtectedRoute allowedRoles={["FARMER"]}>
            <EditProduct />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/orders"
        element={
          <ProtectedRoute allowedRoles={["FARMER"]}>
            <FarmerOrders />
          </ProtectedRoute>
        }
      />

      {/* Trader routes */}
      <Route
        path="/trader"
        element={
          <ProtectedRoute allowedRoles={["TRADER"]}>
            <TraderDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trader/orders"
        element={
          <ProtectedRoute allowedRoles={["TRADER"]}>
            <TraderOrders />
          </ProtectedRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminOrders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/approvals"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <PendingApprovals />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <UserManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <Analytics />
          </ProtectedRoute>
        }
      />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
