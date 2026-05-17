export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: { code: string; message: string; details?: Record<string, unknown> };
  timestamp: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AdminUser {
  _id: string;
  full_name: string;
  email_id: string;
  role: "admin";
}

// ─── Product ──────────────────────────────────────────────────────────────────
export interface Product {
  _id: string;
  product_name: string;
  slug: string;
  short_description?: string;
  product_description?: string;
  category_id: string | Category;
  product_images: {
    primary?: string;
    thumbnail?: string;
    hover?: string;
    gallery?: string[];
    mobile?: string;
    desktop?: string;
  };
  price: {
    buying_price?: number;
    current_price?: number;
    selling_price: number;
    discounted_price?: number;
    discount_percentage?: number;
    currency?: string;
  };
  attributes?: {
    colors?: { name: string; hex: string; is_available: boolean }[];
    sizes?: { code: string; name: string; is_available: boolean }[];
  };
  stock_quantity?: number;
  is_active: boolean;
  is_featured?: boolean;
  is_on_sale?: boolean;
  createdAt: string;
}

// ─── Category ─────────────────────────────────────────────────────────────────
export interface Category {
  _id: string;
  name: { en: string; ar?: string };
  slug?: string;
  parent_id?: string | null;
  image_url?: string | null;
  is_active?: boolean;
}

// ─── Order ────────────────────────────────────────────────────────────────────
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface OrderItem {
  product_id: string | { product_name?: string; product_images?: { thumbnail?: string } };
  quantity: number;
  price: number;
  selected_color?: string;
  selected_size?: string;
}

export interface Order {
  _id: string;
  order_number: string;
  user_id: { _id: string; full_name?: string; email_id?: string } | null;
  is_guest?: boolean;
  status: OrderStatus;
  items: OrderItem[];
  shipping_address?: {
    full_name: string;
    phone: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    country: string;
    postal_code?: string;
  };
  subtotal?: number;
  delivery_charge?: number;
  discount_amount?: number;
  total_amount: number;
  currency?: string;
  promo_code?: string;
  createdAt: string;
}

// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  full_name: string;
  email_id: string;
  phone_number?: string;
  user_avatar?: string | null;
  isActive: boolean;
  role: "customer" | "admin";
  membership?: { is_active: boolean; expires_at?: string } | null;
  createdAt: string;
}

// ─── Promo Code ───────────────────────────────────────────────────────────────
export type PromoType = "percentage" | "fixed" | "free_shipping" | "first_order";

export interface PromoCode {
  _id: string;
  code: string;
  type: PromoType;
  value?: number;
  min_order_amount?: number;
  max_discount_amount?: number;
  usage_limit?: number;
  per_user_limit?: number;
  usage_count?: number;
  expires_at?: string | null;
  is_active: boolean;
  createdAt: string;
}

// ─── Delivery Charge ──────────────────────────────────────────────────────────
export interface DeliveryCharge {
  _id: string;
  country: string;
  country_code?: string;
  flat_rate?: number;
  free_shipping_above?: number;
  is_active: boolean;
}

// ─── Membership ───────────────────────────────────────────────────────────────
export interface Membership {
  _id?: string;
  name?: string;
  price?: number;
  discount_percentage?: number;
  free_shipping?: boolean;
  free_shipping_threshold?: number;
  early_access?: boolean;
  priority_support?: boolean;
  is_active?: boolean;
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface PaginatedData<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardStats {
  total_revenue: number;
  total_orders: number;
  total_users: number;
  pending_orders: number;
  low_stock_products: number;
  recent_orders: { _id: string; order_number: string; status: OrderStatus; total_amount: number; createdAt: string }[];
  revenue_chart: { date: string; revenue: number }[];
}
