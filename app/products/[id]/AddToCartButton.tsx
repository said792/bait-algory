"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import { ShoppingCart, Eye } from "lucide-react";

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  // ✅ نستخدم addItem — ليس addToCart
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // منع الرابط من التنقل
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

  // حساب نسبة الخصم
  const discountPercent =
    product.old_price && product.old_price > product.price
      ? Math.round(
          ((product.old_price - product.price) / product.old_price) * 100
        )
      : 0;

  // مصدر الصورة
  const imageSrc = product.image || product.images?.[0] || "/placeholder.png";
  const imageAlt = product.title || product.name || "منتج";

  return (
    <Link
      href={`/products/${product.id}`}
      className="block group h-full"
      draggable="false"
    >
      <div className="glass-card rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden h-full flex flex-col bg-white/[0.03] border border-white/[0.06] transition-all duration-400 hover:bg-white/[0.07] hover:border-amber-500/30 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-8px_rgba(0,0,0,0.5)]">
        {/* ═══════ الصورة ═══════ */}
        <div className="relative overflow-hidden aspect-[4/5] sm:aspect-[3/4]">
          <img
            src={imageSrc}
            alt={imageAlt}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
            draggable="false"
          />

          {/* شارة الخصم */}
          {discountPercent > 0 && (
            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-500 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full z-10 shadow-lg">
              {discountPercent}% خصم
            </div>
          )}

          {/* شارة نفذت الكمية */}
          {!product.in_stock && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
              <span className="bg-gray-800 text-gray-300 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl border border-gray-600">
                نفذت الكمية
              </span>
            </div>
          )}

          {/* Overlay مع الأزرار — يظهر دائماً على الموبايل، بالـ hover على ديسكتوب */}
          <div className="product-overlay absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:justify-center sm:p-4 gap-2">
            {/* زر عرض التفاصيل */}
            <span className="flex items-center justify-center gap-1.5 bg-white/90 text-black px-4 py-2 rounded-full font-bold text-xs sm:text-sm pointer-events-none sm:pointer-events-auto">
              <Eye size={14} />
              عرض التفاصيل
            </span>

            {/* زر الإضافة للسلة */}
            <button
              onClick={handleAddToCart}
              disabled={!product.in_stock}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 touch-manipulation active:scale-95 ${
                product.in_stock
                  ? "bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/30"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              <ShoppingCart size={14} />
              {product.in_stock ? "أضف للسلة" : "غير متوفر"}
            </button>
          </div>
        </div>

        {/* ═══════ تفاصيل المنتج ═══════ */}
        <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col">
          {/* اسم المنتج */}
          <h3 className="text-xs sm:text-sm lg:text-base font-bold text-white mb-1.5 sm:mb-2 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] leading-relaxed">
            {product.title || product.name}
          </h3>

          {/* القسم */}
          {product.categories?.name && (
            <span className="text-[10px] sm:text-xs text-amber-500/70 font-medium mb-2">
              {product.categories.name}
            </span>
          )}

          {/* الأسعار */}
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 mt-auto pt-2 border-t border-white/5">
            {product.old_price && product.old_price > product.price && (
              <span className="text-gray-500 line-through text-[10px] sm:text-xs decoration-red-500/50">
                {product.old_price} ج.م
              </span>
            )}
            <span className="text-amber-400 font-bold text-sm sm:text-base lg:text-lg">
              {product.price} ج.م
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}