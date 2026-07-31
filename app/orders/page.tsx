"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import Link from "next/link";
import {
  Phone,
  Package,
  Search,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
} from "lucide-react";

export default function OrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;

    setLoading(true);
    setSearched(true);
    setOrders([]);
    setExpandedOrder(null);

    try {
      // ✅ تعديل الاستعلام لجلب المنتجات المرتبطة بالطلب من جدول order_items
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products ( name, image, price )
          )
        `)
        .eq("customer_phone", phone.trim())
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  // تنسيق التاريخ
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // حالة الطلب
  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
      case "new":
        return {
          text: "قيد المراجعة",
          color: "text-yellow-400",
          bg: "bg-yellow-500/10 border-yellow-500/20",
          icon: Clock,
        };
      case "processing":
        return {
          text: "جاري التجهيز",
          color: "text-blue-400",
          bg: "bg-blue-500/10 border-blue-500/20",
          icon: Package,
        };
      case "shipped":
        return {
          text: "تم الشحن",
          color: "text-purple-400",
          bg: "bg-purple-500/10 border-purple-500/20",
          icon: Truck,
        };
      case "completed":
        return {
          text: "تم التوصيل",
          color: "text-emerald-400",
          bg: "bg-emerald-500/10 border-emerald-500/20",
          icon: CheckCircle,
        };
      case "cancelled":
        return {
          text: "ملغي",
          color: "text-red-400",
          bg: "bg-red-500/10 border-red-500/20",
          icon: XCircle,
        };
      default:
        return {
          text: status || "غير محدد",
          color: "text-gray-400",
          bg: "bg-gray-500/10 border-gray-500/20",
          icon: Package,
        };
    }
  };

  // تبديل توسيع الطلب
  const toggleExpand = (orderId: string) => {
    setExpandedOrder((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .delay-1 { animation-delay: 0.1s; opacity: 0; }
      `}</style>

      <main className="min-h-screen bg-[#0f172a] pt-20 sm:pt-24 md:pt-28 pb-16 sm:pb-20">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-4xl">
          {/* ═══════ رأس الصفحة ═══════ */}
          <div className="fade-in-up mb-6 sm:mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-gray-400 hover:text-amber-400 transition group text-sm mb-4"
            >
              <ChevronLeft
                size={18}
                className="group-hover:-translate-x-1 transition"
              />
              <span>العودة للرئيسية</span>
            </Link>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-2">
              تتبع{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-600">
                طلباتي
              </span>
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm">
              أدخل رقم الهاتف المستخدم أثناء الطلب لعرض سجل مشترياتك
            </p>
          </div>

          {/* ═══════ نموذج البحث ═══════ */}
          <div className="fade-in-up delay-1 bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 mb-8 sm:mb-10 shadow-2xl">
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-3 sm:gap-4"
            >
              <div className="relative flex-1">
                <Phone
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  size={18}
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="مثال: 01015183003"
                  dir="ltr"
                  className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3.5 sm:py-4 pr-11 text-white placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all duration-300 text-sm sm:text-base"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !phone.trim()}
                className="group flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none text-sm sm:text-base shrink-0 touch-manipulation active:scale-95"
              >
                {loading ? (
                  <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full" />
                ) : (
                  <>
                    <Search size={18} />
                    <span>تتبع الطلبات</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* ═══════ عرض النتائج ═══════ */}
          {!searched ? (
            /* لم يبحث بعد */
            <div className="text-center py-16 sm:py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/5 border border-white/10 mb-4">
                <Search size={28} className="text-gray-600" />
              </div>
              <p className="text-gray-500 text-sm sm:text-base">
                أدخل رقم هاتفك للبحث عن طلباتك
              </p>
            </div>
          ) : loading ? (
            /* جاري التحميل */
            <div className="text-center py-16 sm:py-20">
              <div className="animate-spin h-10 w-10 sm:h-12 sm:w-12 border-2 border-amber-500/30 border-t-amber-500 rounded-full mx-auto mb-4" />
              <p className="text-gray-400 text-sm sm:text-base">
                جاري البحث في سجلاتنا...
              </p>
            </div>
          ) : orders.length === 0 ? (
            /* لا توجد طلبات */
            <div className="bg-[#1e293b]/50 backdrop-blur-md border border-dashed border-white/10 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-500/10 text-red-400 mb-5 sm:mb-6">
                <XCircle size={32} className="sm:w-10 sm:h-10" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-2">
                لا توجد طلبات مرتبطة بهذا الرقم
              </h3>
              <p className="text-gray-400 text-xs sm:text-sm mb-6 sm:mb-8 max-w-md mx-auto">
                تأكد من إدخال الرقم الصحيح أو تواصل معنا عبر الواتساب للمساعدة
              </p>
              <a
                href="https://wa.me/201015183003"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl sm:rounded-2xl transition text-sm sm:text-base touch-manipulation active:scale-95"
              >
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                تواصل مع الدعم
              </a>
            </div>
          ) : (
            /* يوجد طلبات */
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-sm sm:text-base font-bold text-gray-400 mb-3 sm:mb-4">
                نتائج البحث ({orders.length} طلب)
              </h2>

              {orders.map((order, index) => {
                const status = getStatusInfo(order.status);
                const StatusIcon = status.icon;
                const isExpanded = expandedOrder === order.id;

                // ✅ القراءة الصحيحة من جدول order_items المرتبط
                const orderItems = order.order_items || [];

                return (
                  <div
                    key={order.id}
                    className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:border-amber-500/20 transition-all duration-300"
                    style={{
                      animation: `fadeInUp 0.4s ease-out ${index * 0.1}s forwards`,
                      opacity: 0,
                    }}
                  >
                    {/* ═══ رأس الطلب ═══ */}
                    <div className="p-4 sm:p-6 md:p-8">
                      {/* الصف الأول: رقم الطلب + الحالة + المبلغ */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 pb-4 border-b border-white/[0.06]">
                        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                          <span className="text-xs sm:text-sm text-gray-500 font-mono bg-white/5 px-2 py-0.5 rounded">
                            #{order.id.toString().slice(-6)}
                          </span>
                          <span
                            className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold flex items-center gap-1.5 border ${status.bg} ${status.color}`}
                          >
                            <StatusIcon size={12} />
                            {status.text}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5">
                            إجمالي الفاتورة
                          </p>
                          <p className="text-xl sm:text-2xl font-black text-amber-400">
                            {Number(order.total || 0).toLocaleString()} ج.م
                          </p>
                        </div>
                      </div>

                      {/* الصف الثاني: التاريخ */}
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400 mb-4">
                        <Clock size={14} className="shrink-0" />
                        <span>{formatDate(order.created_at)}</span>
                      </div>

                      {/* الصف الثالث: بيانات العميل */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-4">
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <User
                            size={14}
                            className="text-gray-500 shrink-0"
                          />
                          <span className="text-gray-400">الاسم:</span>
                          <span className="text-white font-medium truncate">
                            {order.customer_name || "—"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <Phone
                            size={14}
                            className="text-gray-500 shrink-0"
                          />
                          <span className="text-gray-400">الهاتف:</span>
                          <span className="text-white font-medium" dir="ltr">
                            {order.customer_phone || "—"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          <MapPin
                            size={14}
                            className="text-gray-500 shrink-0"
                          />
                          <span className="text-gray-400 shrink-0">العنوان:</span>
                          <span className="text-white font-medium truncate">
                            {order.customer_address || "—"}
                          </span>
                        </div>
                      </div>

                      {/* زر عرض التفاصيل */}
                      <button
                        onClick={() => toggleExpand(order.id)}
                        className="flex items-center gap-1.5 text-xs sm:text-sm text-amber-500 hover:text-amber-400 font-bold transition touch-manipulation active:scale-95"
                      >
                        {isExpanded ? (
                          <>
                            إخفاء التفاصيل
                            <ChevronUp size={16} />
                          </>
                        ) : (
                          <>
                            عرض تفاصيل الطلب
                            <ChevronDown size={16} />
                          </>
                        )}
                      </button>
                    </div>

                    {/* ═══ تفاصيل الطلب الموسعة ═══ */}
                    {isExpanded && (
                      <div className="border-t border-white/[0.06] bg-[#0b1120]/50 px-4 sm:px-6 md:px-8 py-4 sm:py-6">
                        {orderItems.length > 0 ? (
                          <>
                            <h4 className="text-xs sm:text-sm font-bold text-gray-300 mb-3">
                              المنتجات المطلوبة:
                            </h4>
                            <div className="space-y-2">
                              {orderItems.map((item: any, idx: number) => (
                                <div
                                  key={item.id || idx}
                                  className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.06] rounded-xl p-3"
                                >
                                  {/* ✅ صورة المنتج من العلاقة */}
                                  {item.products?.image && (
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden bg-[#1e293b] shrink-0">
                                      <img
                                        src={item.products.image}
                                        alt={item.products.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    {/* ✅ اسم المنتج من العلاقة */}
                                    <p className="text-xs sm:text-sm text-white font-medium truncate">
                                      {item.products?.name || "منتج محذوف"}
                                    </p>
                                    <p className="text-[10px] sm:text-xs text-gray-500">
                                      الكمية: {item.quantity || 1}
                                    </p>
                                  </div>
                                  {/* ✅ حساب السعر الصحيح */}
                                  <span className="text-xs sm:text-sm text-amber-400 font-bold shrink-0">
                                    {(Number(item.price) * (item.quantity || 1)).toLocaleString()} ج.م
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* ملاحظات */}
                            {order.notes && (
                              <div className="mt-4 p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl">
                                <p className="text-[10px] sm:text-xs text-amber-500/80 font-bold mb-1">
                                  ملاحظات العميل:
                                </p>
                                <p className="text-xs sm:text-sm text-gray-300">
                                  {order.notes}
                                </p>
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-xs sm:text-sm text-gray-500 text-center py-4">
                            لا توجد تفاصيل منتجات متاحة لهذا الطلب
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}