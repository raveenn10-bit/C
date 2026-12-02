"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRODUCTS } from "@/data/catalog";
import type { OnlineOrder, Product, StockMovement } from "@/types/pos";

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  priceLkr: number;
  image: string;
  qty: number;
}

interface CeylonyaState {
  cart: CartItem[];
  wishlist: string[];
  products: Product[];
  orders: OnlineOrder[];
  movements: StockMovement[];
  customerProfile: {
    name: string;
    phone: string;
    address: string;
  };
  addToCart: (item: CartItem) => void;
  updateCartQty: (productId: string, variantId: string, qty: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (order: Omit<OnlineOrder, "id" | "createdAt" | "status">) => OnlineOrder;
  recordPosSale: (productId: string, variantId: string, qty: number) => void;
  restockVariant: (productId: string, variantId: string, qty: number) => void;
  updateProfile: (profile: { name: string; phone: string; address: string }) => void;
}

export const useStore = create<CeylonyaState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: ["prod-1", "prod-10", "prod-23"],
      products: PRODUCTS,
      orders: [
        {
          id: "ORD-DEMO-1042",
          createdAt: "2026-12-02T09:15:00+05:30",
          channel: "ONLINE_WHATSAPP",
          fulfillment: "DELIVERY",
          status: "CONFIRMED",
          customerName: "Kasun Perera (Demo)",
          customerPhone: "+94 77 000 1234",
          address: "Panadura, Western Province (Demo)",
          items: [
            { productId: "prod-1", variantId: "v-1-1kg", name: "Ceylonya Red Dhal", variantLabel: "1Kg", unitPriceLkr: 280, qty: 2 },
            { productId: "prod-10", variantId: "v-10-500g", name: "Ceylonya Black Tea", variantLabel: "500g", unitPriceLkr: 900, qty: 1 },
          ],
          totalLkr: 1460,
        },
      ],
      movements: [
        {
          id: "MOV-1",
          timestamp: "2026-12-02T09:15:00+05:30",
          productId: "prod-1",
          variantId: "v-1-1kg",
          productName: "Ceylonya Red Dhal (1Kg)",
          delta: -2,
          source: "ONLINE_ORDER",
          referenceId: "ORD-DEMO-1042",
        },
      ],
      customerProfile: {
        name: "Guest Customer (Demo)",
        phone: "+94 77 000 0000",
        address: "Western Province, Sri Lanka",
      },
      addToCart: (item) =>
        set((state) => {
          const existing = state.cart.find(
            (c) => c.productId === item.productId && c.variantId === item.variantId
          );
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.productId === item.productId && c.variantId === item.variantId
                  ? { ...c, qty: c.qty + item.qty }
                  : c
              ),
            };
          }
          return { cart: [...state.cart, item] };
        }),
      updateCartQty: (productId, variantId, qty) =>
        set((state) => ({
          cart:
            qty <= 0
              ? state.cart.filter((c) => !(c.productId === productId && c.variantId === variantId))
              : state.cart.map((c) =>
                  c.productId === productId && c.variantId === variantId ? { ...c, qty } : c
                ),
        })),
      removeFromCart: (productId, variantId) =>
        set((state) => ({
          cart: state.cart.filter((c) => !(c.productId === productId && c.variantId === variantId)),
        })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),
      placeOrder: (orderInput) => {
        const id = `ORD-DEMO-${Math.floor(1050 + Math.random() * 8900)}`;
        const now = new Date().toISOString();
        const newOrder: OnlineOrder = {
          ...orderInput,
          id,
          createdAt: now,
          status: "PENDING",
        };
        set((state) => {
          const nextProducts = state.products.map((p) => {
            const ordered = orderInput.items.filter((i) => i.productId === p.id);
            if (!ordered.length) return p;
            return {
              ...p,
              variants: p.variants.map((v) => {
                const match = ordered.find((o) => o.variantId === v.id);
                return match ? { ...v, stockQty: Math.max(0, v.stockQty - match.qty) } : v;
              }),
            };
          });
          const newMoves: StockMovement[] = orderInput.items.map((item, idx) => ({
            id: `MOV-${Date.now()}-${idx}`,
            timestamp: now,
            productId: item.productId,
            variantId: item.variantId,
            productName: `${item.name} (${item.variantLabel})`,
            delta: -item.qty,
            source: "ONLINE_ORDER",
            referenceId: id,
          }));
          return {
            orders: [newOrder, ...state.orders],
            products: nextProducts,
            movements: [...newMoves, ...state.movements],
            cart: [],
          };
        });
        return newOrder;
      },
      recordPosSale: (productId, variantId, qty) =>
        set((state) => {
          const now = new Date().toISOString();
          const ref = `POS-DEMO-${Math.floor(100 + Math.random() * 899)}`;
          let prodName = productId;
          const nextProducts = state.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              variants: p.variants.map((v) => {
                if (v.id !== variantId) return v;
                prodName = `${p.name} (${v.label})`;
                return { ...v, stockQty: Math.max(0, v.stockQty - qty) };
              }),
            };
          });
          return {
            products: nextProducts,
            movements: [
              {
                id: `MOV-${Date.now()}`,
                timestamp: now,
                productId,
                variantId,
                productName: prodName,
                delta: -qty,
                source: "POS_SALE",
                referenceId: ref,
              },
              ...state.movements,
            ],
          };
        }),
      restockVariant: (productId, variantId, qty) =>
        set((state) => {
          const now = new Date().toISOString();
          let prodName = productId;
          const nextProducts = state.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              variants: p.variants.map((v) => {
                if (v.id !== variantId) return v;
                prodName = `${p.name} (${v.label})`;
                return { ...v, stockQty: v.stockQty + qty };
              }),
            };
          });
          return {
            products: nextProducts,
            movements: [
              {
                id: `MOV-${Date.now()}`,
                timestamp: now,
                productId,
                variantId,
                productName: prodName,
                delta: qty,
                source: "RESTOCK",
                referenceId: "STOCK-IN",
              },
              ...state.movements,
            ],
          };
        }),
      updateProfile: (customerProfile) => set({ customerProfile }),
    }),
    { name: "ceylonya-foods-store-v1" }
  )
);
