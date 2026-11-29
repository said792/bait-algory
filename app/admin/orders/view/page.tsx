"use client";

// app/admin/orders/view/page.tsx — تفاصيل الطلب (تعمل بدون سيرفر عبر query param)
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, User, MapPin, Phone, Calendar, Receipt, Package, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { OrderStatusUpdater } from "../OrderStatusUpdater";

function OrderViewContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrder() {
      if (!id) {
        setError("لم يتم تحديد الطلب");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (name, image)
          )
        `)
        .eq("id", id)
        .single();

      if (error || !data) {
        setError("الطلب غير موجود");
      } else {
        setOrder(data);
      }
      setLoading(false);
    }
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center text-dim">
          <Loader2 size={40} className="animate-spin mx-auto mb-3 text-accent-500" />
          جاري تحميل الطلب...
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center">
          <Package size={48} className="mx-auto text-dim mb-4" />
          <p className="text-dim font-bold text-lg mb-4">{error || "الطلب غير موجود"}</p>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-accent-700 font-bold hover:bg-accent/10 px-4 py-2 rounded-lg transition"
          >
            <ArrowRight size={18} />
            العودة للطلبات
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-base font-sans text-body pb-12">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-8">

        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link
                href="/admin/orders"
                className="flex items-center gap-2 text-dim hover:text-accent-700 transition-colors font-medium text-sm bg-raised px-4 py-2 rounded-full border border-line shadow-sm"
              >
                <ArrowRight size={18} />
                <span>عودة للطلبات</span>
              </Link>
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-body">
              تفاصيل الطلب
            </h1>
            <p className="text-dim mt-1 text-sm font-mono tracking-wider">#{String(order.id).slice(0, 8)}</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-raised border border-line text-xs font-bold text-dim flex items-center gap-2">
              <Calendar size={14} />
              {new Date(order.created_at).toLocaleDateString("ar-EG")}
            </span>
          </div>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">

          {/* Main Content: Customer Info & Items */}
          <div className="lg:col-span-8 space-y-8">

            {/* Customer Info Card */}
            <div className="bg-raised rounded-2xl border border-line shadow-sm overflow-hidden">
              <div className="p-5 border-b border-line-soft bg-hover-soft flex items-center gap-2">
                <div className="p-1.5 bg-raised text-accent-600 rounded-lg border border-line shadow-sm">
                  <User size={18} />
                </div>
                <h2 className="font-bold text-body">بيانات العميل والتوصيل</h2>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-dim bg-hover-soft p-1.5 rounded-full"><Phone size={16} /></div>
                      <div>
                        <p className="text-xs text-dim uppercase font-bold tracking-wider">رقم الهاتف</p>
                        <p className="text-body font-medium" dir="ltr">{order.customer_phone || "غير متوفر"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-dim bg-hover-soft p-1.5 rounded-full"><User size={16} /></div>
                      <div>
                        <p className="text-xs text-dim uppercase font-bold tracking-wider">الاسم</p>
                        <p className="text-body font-medium">{order.customer_name}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-hover-soft p-4 rounded-xl border border-line-soft">
                    <div className="mt-1 text-dim bg-raised p-1.5 rounded-full shadow-sm"><MapPin size={16} /></div>
                    <div className="flex-1">
                      <p className="text-xs text-dim uppercase font-bold tracking-wider">عنوان الشحن</p>
                      <p className="text-body font-medium leading-relaxed">
                        {order.customer_address || "لم يتم تحديد العنوان"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items Card (Invoice Style) */}
            <div className="bg-raised rounded-2xl border border-line shadow-sm overflow-hidden">
              <div className="p-5 border-b border-line-soft bg-hover-soft flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-raised text-accent-600 rounded-lg border border-line shadow-sm">
                    <Receipt size={18} />
                  </div>
                  <h2 className="font-bold text-body">المنتجات المطلوبة</h2>
                </div>
                <span className="text-xs font-medium text-dim">
                  عدد القطع: {order.order_items?.length || 0}
                </span>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="flex gap-4 p-4 rounded-xl bg-hover-soft border border-line-soft hover:border-accent/30 transition-colors">
                      <div className="w-20 h-20 bg-raised rounded-lg border border-line shadow-sm shrink-0 relative overflow-hidden">
                        {item.products?.image ? (
                          <img
                            src={item.products.image}
                            alt={item.products.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-hover-soft text-dim">
                            <Package size={32} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-center">
                        <h3 className="font-bold text-body text-base font-serif leading-tight">
                          {item.products?.name || "منتج محذوف"}
                        </h3>
                        <div className="flex items-center gap-2 mt-2 text-sm">
                          <span className="text-dim">الكمية:</span>
                          <span className="font-medium text-body bg-raised px-2 py-0.5 rounded border border-line text-xs">
                            {item.quantity}
                          </span>
                        </div>
                      </div>

                      <div className="text-left flex flex-col justify-center">
                        <p className="text-sm text-dim mb-1">{item.price} × {item.quantity}</p>
                        <p className="text-lg font-bold text-accent-700">
                          {(item.price * item.quantity).toLocaleString()} ج.م
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Status & Summary */}
          <div className="lg:col-span-4 space-y-6">
            <div className="sticky top-6">
              <OrderStatusUpdater orderId={order.id} currentStatus={order.status} />

              {/* Total Summary Card */}
              <div className="bg-raised rounded-2xl border border-line shadow-sm overflow-hidden mt-6">
                <div className="p-5 border-b border-line-soft bg-hover-soft">
                  <h2 className="font-bold text-body text-center">ملخص الدفع</h2>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dim">المجموع الفرعي</span>
                    <span className="font-medium text-body">
                      {Number(order.total).toLocaleString()} ج.م
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dim">الشحن</span>
                    <span className="font-medium text-green-600">مجاني</span>
                  </div>
                  <div className="border-t border-line-soft my-2 pt-4 flex justify-between items-end">
                    <span className="font-bold text-body text-lg">الإجمالي النهائي</span>
                    <span className="font-serif font-bold text-2xl text-accent-700">
                      {Number(order.total).toLocaleString()} ج.م
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </main>
  );
}

export default function AdminOrderViewPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-base flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-accent-500" />
      </main>
    }>
      <OrderViewContent />
    </Suspense>
  );
}
