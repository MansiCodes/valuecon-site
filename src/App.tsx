import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ScrollManager } from "./app/ScrollManager";
import { VisitTracker } from "./app/VisitTracker";
import { ChatWidget } from "./layout/ChatWidget/ChatWidget";
import { FloatingActions } from "./layout/FloatingActions/FloatingActions";
import { Footer } from "./layout/Footer/Footer";
import { Navbar } from "./layout/Navbar/Navbar";
import { AboutPage } from "./pages/AboutPage";
import { AddressesPage } from "./pages/AddressesPage";
import { BlogPage } from "./pages/BlogPage";
import { CareerPage } from "./pages/CareerPage";
import { CartPage } from "./pages/CartPage";
import { CertificationsPage } from "./pages/CertificationsPage";
import { HomePage } from "./pages/HomePage";
import { LpcbPage } from "./pages/LpcbPage";
import { OrdersPage } from "./pages/OrdersPage";
import { PoliciesPage, PolicyPage } from "./pages/PoliciesPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProductsPage } from "./pages/ProductsPage";
import { SupportPage } from "./pages/SupportPage";
import { WishlistPage } from "./pages/WishlistPage";
import { useCatalogueVersion } from "./shop/catalogueStore";

const AdminApp = lazy(() => import("./admin/AdminApp"));

export default function App() {
  useCatalogueVersion();
  const { pathname } = useLocation();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <ScrollManager />
      <VisitTracker />
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/certifications" element={<CertificationsPage />} />
        <Route path="/contact" element={<Navigate to="/#contact" replace />} />
        <Route path="/gallery" element={<Navigate to="/#exhibitions" replace />} />
        <Route path="/lpcb" element={<LpcbPage />} />
        <Route path="/career" element={<CareerPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/addresses" element={<AddressesPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/policies" element={<PoliciesPage />} />
        <Route path="/policies/:slug" element={<PolicyPage />} />
      </Routes>
      <Footer />
      <FloatingActions />
      <ChatWidget />
    </>
  );
}
