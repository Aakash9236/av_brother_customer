'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Package } from 'lucide-react';
import { api, formatINR } from '@/lib/api';
import { LUXURY_EASE } from '@/lib/motion';

interface OrderItem {
  id: string;
  productTitle: string;
  variantTitle: string;
  quantity: number;
  totalPaise: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  createdAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => {
      const res = await api.get<{ data: Order[] }>('/orders');
      return res.data.data;
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Client Purchases</p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-ink-primary">Order History</h1>
      {isLoading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-secondary" />
          ))}
        </div>
      ) : orders && orders.length > 0 ? (
        <div className="mt-8 space-y-4">
          {orders.map((order, idx) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: idx * 0.04, ease: LUXURY_EASE }}
            >
              <Link
                href={`/account/orders/${order.orderNumber}`}
                className="block rounded-2xl border border-line-subtle bg-surface-card p-6 shadow-xs transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-atelier"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle pb-4">
                  <div>
                    <span className="font-mono text-sm font-semibold text-ink-primary">{order.orderNumber}</span>
                    <span className="ml-3 text-xs text-ink-muted">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="rounded-full bg-brand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-800">
                      {order.status}
                    </span>
                    <span className="font-semibold text-ink-primary">{formatINR(order.totalPaise)}</span>
                  </div>
                </div>
                <div className="mt-4 space-y-1 text-sm text-ink-secondary">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.productTitle} ({item.variantTitle}) × {item.quantity}
                      </span>
                      <span>{formatINR(item.totalPaise)}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs font-semibold text-brand-700">View Details &amp; Tracking →</p>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line-subtle av-glass-surface p-12 text-center shadow-xs">
          <Package className="mx-auto h-10 w-10 text-brand-600" strokeWidth={1.3} />
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink-primary">No orders yet</h2>
          <p className="mt-2 text-sm text-ink-secondary">Explore our signature tailored collections to place your first order.</p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-brand-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
          >
            Browse Catalog
          </Link>
        </div>
      )}
    </div>
  );
}
