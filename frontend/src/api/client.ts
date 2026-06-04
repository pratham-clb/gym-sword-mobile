import { storage } from "@/src/utils/storage";

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  original_price?: number;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  rating: number;
  reviews_count: number;
  is_new: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  is_limited: boolean;
  tag?: string;
};

export type User = { id: string; email: string; name: string };

export type CartItem = { product_id: string; quantity: number; size: string; color: string };

async function request<T>(path: string, opts: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string> | undefined),
  };
  if (auth) {
    const token = await storage.secureGet("gs_token", "");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE}/api${path}`, { ...opts, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = data?.detail || `Request failed (${res.status})`;
    throw new Error(typeof msg === "string" ? msg : "Request failed");
  }
  return data as T;
}

export const api = {
  // auth
  register: (email: string, password: string, name: string) =>
    request<{ access_token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    }),
  login: (email: string, password: string) =>
    request<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<User>("/auth/me", {}, true),
  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  // products
  products: (params?: { category?: string; search?: string; sort?: string; tag?: string }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set("category", params.category);
    if (params?.search) q.set("search", params.search);
    if (params?.sort) q.set("sort", params.sort);
    if (params?.tag) q.set("tag", params.tag);
    const qs = q.toString() ? `?${q.toString()}` : "";
    return request<Product[]>(`/products${qs}`);
  },
  product: (id: string) => request<Product>(`/products/${id}`),
  categories: () =>
    request<{ key: string; name: string; image: string }[]>("/categories"),

  // cart
  getCart: () => request<{ items: CartItem[] }>("/cart", {}, true),
  setCart: (items: CartItem[]) =>
    request<{ items: CartItem[] }>("/cart", {
      method: "POST",
      body: JSON.stringify({ items }),
    }, true),

  // wishlist
  getWishlist: () => request<{ product_ids: string[] }>("/wishlist", {}, true),
  setWishlist: (product_ids: string[]) =>
    request<{ product_ids: string[] }>("/wishlist", {
      method: "POST",
      body: JSON.stringify({ product_ids }),
    }, true),

  // orders
  createOrder: (payload: any) =>
    request<any>("/orders", { method: "POST", body: JSON.stringify(payload) }, true),
  orders: () => request<any[]>("/orders", {}, true),
  order: (id: string) => request<any>(`/orders/${id}`, {}, true),

  // notifications
  notifications: () => request<any[]>("/notifications"),
};
