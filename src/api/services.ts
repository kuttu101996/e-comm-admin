import api from "./client";
import type {
  AdminUser, Product, Category, Order, User,
  PromoCode, DeliveryCharge, Membership, PaginatedData, DashboardStats,
} from "@/types";

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email_id: string, password: string) =>
    api.post<{ user: AdminUser; accessToken: string }>("/admin/auth/login", { email_id, password }),
  logout: () => api.post("/admin/auth/logout"),
  me: () => api.get<AdminUser>("/admin/auth/me"),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => api.get<DashboardStats>("/admin/dashboard"),
};

// ── Products ──────────────────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedData<Product>>("/admin/products", { params }),
  get: (id: string) => api.get<Product>(`/admin/products/${id}`),
  create: (data: Record<string, unknown>) => api.post<Product>("/admin/products", data),
  update: (id: string, data: Record<string, unknown>) => api.patch<Product>(`/admin/products/${id}`, data),
  delete: (id: string) => api.delete(`/admin/products/${id}`),
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoriesApi = {
  list: () => api.get<Category[]>("/admin/categories"),
  get: (id: string) => api.get<Category>(`/admin/categories/${id}`),
  create: (data: Partial<Category>) => api.post<Category>("/admin/categories", data),
  update: (id: string, data: Partial<Category>) => api.patch<Category>(`/admin/categories/${id}`, data),
  delete: (id: string) => api.delete(`/admin/categories/${id}`),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedData<Order>>("/admin/orders", { params }),
  get: (id: string) => api.get<Order>(`/admin/orders/${id}`),
  updateStatus: (id: string, status: string) =>
    api.patch(`/admin/orders/${id}/status`, { status }),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedData<User>>("/admin/users", { params }),
  get: (id: string) => api.get<User>(`/admin/users/${id}`),
  toggleStatus: (id: string) => api.patch(`/admin/users/${id}/toggle-status`),
};

// ── Promo Codes ───────────────────────────────────────────────────────────────
export const promoCodesApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedData<PromoCode>>("/admin/promo-codes", { params }),
  get: (id: string) => api.get<PromoCode>(`/admin/promo-codes/${id}`),
  create: (data: Partial<PromoCode>) => api.post<PromoCode>("/admin/promo-codes", data),
  update: (id: string, data: Partial<PromoCode>) => api.patch<PromoCode>(`/admin/promo-codes/${id}`, data),
  delete: (id: string) => api.delete(`/admin/promo-codes/${id}`),
};

// ── Delivery Charges ──────────────────────────────────────────────────────────
export const deliveryApi = {
  list: () => api.get<DeliveryCharge[]>("/admin/delivery-charges"),
  create: (data: Partial<DeliveryCharge>) => api.post<DeliveryCharge>("/admin/delivery-charges", data),
  update: (id: string, data: Partial<DeliveryCharge>) => api.patch<DeliveryCharge>(`/admin/delivery-charges/${id}`, data),
  delete: (id: string) => api.delete(`/admin/delivery-charges/${id}`),
};

// ── Membership ────────────────────────────────────────────────────────────────
export const membershipApi = {
  get: () => api.get<Membership>("/admin/membership"),
  upsert: (data: Partial<Membership>) => api.put<Membership>("/admin/membership", data),
};

// ── Homepage ──────────────────────────────────────────────────────────────────
export const homepageApi = {
  get: () => api.get("/admin/homepage"),
  upsert: (data: unknown) => api.put("/admin/homepage", data),
};

// ── Footer ────────────────────────────────────────────────────────────────────
export const footerApi = {
  get: () => api.get("/admin/footer"),
  upsert: (data: unknown) => api.put("/admin/footer", data),
};

// ── Locations ─────────────────────────────────────────────────────────────────
export const locationsApi = {
  countries: () => api.get("/admin/locations/countries"),
  createCountry: (data: unknown) => api.post("/admin/locations/countries", data),
  updateCountry: (id: string, data: unknown) => api.patch(`/admin/locations/countries/${id}`, data),
  deleteCountry: (id: string) => api.delete(`/admin/locations/countries/${id}`),
  cities: (countryId: string) => api.get(`/admin/locations/countries/${countryId}/cities`),
  createCity: (data: unknown) => api.post("/admin/locations/cities", data),
  updateCity: (id: string, data: unknown) => api.patch(`/admin/locations/cities/${id}`, data),
  deleteCity: (id: string) => api.delete(`/admin/locations/cities/${id}`),
};

// ── Newsletter ────────────────────────────────────────────────────────────────
export const newsletterApi = {
  list: (params?: Record<string, unknown>) =>
    api.get("/admin/newsletter/subscribers", { params }),
};
