"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/pos";
import { useStore } from "@/store/useStore";

export default function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const v = product.variants.find((x) => x.id === variantId) || product.variants[0];

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-organic mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Store
      </Link>
      <div className="grid md:grid-cols-2 gap-8 bg-white p-6 sm:p-10 rounded-3xl border border-forest/10">
        <img src={product.image} alt={product.name} className="w-full aspect-square object-cover rounded-2xl" />
        <div>
          <span className="text-xs uppercase tracking-widest text-organic font-bold">{product.categoryName}</span>
          <h1 className="font-serif text-3xl font-bold text-forest mt-1">{product.name}</h1>
          <p className="text-sm text-charcoal/75 mt-3">{product.shortDescription}</p>
          <p className="text-xs text-charcoal/60 mt-2">SKU: {product.sku} • Barcode: {v.barcode}</p>
          <div className="flex flex-wrap gap-2 mt-5">
            {product.variants.map((vr) => (
              <button key={vr.id} onClick={() => setVariantId(vr.id)} className={`px-4 py-2 rounded-full text-xs font-semibold border ${vr.id === v.id ? "bg-forest text-ivory border-forest" : "border-forest/20"}`}>
                {vr.label} — LKR {vr.discountPriceLkr ?? vr.priceLkr}
              </button>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-4">
            <span className="text-2xl font-bold text-forest">LKR {v.discountPriceLkr ?? v.priceLkr}</span>
            <button
              onClick={() => addToCart({ productId: product.id, variantId: v.id, name: product.name, variantLabel: v.label, priceLkr: v.discountPriceLkr ?? v.priceLkr, image: product.image, qty: 1 })}
              className="inline-flex items-center gap-2 bg-organic text-ivory px-6 py-3 rounded-full text-sm font-semibold hover:bg-forest transition"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
