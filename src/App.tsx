import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Toaster } from "@/components/ui/toaster";
import { Skeleton } from "@/components/ui/skeleton";

const LoginPage = lazy(() => import("@/pages/LoginPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const ProductsPage = lazy(() => import("@/pages/products/ProductsPage"));
const ProductFormPage = lazy(() => import("@/pages/products/ProductFormPage"));
const CategoriesPage = lazy(() => import("@/pages/categories/CategoriesPage"));
const OrdersPage = lazy(() => import("@/pages/orders/OrdersPage"));
const OrderDetailPage = lazy(() => import("@/pages/orders/OrderDetailPage"));
const UsersPage = lazy(() => import("@/pages/users/UsersPage"));
const PromoCodesPage = lazy(() => import("@/pages/promo-codes/PromoCodesPage"));
const DeliveryPage = lazy(() => import("@/pages/delivery/DeliveryPage"));
const MembershipPage = lazy(() => import("@/pages/membership/MembershipPage"));
const HomepagePage = lazy(() => import("@/pages/homepage/HomepagePage"));
const NewsletterPage = lazy(() => import("@/pages/newsletter/NewsletterPage"));

function PageLoader() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={
          <Suspense fallback={<div className="flex h-screen items-center justify-center"><Skeleton className="h-80 w-80" /></div>}>
            <LoginPage />
          </Suspense>
        } />
        <Route element={<Layout />}>
          <Route index element={<Suspense fallback={<PageLoader />}><DashboardPage /></Suspense>} />
          <Route path="products" element={<Suspense fallback={<PageLoader />}><ProductsPage /></Suspense>} />
          <Route path="products/new" element={<Suspense fallback={<PageLoader />}><ProductFormPage /></Suspense>} />
          <Route path="products/:id/edit" element={<Suspense fallback={<PageLoader />}><ProductFormPage /></Suspense>} />
          <Route path="categories" element={<Suspense fallback={<PageLoader />}><CategoriesPage /></Suspense>} />
          <Route path="orders" element={<Suspense fallback={<PageLoader />}><OrdersPage /></Suspense>} />
          <Route path="orders/:id" element={<Suspense fallback={<PageLoader />}><OrderDetailPage /></Suspense>} />
          <Route path="users" element={<Suspense fallback={<PageLoader />}><UsersPage /></Suspense>} />
          <Route path="promo-codes" element={<Suspense fallback={<PageLoader />}><PromoCodesPage /></Suspense>} />
          <Route path="delivery" element={<Suspense fallback={<PageLoader />}><DeliveryPage /></Suspense>} />
          <Route path="membership" element={<Suspense fallback={<PageLoader />}><MembershipPage /></Suspense>} />
          <Route path="homepage" element={<Suspense fallback={<PageLoader />}><HomepagePage /></Suspense>} />
          <Route path="newsletter" element={<Suspense fallback={<PageLoader />}><NewsletterPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  );
}
