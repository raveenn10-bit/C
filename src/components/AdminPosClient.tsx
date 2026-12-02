"use client";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { useStore } from "@/store/useStore";

export default function AdminPosClient() {
  const { products, orders, movements, recordPosSale, restockVariant } = useStore();
  const lowStock = products.flatMap((p) =>
    p.variants.filter((v) => v.stockQty <= p.reorderLevel).map((v) => ({ product: p, variant: v }))
  );
  const totalRevenue = orders.reduce((s, o) => s + o.totalLkr, 0);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-organic mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
          <h1 className="font-serif text-3xl font-bold text-forest">Ceylonya POS & Inventory Demo</h1>
          <p className="text-xs text-charcoal/70">Simulated shared inventory architecture (not a live production POS connection).</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-forest/10">
          <Package className="w-5 h-5 text-organic mb-2" />
          <p className="text-xs text-charcoal/65">Catalog SKUs</p>
          <p className="text-2xl font-bold text-forest">{products.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-forest/10">
          <ShoppingCart className="w-5 h-5 text-organic mb-2" />
          <p className="text-xs text-charcoal/65">Demo Orders</p>
          <p className="text-2xl font-bold text-forest">{orders.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-forest/10">
          <TrendingUp className="w-5 h-5 text-organic mb-2" />
          <p className="text-xs text-charcoal/65">Online Revenue</p>
          <p className="text-2xl font-bold text-forest">LKR {totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-amber-300">
          <AlertTriangle className="w-5 h-5 text-amber-600 mb-2" />
          <p className="text-xs text-charcoal/65">Low-Stock Alerts</p>
          <p className="text-2xl font-bold text-amber-700">{lowStock.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-forest/10 p-5 overflow-x-auto">
        <h2 className="font-serif text-xl font-bold text-forest mb-4">Shared Inventory & POS Sync Simulation</h2>
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-forest/10 text-charcoal/60">
              <th className="py-2">Product</th>
              <th>Barcode</th>
              <th>Variant</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.slice(0, 14).map((p) => {
              const v = p.variants[0];
              return (
                <tr key={p.id} className="border-b border-forest/5">
                  <td className="py-2.5 font-semibold text-forest">{p.name}</td>
                  <td className="font-mono text-charcoal/65">{v.barcode}</td>
                  <td>{v.label}</td>
                  <td>LKR {v.discountPriceLkr ?? v.priceLkr}</td>
                  <td className={v.stockQty <= p.reorderLevel ? "text-amber-700 font-bold" : "font-semibold"}>{v.stockQty}</td>
                  <td className="flex gap-2 py-2">
                    <button onClick={() => recordPosSale(p.id, v.id, 1)} className="px-2.5 py-1 rounded bg-forest text-ivory">-1 POS Sale</button>
                    <button onClick={() => restockVariant(p.id, v.id, 10)} className="px-2.5 py-1 rounded bg-lime/40 text-forest font-semibold">+10 Restock</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl border border-forest/10 p-5">
        <h2 className="font-serif text-xl font-bold text-forest mb-3">Recent Stock Movements</h2>
        <div className="space-y-2 text-xs">
          {movements.slice(0, 8).map((m) => (
            <div key={m.id} className="flex justify-between border-b border-forest/5 pb-1.5">
              <span><strong>{m.source}</strong> • {m.productName} ({m.referenceId})</span>
              <span className={m.delta < 0 ? "text-red-600 font-bold" : "text-organic font-bold"}>{m.delta > 0 ? `+${m.delta}` : m.delta}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
