"use client";

import Link from "next/link";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ChevronLeft,
  ArrowLeft,
} from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotalPrice } = useCart();

  const totalAmount = getTotalPrice();
  const totalPieces = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleRemove = (id: string, name: string) => {
    removeItem(id);
    toast(`تم حذف "${name}" من السلة`, {
      icon: "🗑️",
      style: {
        background: "#1e293b",
        color: "#fff",
        border: "1px solid #ef4444",
      },
    });
  };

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
          <div className="text-center max-w-md fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/10 text-amber-500 mb-5 sm:mb-6">
              <ShoppingBag size={32} className="sm:w-10 sm:h-10" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">
              سلة المشتريات فارغة
            </h1>
            <p className="text-gray-400 text-sm mb-6 sm:mb-8 leading-relaxed">
              لم تقم بإضافة أي منتجات بعد. ابدأ الآن وتسوق من تشكيلتنا
              الفاخرة.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] text-sm sm:text-base touch-manipulation active:scale-95"
            >
              <ShoppingBag size={18} />
              تصفح المنتجات
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in { animation: fadeInUp 0.5s ease-out forwards; }
        .delay-1 { animation-delay: 0.1s; opacity: 0; }
        .delay-2 { animation-delay: 0.2s; opacity: 0; }

        .cart-scroll::-webkit-scrollbar { width: 4px; }
        .cart-scroll::-webkit-scrollbar-track { background: transparent; }
        .cart-scroll::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 4px; }
      `}</style>

      <main className="min-h-screen bg-[#0f172a] pt-20 sm:pt-24 md:pt-28 pb-16 sm:pb-20">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl">
          {/* ═══ رأس الصفحة ═══ */}
          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 fade-in">
            <Link
              href="/"
              className="p-2.5 sm:p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition group touch-manipulation"
            >
              <ArrowLeft
                className="text-gray-400 group-hover:text-white transition"
                size={20}
              />
            </Link>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">
                سلة المشتريات
              </h1>
              <p className="text-gray-400 text-xs sm:text-sm">
                {items.length} منتج — {totalPieces} قطعة
              </p>
            </div>
            {/* زر مسح الكل — ديسكتوب */}
            <button
              onClick={() => {
                items.forEach((item) => removeItem(item.id));
                toast("تم مسح السلة بالكامل", {
                  icon: "🗑️",
                  style: {
                    background: "#1e293b",
                    color: "#fff",
                    border: "1px solid #ef4444",
                  },
                });
              }}
              className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-3 py-2 rounded-xl border border-red-500/20 transition touch-manipulation"
            >
              <Trash2 size={14} />
              مسح الكل
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {/* ═══════ قائمة المنتجات ═══════ */}
            <div className="lg:col-span-2 space-y-3 sm:space-y-4 fade-in delay-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-5 hover:border-white/20 transition-all duration-300 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 md:gap-6">
                    {/* صورة المنتج */}
                    <Link
                      href={`/products/${item.id}`}
                      className="w-full sm:w-24 md:w-28 h-36 sm:h-24 md:h-28 bg-[#0b1120] rounded-xl sm:rounded-2xl overflow-hidden relative shrink-0 border border-white/5"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
                          draggable="false"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <ShoppingBag size={24} />
                        </div>
                      )}
                    </Link>

                    {/* تفاصيل المنتج */}
                    <div className="flex-1 w-full text-center sm:text-right min-w-0">
                      <Link href={`/products/${item.id}`}>
                        <h3 className="text-sm sm:text-base md:text-lg font-bold text-white mb-1 line-clamp-1 hover:text-amber-400 transition">
                          {item.name}
                        </h3>
                      </Link>

                      {/* السعر */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2">
                        <span className="text-amber-400 font-bold text-base sm:text-lg">
                          {Number(item.price).toLocaleString()} ج.م
                        </span>
                      </div>

                      {/* المجموع الفرعي — مخفي على الموبايل، يظهر على ديسكتوب */}
                      <p className="hidden sm:block text-xs text-gray-500 mt-1">
                        المجموع:{" "}
                        <span className="text-gray-300 font-medium">
                          {(Number(item.price) * item.quantity).toLocaleString()} ج.م
                        </span>
                      </p>
                    </div>

                    {/* تحكم الكمية + حذف — صف واحد على ديسكتوب */}
                    <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center sm:justify-end shrink-0">
                      {/* تحكم الكمية */}
                      <div className="flex items-center bg-[#0b1120] p-1 sm:p-1.5 rounded-xl border border-white/5">
                        <button
                          onClick={() =>
                            item.quantity > 1
                              ? updateQuantity(item.id, item.quantity - 1)
                              : handleRemove(item.id, item.name)
                          }
                          className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-white/5 hover:bg-red-500 hover:text-white text-gray-400 transition touch-manipulation active:scale-90"
                          aria-label="تقليل الكمية"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 size={14} />
                          ) : (
                            <Minus size={14} />
                          )}
                        </button>
                        <span className="w-8 sm:w-10 text-center font-bold text-white text-sm sm:text-base">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-white/5 hover:bg-amber-500 hover:text-white text-gray-400 transition touch-manipulation active:scale-90"
                          aria-label="زيادة الكمية"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* زر حذف — ديسكتوب فقط */}
                      <button
                        onClick={() => handleRemove(item.id, item.name)}
                        className="hidden sm:flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 border border-transparent hover:border-red-500/30 touch-manipulation"
                        aria-label="حذف المنتج"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* المجموع الفرعي — يظهر على الموبايل فقط */}
                  <div className="sm:hidden flex justify-between items-center mt-2.5 pt-2.5 border-t border-white/5">
                    <span className="text-xs text-gray-500">المجموع الفرعي</span>
                    <span className="text-sm font-bold text-amber-400">
                      {(Number(item.price) * item.quantity).toLocaleString()} ج.م
                    </span>
                  </div>
                </div>
              ))}

              {/* زر مسح الكل — موبايل فقط */}
              <button
                onClick={() => {
                  items.forEach((item) => removeItem(item.id));
                  toast("تم مسح السلة بالكامل", {
                    icon: "🗑️",
                    style: {
                      background: "#1e293b",
                      color: "#fff",
                      border: "1px solid #ef4444",
                    },
                  });
                }}
                className="sm:hidden flex items-center justify-center gap-1.5 w-full py-3 text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/20 transition touch-manipulation"
              >
                <Trash2 size={14} />
                مسح جميع المنتجات من السلة
              </button>
            </div>

            {/* ═══════ ملخص الطلب ═══════ */}
            <div className="lg:col-span-1 fade-in delay-2">
              <div className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 lg:sticky lg:top-24 shadow-2xl">
                <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-white/10">
                  ملخص الطلب
                </h2>

                <div className="space-y-2.5 sm:space-y-3 mb-4 sm:mb-6">
                  <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                    <span>عدد الأصناف</span>
                    <span className="text-white font-medium">{items.length}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                    <span>إجمالي القطع</span>
                    <span className="text-white font-medium">{totalPieces}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                    <span>رسوم الشحن</span>
                    <span className="text-emerald-400 font-medium">مجاني</span>
                  </div>
                </div>

                <div className="flex justify-between items-end mb-5 sm:mb-6 pt-3 sm:pt-4 border-t border-white/10">
                  <span className="text-gray-300 font-medium text-sm sm:text-base">
                    المجموع الكلي
                  </span>
                  <span className="text-2xl sm:text-3xl md:text-4xl font-black text-amber-400">
                    {totalAmount.toLocaleString()}{" "}
                    <span className="text-xs sm:text-sm font-normal text-white/40">
                      ج.م
                    </span>
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="group flex items-center justify-center gap-2 w-full px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] text-sm sm:text-base touch-manipulation active:scale-[0.98]"
                >
                  <span>إتمام الطلب</span>
                  <ChevronLeft
                    size={18}
                    className="group-hover:-translate-x-1 transition"
                  />
                </Link>

                <div className="flex flex-col gap-2 mt-4 sm:mt-5">
                  <Link
                    href="/products"
                    className="text-center text-xs sm:text-sm text-gray-400 hover:text-amber-400 font-medium transition py-2 border border-white/10 rounded-xl hover:border-amber-500/20 touch-manipulation"
                  >
                    متابعة التسوق
                  </Link>
                </div>

                <p className="text-center text-[10px] sm:text-xs text-gray-600 mt-3 sm:mt-4">
                  الدفع عند الاستلام — لن يتم خصم أي مبالغ الآن
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}