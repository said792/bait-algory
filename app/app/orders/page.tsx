"use client";

// app/orders/page.tsx — صفحة تتبع الطلبات (للعملاء)
// الإصلاحات:
//  1) زر "عرض تفاصيل الطلب" أصبح يعمل ويعرض نافذة كاملة بمنتجات الطلب
//  2) رسائل خطأ واضحة عند فشل الاتصال بقاعدة البيانات بدلاً من الصمت
//  3) تطبيع رقم الهاتف (01x / +20x / 20x) حتى يجد الطلب بأي صيغة
import { useState } from "react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  Phone, Package, Search, CheckCircle, Clock, XCircle,
  X, Loader2, Receipt, MapPin, User, AlertTriangle,
} from "lucide-react";

// تطبيع رقم الهاتف المصري إلى الصيغة القياسية 01xxxxxxxxx
function normalizePhone(raw: string): string {
  let p = (raw || "").replace(/\D/g, ""); // إزالة كل ما ليس رقماً
  if (p.startsWith("0020")) p = p.slice(4);
  else if (p.startsWith("20")) p = p.slice(2);
  if (!p.startsWith("0") && p.length === 10) p = "0" + p;
  return p;
}

// كل الصيغ المحتملة التي ربما حُفظ بها الرقم في قاعدة البيانات
function phoneVariants(raw: string): string[] {
  const n = normalizePhone(raw);
  if (!n) return [];
  const withoutZero = n.replace(/^0/, "");
  const set = new Set<string>([n, "+20" + withoutZero, "20" + withoutZero, "0020" + withoutZero]);
  return Array.from(set);
}

export default function OrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [connError, setConnError] = useState(false);

  // حالة نافذة التفاصيل
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState<any>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const variants = phoneVariants(phone);
    if (!variants.length) {
      toast.error("من فضلك أدخل رقم هاتف صحيح");
      return;
    }

    setLoading(true);
    setSearched(true);
    setConnError(false);
    setOrders([]);

    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .in("customer_phone", variants)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
      if (!data || data.length === 0) {
        toast.info("لا توجد طلبات بهذا الرقم");
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setConnError(true);
      toast.error("تعذر الاتصال بالخادم", {
        description: "تأكد من اتصال الإنترنت ثم حاول مرة أخرى",
      });
    } finally {
      setLoading(false);
    }
  };

  // فتح نافذة تفاصيل الطلب مع جلب المنتجات
  const openDetails = async (order: any) => {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsOrder(null);

    try {
      const { data, error } = await supabase
        .from("order_items")
        .select("*, products (name, image)")
        .eq("order_id", order.id);

      if (error) throw error;
      setDetailsOrder({ ...order, items: data || [] });
    } catch (err) {
      console.error("Error fetching order details:", err);
      toast.error("تعذر تحميل تفاصيل الطلب", {
        description: "تأكد من اتصال الإنترنت ثم حاول مرة أخرى",
      });
      setDetailsOrder({ ...order, items: [] });
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setDetailsOpen(false);
    setDetailsOrder(null);
    setDetailsLoading(false);
  };

  // دالة لتحديد حالة الطلب ولونها (مطابقة لحالات لوحة الإدارة)
  const getStatusInfo = (status: string) => {
    switch (status) {
      case "new":
        return { text: "طلب جديد", color: "text-sky-500", bg: "bg-sky-500/10", icon: Clock };
      case "processing":
        return { text: "جاري التحضير", color: "text-amber-500", bg: "bg-amber-500/10", icon: Package };
      case "delivered":
        return { text: "تم التوصيل", color: "text-green-500", bg: "bg-green-500/10", icon: CheckCircle };
      case "cancelled":
        return { text: "ملغي", color: "text-red-500", bg: "bg-red-500/10", icon: XCircle };
      default:
        return { text: status || "قيد المراجعة", color: "text-gray-500", bg: "bg-gray-500/10", icon: Package };
    }
  };

  // تنسيق التاريخ بالعربي
  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString("ar-EG", {
        year: "numeric", month: "long", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    } catch {
      return d;
    }
  };

  return (
    <main className="min-h-screen bg-base pt-28 pb-20">
      <Header />
      <div className="container mx-auto px-4 max-w-4xl">

        {/* رأس الصفحة */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-body mb-2">
            تتبع <span className="text-amber-500">طلباتي</span>
          </h1>
          <p className="text-gray-400">أدخل رقم الهاتف المستخدم أثناء الطلب لعرض سجل مشترياتك</p>
        </div>

        {/* نموذج البحث */}
        <div className="bg-raised/50 backdrop-blur-md border border-line rounded-3xl p-6 md:p-8 mb-10 shadow-2xl">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="relative grow">
              <Phone className="absolute right-4 top-4 text-gray-500" size={20} />
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                className="w-full bg-deep border border-line rounded-2xl px-4 py-4 pr-12 text-body placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all duration-300"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="group flex items-center justify-center gap-2 px-8 py-4 bg-linear-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full"></span>
              ) : (
                <>
                  <Search size={20} />
                  <span>تتبع الطلبات</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* عرض النتائج */}
        {!searched ? (
          <div className="text-center py-10 text-gray-500">
            الرجاء إدخال رقم الهاتف للبحث
          </div>
        ) : loading ? (
          <div className="text-center py-20">
            <div className="animate-pulse text-amber-500">جاري البحث في سجلاتنا...</div>
          </div>
        ) : connError ? (
          // حالة: فشل الاتصال بالخادم — رسالة واضحة بدلاً من "لا توجد طلبات"
          <div className="bg-raised/50 backdrop-blur-md border border-line rounded-3xl p-12 text-center border-dashed">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-orange-500/10 text-orange-500 mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-2xl font-bold text-body mb-2">تعذر الاتصال بالخادم</h3>
            <p className="text-gray-400 mb-8">تأكد من اتصال الإنترنت ثم أعد المحاولة، أو تواصل معنا مباشرة</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={handleSearch}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition"
              >
                <Search size={18} />
                إعادة المحاولة
              </button>
              <a
                href="https://wa.me/201015183003"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition"
              >
                تواصل مع الدعم
              </a>
            </div>
          </div>
        ) : orders.length === 0 ? (
          // حالة: لا توجد طلبات
          <div className="bg-raised/50 backdrop-blur-md border border-line rounded-3xl p-12 text-center border-dashed">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 text-red-500 mb-6">
              <XCircle size={40} />
            </div>
            <h3 className="text-2xl font-bold text-body mb-2">لا توجد طلبات مرتبطة بهذا الرقم</h3>
            <p className="text-gray-400 mb-8">تأكد من إدخال الرقم الصحيح أو تواصل معنا عبر الواتساب</p>
            <a
              href="https://wa.me/201015183003"
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition"
            >
              تواصل مع الدعم
            </a>
          </div>
        ) : (
          // حالة: يوجد طلبات
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-400 mb-4">نتائج البحث ({orders.length})</h2>
            {orders.map((order) => {
              const status = getStatusInfo(order.status);
              const StatusIcon = status.icon;

              return (
                <div key={order.id} className="bg-raised/50 backdrop-blur-md border border-line rounded-3xl p-6 md:p-8 shadow-lg hover:border-amber-500/30 transition-all duration-300">

                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-line pb-4 gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm text-gray-500 font-mono">#{String(order.id).slice(-6)}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${status.bg} ${status.color}`}>
                          <StatusIcon size={12} />
                          {status.text}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-body">{formatDate(order.created_at)}</h3>
                    </div>
                    <div className="text-left">
                      <p className="text-sm text-gray-400">إجمالي الفاتورة</p>
                      <p className="text-2xl font-black text-amber-400">{Number(order.total || 0).toLocaleString()} ج.م</p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">اسم العميل</span>
                      <span className="text-body font-medium">{order.customer_name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">رقم الهاتف</span>
                      <span className="text-body font-medium" dir="ltr">{order.customer_phone}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">العنوان</span>
                      <span className="text-body font-medium max-w-50 truncate text-right">{order.customer_address}</span>
                    </div>
                  </div>

                  {/* زر تفاصيل الطلب — يعمل الآن ويعرض نافذة المنتجات */}
                  <div className="text-right">
                    <button
                      onClick={() => openDetails(order)}
                      className="text-sm text-amber-500 hover:text-amber-400 font-medium transition inline-flex items-center gap-1.5 hover:gap-2.5"
                    >
                      <Receipt size={16} />
                      عرض تفاصيل الطلب
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ============ نافذة تفاصيل الطلب ============ */}
      {detailsOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={closeDetails}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-raised border border-line rounded-t-3xl md:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* رأس النافذة */}
            <div className="sticky top-0 bg-raised/95 backdrop-blur-xl border-b border-line p-5 flex justify-between items-center z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <Receipt size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-body text-lg">تفاصيل الطلب</h3>
                  {detailsOrder && (
                    <p className="text-xs text-gray-500 font-mono">#{String(detailsOrder.id).slice(-6)}</p>
                  )}
                </div>
              </div>
              <button
                onClick={closeDetails}
                className="p-2 rounded-full hover:bg-hover text-dim hover:text-body transition"
                aria-label="إغلاق التفاصيل"
              >
                <X size={22} />
              </button>
            </div>

            <div className="p-5 md:p-6">
              {detailsLoading ? (
                <div className="py-16 text-center">
                  <Loader2 size={36} className="animate-spin text-amber-500 mx-auto mb-3" />
                  <p className="text-gray-400">جاري تحميل تفاصيل الطلب...</p>
                </div>
              ) : detailsOrder ? (
                <>
                  {/* حالة الطلب */}
                  {(() => {
                    const st = getStatusInfo(detailsOrder.status);
                    const StIcon = st.icon;
                    return (
                      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${st.bg} ${st.color} mb-5`}>
                        <StIcon size={15} />
                        {st.text}
                      </div>
                    );
                  })()}

                  {/* بيانات العميل */}
                  <div className="bg-deep/60 border border-line rounded-2xl p-4 space-y-2.5 mb-5">
                    <div className="flex items-center gap-3 text-sm">
                      <User size={16} className="text-amber-500 shrink-0" />
                      <span className="text-gray-400">العميل:</span>
                      <span className="text-body font-medium">{detailsOrder.customer_name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Phone size={16} className="text-amber-500 shrink-0" />
                      <span className="text-gray-400">الهاتف:</span>
                      <span className="text-body font-medium" dir="ltr">{detailsOrder.customer_phone}</span>
                    </div>
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin size={16} className="text-amber-500 shrink-0 mt-0.5" />
                      <span className="text-gray-400 shrink-0">العنوان:</span>
                      <span className="text-body font-medium leading-relaxed">{detailsOrder.customer_address || "—"}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Clock size={16} className="text-amber-500 shrink-0" />
                      <span className="text-gray-400">التاريخ:</span>
                      <span className="text-body font-medium">{formatDate(detailsOrder.created_at)}</span>
                    </div>
                  </div>

                  {/* المنتجات المطلوبة */}
                  <h4 className="font-bold text-body mb-3 flex items-center gap-2">
                    <Package size={17} className="text-amber-500" />
                    المنتجات المطلوبة
                  </h4>

                  {detailsOrder.items && detailsOrder.items.length > 0 ? (
                    <div className="space-y-3 mb-5">
                      {detailsOrder.items.map((item: any, idx: number) => (
                        <div key={item.id || idx} className="flex items-center gap-3 bg-deep/60 border border-line rounded-2xl p-3">
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-hover-soft border border-line shrink-0 flex items-center justify-center">
                            {item.products?.image ? (
                              <img src={item.products.image} alt={item.products?.name || "منتج"} className="w-full h-full object-cover" />
                            ) : (
                              <Package size={24} className="text-gray-600" />
                            )}
                          </div>
                          <div className="grow min-w-0">
                            <p className="font-bold text-body text-sm truncate">
                              {item.products?.name || "منتج محذوف"}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {Number(item.price).toLocaleString()} ج.م × {item.quantity}
                            </p>
                          </div>
                          <div className="text-left shrink-0">
                            <p className="font-black text-amber-400 text-sm">
                              {Number(item.price * item.quantity).toLocaleString()} ج.م
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-500 text-sm mb-5 border border-dashed border-line rounded-2xl">
                      لا توجد تفاصيل منتجات مسجلة لهذا الطلب
                    </div>
                  )}

                  {/* الإجمالي */}
                  <div className="border-t border-line pt-4 mt-2 flex justify-between items-center">
                    <span className="font-bold text-body">الإجمالي النهائي</span>
                    <span className="font-black text-2xl text-amber-400">
                      {Number(detailsOrder.total || 0).toLocaleString()} ج.م
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-left">الشحن: مجاني</p>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
