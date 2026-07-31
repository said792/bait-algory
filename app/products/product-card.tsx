"use client";

import Link from "next/link";
import { ShoppingCart, Eye } from "lucide-react";
import { useCart } from "@/store/cart";
import { toast } from "sonner";

// نستخدم any عشان البيانات تجي من Supabase بأشكال مختلفة
interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  // ✅ addItem — ليست addToCart
  const { addItem } = useCart();

  // صورة المنتج
  const displayImage =
    product.images?.[0] || product.image || "/placeholder.png";

  // اسم المنتج
  const displayName = product.title || product.name || "منتج";

  // اسم القسم (يجي كـ object من الـ join أو كـ string عادي)
  const categoryName =
    product.categories?.name || product.category || null;

  // حساب السعر المعروض والخصم
  // يدعم الحقول المختلفة: old_price أو discount_price
  const currentPrice = product.price;
  const oldPrice = product.old_price || product.discount_price || null;
  const hasDiscount = oldPrice && oldPrice > currentPrice;
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - currentPrice) / oldPrice) * 100)
    : 0;

  // ✅ دالة إضافة للسلة
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product.in_stock) {
      toast.error("عذراً، هذا المنتج غير متوفر حالياً", {
        style: {
          background: "#1e293b",
          color: "#fff",
          border: "1px solid #ef4444",
        },
      });
      return;
    }

    addItem({
      id: product.id,
      name: product.name || product.title,
      price: product.price,
      quantity: 1,
      image: product.image || product.images?.[0],
    });

    toast.success("تمت الإضافة للسلة ✅", {
      style: {
        background: "#1e293b",
        color: "#fff",
        border: "1px solid #f59e0b",
      },
      icon: "🛍️",
    });
  };

  return (
    <Link
      href={`/products/${product.id}`}
      className="group block h-full"
      draggable="false"
    >
      <div className="relative bg-white/[0.03] border border-white/[0.06] rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden hover:-translate-y-1.5 transition-all duration-500 hover:shadow-2xl hover:shadow-amber-500/10 hover:bg-white/[0.06] hover:border-amber-500/30 h-full flex flex-col">
        {/* ═══════ الصورة ═══════ */}
        <div className="relative overflow-hidden aspect-[4/5] sm:aspect-[3/4] bg-[#0b1120]">
          <img
            src={displayImage}
            alt={displayName}
            className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
            loading="lazy"
            draggable="false"
          />

          {/* تدرج سفلي دائم */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-transparent opacity-60 group-hover:opacity-80 transition duration-300 pointer-events-none" />

          {/* شارة الخصم */}
          {hasDiscount && (
            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-500 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full z-10 shadow-lg">
              -{discountPercent}%
            </div>
          )}

          {/* شارة نفذت الكمية */}
          {!product.in_stock && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
              <span className="bg-gray-800/90 text-gray-300 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl border border-gray-600">
                نفذت الكمية
              </span>
            </div>
          )}

          {/* ═══════ الأزرار العائمة ═══════ */}
          {/* على الموبايل: تظهر دائماً في الأسفل */}
          {/* على ديسكتوب: تظهر بـ hover في المنتصف */}
          <div className="absolute inset-0 z-20 flex flex-col justify-end p-2.5 sm:justify-center sm:p-4 gap-2 pointer-events-none">
            {/* زر الإضافة للسلة */}
            <button
              onClick={handleAddToCart}
              disabled={!product.in_stock}
              className={`pointer-events-auto flex items-center justify-center gap-1.5 w-full sm:w-auto sm:px-5 sm:py-2.5 py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 touch-manipulation active:scale-95 ${
                product.in_stock
                  ? "bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/30"
                  : "bg-gray-700/80 text-gray-400 cursor-not-allowed"
              }`}
            >
              <ShoppingCart size={15} className="sm:hidden" />
              <ShoppingCart size={18} className="hidden sm:block" />
              <span className="sm:hidden">أضف للسلة</span>
            </button>

            {/* زر التفاصيل — مخفي على الموبايل (الضغط على الكرت كله يكفي) */}
            <button className="pointer-events-auto hidden sm:flex items-center justify-center gap-1.5 w-auto px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold text-sm hover:bg-white/20 transition-all duration-200 shadow-lg opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 delay-75">
              <Eye size={18} />
              عرض التفاصيل
            </button>
          </div>
        </div>

        {/* ═══════ معلومات المنتج ═══════ */}
        <div className="p-3 sm:p-4 lg:p-5 flex flex-col grow">
          {/* القسم */}
          {categoryName && (
            <span className="text-[10px] sm:text-xs font-bold text-amber-500/70 mb-1.5 sm:mb-2 tracking-wider">
              {categoryName}
            </span>
          )}

          {/* الاسم */}
          <h3 className="text-xs sm:text-sm lg:text-base font-bold text-white mb-1.5 sm:mb-2 leading-relaxed line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] group-hover:text-amber-400 transition">
            {displayName}
          </h3>

          {/* الأسعار */}
          <div className="mt-auto flex flex-wrap items-center gap-1.5 sm:gap-2 pt-3 sm:pt-4 border-t border-white/5">
            {hasDiscount && (
              <span className="text-[10px] sm:text-xs text-gray-500 line-through decoration-red-500/50 font-medium">
                {oldPrice.toLocaleString()} ج.م
              </span>
            )}
            <span className="text-sm sm:text-base lg:text-xl font-black text-amber-400">
              {currentPrice.toLocaleString()}{" "}
              <span className="text-[10px] sm:text-xs font-normal text-white/40">
                ج.م
              </span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}