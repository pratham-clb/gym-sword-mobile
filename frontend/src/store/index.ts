import { create } from "zustand";
import { api, CartItem, Product, User } from "@/src/api/client";
import { storage } from "@/src/utils/storage";

type AuthState = {
  user: User | null;
  loading: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: true,
  hydrate: async () => {
    try {
      const token = await storage.secureGet("gs_token", "");
      if (!token) {
        set({ user: null, loading: false });
        return;
      }
      const me = await api.me();
      set({ user: me, loading: false });
    } catch {
      await storage.secureRemove("gs_token");
      set({ user: null, loading: false });
    }
  },
  login: async (email, password) => {
    const res = await api.login(email, password);
    await storage.secureSet("gs_token", res.access_token);
    set({ user: res.user });
  },
  register: async (name, email, password) => {
    const res = await api.register(email, password, name);
    await storage.secureSet("gs_token", res.access_token);
    set({ user: res.user });
  },
  logout: async () => {
    await storage.secureRemove("gs_token");
    set({ user: null });
  },
}));

type CartState = {
  items: CartItem[];
  loading: boolean;
  load: () => Promise<void>;
  add: (item: CartItem) => Promise<void>;
  remove: (product_id: string, size: string, color: string) => Promise<void>;
  setQty: (product_id: string, size: string, color: string, qty: number) => Promise<void>;
  clearLocal: () => void;
};

export const useCart = create<CartState>((set, get) => ({
  items: [],
  loading: false,
  load: async () => {
    set({ loading: true });
    try {
      const c = await api.getCart();
      set({ items: c.items || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },
  add: async (item) => {
    const items = [...get().items];
    const i = items.findIndex(
      (x) => x.product_id === item.product_id && x.size === item.size && x.color === item.color
    );
    if (i >= 0) items[i].quantity += item.quantity;
    else items.push(item);
    set({ items });
    await api.setCart(items).catch(() => {});
  },
  remove: async (pid, size, color) => {
    const items = get().items.filter(
      (x) => !(x.product_id === pid && x.size === size && x.color === color)
    );
    set({ items });
    await api.setCart(items).catch(() => {});
  },
  setQty: async (pid, size, color, qty) => {
    const items = get().items.map((x) =>
      x.product_id === pid && x.size === size && x.color === color ? { ...x, quantity: qty } : x
    );
    set({ items });
    await api.setCart(items).catch(() => {});
  },
  clearLocal: () => set({ items: [] }),
}));

type WishlistState = {
  ids: string[];
  load: () => Promise<void>;
  toggle: (id: string) => Promise<void>;
  has: (id: string) => boolean;
};

export const useWishlist = create<WishlistState>((set, get) => ({
  ids: [],
  load: async () => {
    try {
      const w = await api.getWishlist();
      set({ ids: w.product_ids || [] });
    } catch {}
  },
  toggle: async (id) => {
    const ids = get().ids.includes(id) ? get().ids.filter((x) => x !== id) : [...get().ids, id];
    set({ ids });
    await api.setWishlist(ids).catch(() => {});
  },
  has: (id) => get().ids.includes(id),
}));

type ProductCacheState = {
  byId: Record<string, Product>;
  set: (p: Product) => void;
  setMany: (ps: Product[]) => void;
};

export const useProductCache = create<ProductCacheState>((set) => ({
  byId: {},
  set: (p) => set((s) => ({ byId: { ...s.byId, [p.id]: p } })),
  setMany: (ps) =>
    set((s) => {
      const next = { ...s.byId };
      ps.forEach((p) => (next[p.id] = p));
      return { byId: next };
    }),
}));
