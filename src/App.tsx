import { Navigate, Route, Routes } from "react-router-dom";
import { ScrollManager } from "./app/ScrollManager";
import { ChatWidget } from "./layout/ChatWidget/ChatWidget";
import { FloatingActions } from "./layout/FloatingActions/FloatingActions";
import { Footer } from "./layout/Footer/Footer";
import { Navbar } from "./layout/Navbar/Navbar";
import { AboutPage } from "./pages/AboutPage";
import { BlogPage } from "./pages/BlogPage";
import { CareerPage } from "./pages/CareerPage";
import { CartPage } from "./pages/CartPage";
import { CertificationsPage } from "./pages/CertificationsPage";
import { HomePage } from "./pages/HomePage";
import { LpcbPage } from "./pages/LpcbPage";
import { OrdersPage } from "./pages/OrdersPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProductsPage } from "./pages/ProductsPage";
import { WishlistPage } from "./pages/WishlistPage";

export default function App() {
  return (
    <>
      <ScrollManager />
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
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
      </Routes>
      <Footer />
      <FloatingActions />
      <ChatWidget />
    </>
  );
}
