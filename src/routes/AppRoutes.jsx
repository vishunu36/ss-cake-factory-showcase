import { Routes, Route, Navigate } from "react-router-dom";

import Home from "../pages/Home/Home";

import Layout from "../components/layout/Layout";

import Product from "../pages/Product/Product";
import ProductDetails from "../pages/ProductDetails/ProductDetails";

import Cart from "../pages/Cart/Cart";

import Login from "../pages/Login/Login";

import Dashboard from "../pages/Dashboard/Dashboard";
import ProductEdit from "../pages/ProductEdit";
import RequireAdmin from "../components/auth/RequireAdmin";

import Celebrations from "../pages/celebrations/Celebrations";
import CelebrationUpload from "../pages/celebrations/CelebrationUpload";
import AdminOrders from "../pages/AdminOrders";
import AdminContent from "../pages/AdminContent";
import SiteContentPage from "../pages/SiteContentPage";

export default function AppRoutes() {
  return (
    <Routes>

      {/* GLOBAL LAYOUT */}
      <Route element={<Layout />}>

        {/* Home */}

        <Route path="/" element={<Home />} />

        {/* Public pages */}
        <Route
          path="/products"
          element={<Product />}
        />

        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />
        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/celebrations"
          element={<Celebrations />}
        />
        <Route path="/content/:slug" element={<SiteContentPage />} />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route path="/cakes" element={<Navigate to="/products" replace />} />
        <Route path="/categories" element={<Navigate to="/products" replace />} />
        <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
        <Route
          path="/dashboard/products"
          element={<Navigate to="/admin/products" replace />}
        />
        <Route
          path="/dashboard/celebrations"
          element={<Navigate to="/admin/celebrations" replace />}
        />
        <Route
          path="/celebrations/upload"
          element={<Navigate to="/admin/celebrations" replace />}
        />

        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/products" element={<ProductEdit />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/content" element={<AdminContent />} />
          <Route
            path="/admin/celebrations"
            element={<CelebrationUpload />}
          />
        </Route>

      </Route>

    </Routes>
  );
}