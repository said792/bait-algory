"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import {
  ChevronLeft,
  MapPin,
  Phone,
  User,
  ShoppingBag,
  Truck,
  CreditCard,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState("");

  const [shippingInfo, setShippingInfo] = useState({
    name: "",
    phone: "",
    address: "",
  });

  // سلة فاضية
  if (items.length === 0) {
    return (
      <>
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .fade-in { animation: fadeInUp 0.5s ease-out forwards; }
        `}</style>

        <main className="min-h-screen bg-[#0f172a] pt-20 sm:pt-24 md:pt-28 pb-16 sm:pb-20 flex items-center justify-center px-4">
          <div className="text-center fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/10 text-amber-500 mb-5 sm:mb-6">
              <ShoppingBag size={32} className="sm:w-10 sm:h-10" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">
              سلة المشتريات فارغة
            </h1>
            <p className="text-gray-400 text-sm mb-6">
              أضف بعض المنتجات أولاً ثم عد لإتمام الطلب
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl sm:rounded-2xl transition text-sm sm:text-base touch-manipulation active:scale-95"
            >
              <ShoppingBag size={18} />
              تصفح المنتجات
            </Link>
          </div>
        </main>
      </>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const orderData = {
      customer_name: shippingInfo.name,
      customer_phone: shippingInfo.phone,
      customer_address: shippingInfo.address,
      notes: notes || null,
      total: getTotalPrice(),
      items: items,
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        clearCart();
        toast.success("تم تأكيد طلبك بنجاح! 🎉", {
          style: {
            background: "#1e293b",
            color: "#fff",
            border: "1px solid #10b981",
          },
          duration: 3000,
        });
        router.push("/checkout/success");
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.error || "حدث خطأ أثناء معالجة الطلب", {
          style: {
            background: "#1e293b",
            color: "#fff",
            border: "1px solid #ef4444",
          },
        });
      }
    } catch {
      toast.error("خطأ في الاتصال بالخادم، تحقق من الإنترنت", {
        style: {
          background: "#1e293b",
          color: "#fff",
          border: "1px solid #ef4444",
        },
      });
    }

    setLoading(false);
  };

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in { animation: fadeInUp 0.5s ease-out forwards; }
        .delay-1 { animation-delay: 0.1s; opacity: 0; }
        .delay-2 { animation-delay: 0.2s; opacity: 0; }

        .order-scroll::-webkit-scrollbar { width: 4px; }
        .order-scroll::-webkit-scrollbar-track { background: transparent; }
        .order-scroll::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 4px; }

        @keyframes shine {
          100% { transform: translateX(100%) skewX(12deg); }
        }
        .animate-shine { animation: shine 0.8s ease-in-out; }
      `}</style>

      <main className="min-h-screen bg-[#0f172a] pt-20 sm:pt-24 md:pt-28 pb-16 sm:pb-20">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl">
          {/* ═══ العنوان ورابط العودة ═══ */}
          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 md:mb-10 fade-in">
            <Link
              href="/cart"
              className="p-2.5 sm:p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition group touch-manipulation"
            >
              <ChevronLeft
                className="text-gray-400 group-hover:text-white transition"
                size={20}
              />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">
                إتمام الطلب
              </h1>
              <p className="text-gray-400 text-xs sm:text-sm">
                يرجى إكمال بيانات التوصيل بدقة
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {/* ═══════ نموذج البيانات ═══════ */}
            <div className="lg:col-span-2 fade-in delay-1">
              <div className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl">
                {/* عنوان القسم */}
                <div className="flex items-center gap-3 mb-5 sm:mb-6 pb-3 sm:pb-4 border-b border-white/10">
                  <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                    <Truck size={18} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg md:text-xl font-bold text-white">
                      بيانات الشحن والتواصل
                    </h2>
                    <p className="text-[10px] sm:text-xs text-gray-500">
                      هذه البيانات ستستخدم لتوصيل طلبك
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  {/* حقل الاسم */}
                  <div>
                    <label className="block text-gray-400 text-xs sm:text-sm mb-1.5 sm:mb-2 font-medium">
                      الاسم بالكامل <span className="text-red-400">*</span>
                    </label>
                    <div className="relative group">
                      <User className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-amber-500 transition pointer-events-none" size={17} />
                      <input
                        type="text"
                        required
                        value={shippingInfo.name}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, name: e.target.value })
                        }
                        className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 pr-11 text-white text-sm sm:text-base placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all duration-300"
                        placeholder="مثال: محمد أحمد علي"
                      />
                    </div>
                  </div>

                  {/* حقل الهاتف */}
                  <div>
                    <label className="block text-gray-400 text-xs sm:text-sm mb-1.5 sm:mb-2 font-medium">
                      رقم الهاتف <span className="text-red-400">*</span>
                    </label>
                    <div className="relative group">
                      <Phone className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-amber-500 transition pointer-events-none" size={17} />
                      <input
                        type="tel"
                        required
                        value={shippingInfo.phone}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, phone: e.target.value })
                        }
                        dir="ltr"
                        className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 pr-11 text-white text-sm sm:text-base placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all duration-300 text-right"
                        placeholder="01xxxxxxxxx"
                      />
                    </div>
                  </div>

                  {/* حقل العنوان */}
                  <div>
                    <label className="block text-gray-400 text-xs sm:text-sm mb-1.5 sm:mb-2 font-medium">
                      العنوان بالتفصيل <span className="text-red-400">*</span>
                    </label>
                    <div className="relative group">
                      <MapPin className="absolute right-3.5 top-3.5 text-gray-500 group-focus-within:text-amber-500 transition pointer-events-none" size={17} />
                      <textarea
                        required
                        rows={3}
                        value={shippingInfo.address}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, address: e.target.value })
                        }
                        className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 pr-11 text-white text-sm sm:text-base placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all duration-300 resize-none"
                        placeholder="المحافظة، المدينة، المنطقة، اسم الشارع، رقم المبنى..."
                      />
                    </div>
                  </div>

                  {/* حقل ملاحظات (اختياري) */}
                  <div>
                    <label className="block text-gray-400 text-xs sm:text-sm mb-1.5 sm:mb-2 font-medium">
                      ملاحظات إضافية{" "}
                      <span className="text-gray-600">(اختياري)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all duration-300 resize-none"
                      placeholder="مثال: توصيل بعد الساعة 5 مساءً، أو اتصل قبل التوصيل..."
                    />
                  </div>

                  {/* تحذير */}
                  <div className="flex items-start gap-2.5 p-3 sm:p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl sm:rounded-2xl">
                    <AlertCircle
                      size={16}
                      className="text-amber-500 shrink-0 mt-0.5"
                    />
                    <p className="text-[11px] sm:text-xs text-amber-400/80 leading-relaxed">
                      تأكد من صحة البيانات قبل التأكيد. سيتواصل فريقنا معك
                      على الرقم المُدخل لتأكيد الطلب.
                    </p>
                  </div>

                  {/* زر الإرسال */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full relative overflow-hidden bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex justify-center items-center gap-2 text-sm sm:text-base touch-manipulation active:scale-[0.98]"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full" />
                        جاري معالجة الطلب...
                      </span>
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        <span>تأكيد الطلب</span>
                        <span className="text-amber-200/80 font-normal text-xs sm:text-sm bg-white/10 px-2 py-0.5 rounded-full">
                          {getTotalPrice()} ج.م
                        </span>
                        <div className="absolute inset-0 -translate-x-full group-hover:animate-shine bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 pointer-events-none" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* ═══════ ملخص الطلب ═══════ */}
            <div className="lg:col-span-1 fade-in delay-2">
              <div className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:sticky lg:top-24 shadow-2xl">
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-white mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-white/10 flex items-center gap-2">
                  <ShoppingBag size={18} className="text-amber-500" />
                  ملخص الطلب
                </h2>

                {/* قائمة المنتجات */}
                <div className="space-y-2.5 sm:space-y-3 max-h-[320px] sm:max-h-[400px] overflow-y-auto order-scroll mb-4 sm:mb-6 pl-1">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-[#0b1120] rounded-xl border border-white/5"
                    >
                      <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#1e293b] rounded-lg border border-white/10 overflow-hidden shrink-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            <ShoppingBag size={16} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-xs sm:text-sm line-clamp-1">
                          {item.name}
                        </p>
                        <p className="text-gray-500 text-[10px] sm:text-xs mt-0.5">
                          الكمية: {item.quantity}
                        </p>
                      </div>
                      <div className="font-bold text-amber-400 text-xs sm:text-sm whitespace-nowrap shrink-0 self-center">
                        {(item.price * item.quantity).toLocaleString()} ج.م
                      </div>
                    </div>
                  ))}
                </div>

                {/* التفاصيل المالية */}
                <div className="space-y-2.5 sm:space-y-3 pt-3 sm:pt-4 border-t border-white/10">
                  <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                    <span>عدد الأصناف</span>
                    <span className="text-white font-medium">{items.length}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                    <span>إجمالي القطع</span>
                    <span className="text-white font-medium">{totalItems}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                    <span>الشحن</span>
                    <span className="text-emerald-400 font-medium">مجاني</span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="flex justify-between items-end">
                    <span className="text-gray-300 font-medium text-sm sm:text-base">
                      المجموع الكلي
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-amber-400">
                      {getTotalPrice().toLocaleString()} ج.م
                    </span>
                  </div>
                </div>

                {/* طريقة الدفع */}
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl sm:rounded-2xl flex items-center gap-2.5 sm:gap-3">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                    <CreditCard size={16} className="sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <p className="text-amber-200 font-bold text-xs sm:text-sm">
                      الدفع عند الاستلام
                    </p>
                    <p className="text-amber-400/60 text-[10px] sm:text-xs">
                      لن يتم خصم أي مبالغ الآن
                    </p>
                  </div>
                </div>

                {/* رابط تعديل السلة */}
                <Link
                  href="/cart"
                  className="block mt-4 sm:mt-5 text-center text-xs sm:text-sm text-gray-400 hover:text-amber-400 font-medium transition py-2 border border-white/10 rounded-xl sm:rounded-2xl hover:border-amber-500/20 touch-manipulation"
                >
                  تعديل سلة المشتريات
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}