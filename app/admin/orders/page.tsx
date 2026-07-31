import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  ChevronLeft,
  Package,
  CreditCard,
  Clock,
  FileText,
  Search,
  Eye,
  Truck,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  const safeOrders = orders ?? [];
  const totalRevenue = safeOrders.reduce(
    (acc, order) => acc + Number(order.total || 0),
    0
  );
  const pendingOrders = safeOrders.filter(
    (o) => o.status === "new" || o.status === "pending" || o.status === "processing"
  ).length;

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in { animation: fadeInUp 0.5s ease-out forwards; opacity: 0; }
        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }

        .orders-scroll::-webkit-scrollbar { width: 4px; }
        .orders-scroll::-webkit-scrollbar-track { background: transparent; }
        .orders-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6 lg:space-y-8">
        {/* ═══ رأس الصفحة ═══ */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/[0.06] fade-in">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white">
              إدارة <span className="text-amber-400">الطلبات</span>
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              متابعة مبيعات التحف والديكورات وحالة الشحن
            </p>
          </div>

          <Link
            href="/admin"
            className="flex items-center gap-2 text-gray-400 hover:text-amber-400 transition font-medium px-3 sm:px-4 py-2 rounded-xl hover:bg-white/5 border border-white/[0.06] text-xs sm:text-sm touch-manipulation"
          >
            <ChevronLeft size={16} />
            <span>العودة</span>
          </Link>
        </header>

        {/* ═══ إحصائيات ═══ */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 fade-in">
            <div className="p-2.5 sm:p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 shrink-0">
              <Package size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] sm:text-xs font-medium">
                إجمالي الطلبات
              </p>
              <p className="text-xl sm:text-2xl font-black text-white">
                {safeOrders.length}
              </p>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 fade-in delay-1">
            <div className="p-2.5 sm:p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 shrink-0">
              <CreditCard size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] sm:text-xs font-medium">
                الإيرادات الإجمالية
              </p>
              <p className="text-xl sm:text-2xl font-black text-white">
                {totalRevenue.toLocaleString()} ج.م
              </p>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 fade-in delay-2">
            <div className="p-2.5 sm:p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20 shrink-0">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] sm:text-xs font-medium">
                بانتظار الإجراء
              </p>
              <p className="text-xl sm:text-2xl font-black text-white">
                {pendingOrders}
              </p>
            </div>
          </div>
        </div>

        {/* ═══ جدول الطلبات ═══ */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl sm:rounded-3xl overflow-hidden fade-in delay-2">
          {/* رأس الجدول */}
          <div className="p-4 sm:p-5 border-b border-white/[0.06] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
            <h3 className="text-base sm:text-lg font-bold text-white">
              سجل الطلبات
            </h3>
            <div className="relative w-full sm:w-auto sm:min-w-[240px]">
              <Search
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
              <input
                type="text"
                placeholder="بحث بالاسم أو رقم الطلب..."
                className="w-full bg-[#0b1120] border border-white/[0.08] rounded-xl px-4 py-2.5 pr-10 text-white text-sm placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
              />
            </div>
          </div>

          {safeOrders.length === 0 ? (
            <div className="p-12 sm:p-16 text-center">
              <Package size={48} className="mx-auto mb-4 text-gray-700" />
              <p className="text-gray-400 font-bold text-base sm:text-lg mb-1">
                لا توجد طلبات حتى الآن
              </p>
              <p className="text-gray-600 text-sm">
                عندما يقوم العملاء بشراء التحف، ستظهر هنا.
              </p>
            </div>
          ) : (
            <>
              {/* ═══ كروت الموبايل ═══ */}
              <div className="lg:hidden space-y-3 p-3 sm:p-4 orders-scroll max-h-[60vh]">
                {safeOrders.map((order: any, index: number) => (
                  <OrderCard key={order.id} order={order} index={index} />
                ))}
              </div>

              {/* ═══ جدول الديسكتوب ═══ */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-right">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        رقم الطلب
                      </th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        العميل
                      </th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        الإجمالي
                      </th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        الحالة
                      </th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        التاريخ
                      </th>
                      <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">
                        التفاصيل
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.04]">
                    {safeOrders.map((order: any) => (
                      <tr
                        key={order.id}
                        className="hover:bg-white/[0.02] transition-colors group"
                      >
                        <td className="p-4">
                          <span className="font-mono text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-lg group-hover:text-amber-400 transition-colors">
                            #{order.id.slice(0, 8)}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-white text-sm">
                            {order.customer_name || "زائر"}
                          </p>
                          <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5" dir="ltr">
                            {order.customer_phone}
                          </p>
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-amber-400 text-sm">
                            {Number(order.total || 0).toLocaleString()} ج.م
                          </span>
                        </td>
                        <td className="p-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="p-4">
                          <span className="text-xs text-gray-400">
                            {new Date(order.created_at).toLocaleDateString("ar-EG", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-lg transition-colors border border-transparent hover:border-amber-500/20 touch-manipulation"
                          >
                            <FileText size={14} />
                            عرض
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════
   مكونات فرعية
   ═══════════════════════════════════════════ */

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; label: string; icon: any }> = {
    new: { color: "text-blue-400 bg-blue-500/10 border-blue-500/20", label: "جديد", icon: Clock },
    pending: { color: "text-blue-400 bg-blue-500/10 border-blue-500/20", label: "قيد المراجعة", icon: Clock },
    processing: { color: "text-amber-400 bg-amber-500/10 border-amber-500/20", label: "جاري التجهيز", icon: Package },
    shipped: { color: "text-purple-400 bg-purple-500/10 border-purple-500/20", label: "تم الشحن", icon: Truck },
    completed: { color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", label: "تم التوصيل", icon: CheckCircle },
    cancelled: { color: "text-red-400 bg-red-500/10 border-red-500/20", label: "ملغي", icon: XCircle },
  };

  const c = config[status] || {
    color: "text-gray-400 bg-gray-500/10 border-gray-500/20",
    label: status || "غير محدد",
    icon: Clock,
  };
  const Icon = c.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold border ${c.color}`}
    >
      <Icon size={10} />
      {c.label}
    </span>
  );
}

function OrderCard({ order, index }: { order: any; index: number }) {
  const c = getStatusConfig(order.status);

  return (
    <div
      className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4 hover:border-white/[0.1] transition-all"
      style={{ animation: `fadeInUp 0.3s ease-out ${index * 0.05}s forwards`, opacity: 0 }}
    >
      {/* الصف الأول: رقم + حالة */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] sm:text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded-md">
          #{order.id.slice(0, 8)}
        </span>
        <StatusBadge status={order.status} />
      </div>

      {/* الصف الثاني: اسم + هاتف */}
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white truncate">
          {order.customer_name || "زائر"}
        </h3>
        <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5" dir="ltr">
          {order.customer_phone}
        </p>
      </div>

      {/* الصف الثالث: السعر + التاريخ */}
      <div className="flex items-center justify-between mb-3 pt-3 border-t border-white/[0.04]">
        <div>
          <span className="text-[10px] text-gray-500">التاريخ</span>
          <p className="text-xs text-gray-300 font-medium">
            {new Date(order.created_at).toLocaleDateString("ar-EG", {
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="text-left">
          <span className="text-[10px] text-gray-500">الإجمالي</span>
          <p className="text-sm font-bold text-amber-400">
            {Number(order.total || 0).toLocaleString()} ج.م
          </p>
        </div>
      </div>

      {/* العنوان */}
      {order.customer_address && (
        <p className="text-[10px] sm:text-xs text-gray-500 mb-3 truncate">
          📍 {order.customer_address}
        </p>
      )}

      {/* زر التفاصيل */}
      <Link
        href={`/admin/orders/${order.id}`}
        className="flex items-center justify-center gap-1.5 w-full py-2.5 text-xs font-medium text-gray-400 bg-white/5 hover:bg-white/10 rounded-xl border border-white/[0.06] transition touch-manipulation active:bg-white/15"
      >
        <Eye size={14} />
        عرض التفاصيل
      </Link>
    </div>
  );
}

function getStatusConfig(status: string) {
  const map: Record<string, { bg: string; text: string; dot: string }> = {
    new: { bg: "bg-blue-500/10", text: "text-blue-400", dot: "bg-blue-400" },
    pending: { bg: "bg-blue-500/10", text: "text-blue-400", dot: "bg-blue-400" },
    processing: { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
    shipped: { bg: "bg-purple-500/10", text: "text-purple-400", dot: "bg-purple-400" },
    completed: { bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400" },
    cancelled: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
  };

  const labels: Record<string, string> = {
    new: "جديد",
    pending: "قيد المراجعة",
    processing: "جاري التجهيز",
    shipped: "تم الشحن",
    completed: "تم التوصيل",
    cancelled: "ملغي",
  };

  return {
    bg: map[status]?.bg || "bg-gray-500/10",
    text: map[status]?.text || "text-gray-400",
    dot: map[status]?.dot || "bg-gray-400",
    label: labels[status] || status || "غير محدد",
  };
}