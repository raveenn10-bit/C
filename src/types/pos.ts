import { z } from "zod";

export const CategorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  image: z.string(),
  isVerified: z.boolean(),
  productCount: z.number().int().nonnegative(),
});

export const ProductVariantSchema = z.object({
  id: z.string(),
  label: z.string(),
  priceLkr: z.number().positive(),
  discountPriceLkr: z.number().positive().optional(),
  barcode: z.string(),
  stockQty: z.number().int().nonnegative(),
});

export const ProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  sku: z.string(),
  barcode: z.string(),
  name: z.string(),
  categorySlug: z.string(),
  categoryName: z.string(),
  image: z.string(),
  shortDescription: z.string(),
  origin: z.string(),
  isVerified: z.boolean(),
  isFeatured: z.boolean(),
  variants: z.array(ProductVariantSchema).min(1),
  supplierId: z.string(),
  reorderLevel: z.number().int().nonnegative(),
  regNo: z.string().optional(),
});

export const SupplierSchema = z.object({
  id: z.string(),
  name: z.string(),
  region: z.string(),
  leadTimeDays: z.number().int().positive(),
});

export const CustomerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string().email().optional(),
  address: z.string(),
  loyaltyPoints: z.number().int().nonnegative(),
});

export const OrderItemSchema = z.object({
  productId: z.string(),
  variantId: z.string(),
  name: z.string(),
  variantLabel: z.string(),
  unitPriceLkr: z.number().positive(),
  qty: z.number().int().positive(),
});

export const OnlineOrderSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  channel: z.enum(["ONLINE_COD", "ONLINE_WHATSAPP", "IN_STORE_POS"]),
  fulfillment: z.enum(["DELIVERY", "STORE_PICKUP", "IN_STORE"]),
  status: z.enum(["PENDING", "CONFIRMED", "PACKED", "COMPLETED"]),
  customerName: z.string(),
  customerPhone: z.string(),
  address: z.string(),
  items: z.array(OrderItemSchema),
  totalLkr: z.number().nonnegative(),
});

export const StockMovementSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  productId: z.string(),
  variantId: z.string(),
  productName: z.string(),
  delta: z.number().int(),
  source: z.enum(["ONLINE_ORDER", "POS_SALE", "RESTOCK", "RETURN"]),
  referenceId: z.string(),
});

export type Category = z.infer<typeof CategorySchema>;
export type ProductVariant = z.infer<typeof ProductVariantSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type Supplier = z.infer<typeof SupplierSchema>;
export type Customer = z.infer<typeof CustomerSchema>;
export type OnlineOrder = z.infer<typeof OnlineOrderSchema>;
export type StockMovement = z.infer<typeof StockMovementSchema>;

export interface ReturnRecord {
  id: string;
  orderId: string;
  productId: string;
  qty: number;
  reason: string;
  refundLkr: number;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  method: "CASH_ON_DELIVERY" | "WHATSAPP_ORDER" | "POS_CASH" | "POS_CARD";
  amountLkr: number;
  status: "PENDING" | "PAID";
}
