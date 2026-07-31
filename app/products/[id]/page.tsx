import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import AddToCartButton from "./AddToCartButton";
import Link from "next/link";
import {
  ChevronLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  PackageX,
  CheckCircle,
} from "lucide-react";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select(
      `
      *,
      categories (
        id,
        name
      )
    `
    )
    .eq("id", id)
    .single();

  if (error || !product) {
    notFound();
  }

  // تجهيز البيانات
  const images = product.images?.length
    ? product.images
    : product.image
    ? [product.image]
    : [];

  const oldPrice = product.old_price || product.discount_price || null;
  const hasDiscount = oldPrice && oldPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - product.price) / oldPrice) * 100)
    : 0;

  return (
    <>
      {/* ✅ <style> عادية — مش <style jsx> */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .delay-1 { animation-delay: 0.1s; opacity: 0; }
        .delay-2 { animation-delay: 0.2s; opacity: 0; }
        .delay-3 { animation-delay: 0.3s; opacity: 0; }
        img { outline: none; }
        .thumb-scroll::-webkit-scrollbar { height: 4px; }
        .thumb-scroll::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
          border-radius: 2px;
        }
        .thumb-scroll::-webkit-scrollbar-thumb {
          background: rgba(245,158,11,0.3);
          border-radius: 2px;
        }
      `}</style>

      <div className="min-h-screen bg-[#0f172a] pt-20 sm:pt-24 pb-16 sm:pb-20">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl">
          {/* رابط العودة */}
          <div className="fade-in-up mb-6 sm:mb-8">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-gray-400 hover:text-amber-400 transition group text-sm"
            >
              <ChevronLeft
                size={18}
                className="group-hover:-translate-x-1 transition"
              />
              <span>العودة للمنتجات</span>
            </Link>
          </div>

          {/* المحتوى الرئيسي */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            {/* ═══ عمود الصور ═══ */}
            <div className="fade-in-up delay-1">
              {/* الصورة الرئيسية */}
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#1e293b] border border-white/[0.06] aspect-square sm:aspect-[4/3]">
                {images.length > 0 ? (
                  <img
                    src={images[0]}
                    alt={product.title || product.name}
                    className="w-full h-full object-cover"
                    id="main-product-image"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 gap-3">
                    <PackageX size={48} className="opacity-40" />
                    <span className="text-sm">لا توجد صورة متاحة</span>
                  </div>
                )}

                {discountPercent > 0 && (
                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-red-500 text-white text-xs sm:text-sm font-bold px-3 py-1 sm:px-4 sm:py-1.5 rounded-full shadow-lg z-10">
                    -{discountPercent}%
                  </div>
                )}
              </div>

              {/* معرض الصور الثانوية */}
              {images.length > 1 && (
                <div className="mt-3 sm:mt-4 flex gap-2 sm:gap-3 overflow-x-auto thumb-scroll pb-2">
                  {images.map((img: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => {
                        const mainImg = document.getElementById(
                          "main-product-image"
                        ) as HTMLImageElement | null;
                        if (mainImg) mainImg.src = img;
                      }}
                      className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all duration-200 touch-manipulation ${
                        index === 0
                          ? "border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                          : "border-white/10 hover:border-white/30 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.title || product.name} - ${index + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ═══ عمود التفاصيل ═══ */}
            <div className="fade-in-up delay-2 flex flex-col">
              {/* القسم */}
              {product.categories?.name && (
                <Link
                  href={`/products?category=${product.categories.id}`}
                  className="inline-block self-start text-[11px] sm:text-xs text-amber-500/80 hover:text-amber-400 font-medium bg-amber-500/10 px-3 py-1 rounded-full mb-3 sm:mb-4 transition"
                >
                  {product.categories.name}
                </Link>
              )}

              {/* اسم المنتج */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight mb-4 sm:mb-6">
                {product.title || product.name}
              </h1>

              {/* الأسعار */}
              <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6 flex-wrap">
                <span className="text-2xl sm:text-3xl md:text-4xl font-black text-amber-400">
                  {product.price.toLocaleString()} ج.م
                </span>
                {hasDiscount && (
                  <span className="text-lg sm:text-xl text-gray-500 line-through decoration-red-500/60">
                    {oldPrice.toLocaleString()} ج.م
                  </span>
                )}
              </div>

              {/* حالة التوفر */}
              <div className="flex items-center gap-2 mb-5 sm:mb-6">
                {product.in_stock ? (
                  <>
                    <CheckCircle size={18} className="text-emerald-400 shrink-0" />
                    <span className="text-emerald-400 font-bold text-sm sm:text-base">
                      متوفر في المخزن
                    </span>
                  </>
                ) : (
                  <>
                    <PackageX size={18} className="text-red-400 shrink-0" />
                    <span className="text-red-400 font-bold text-sm sm:text-base">
                      غير متوفر حالياً
                    </span>
                  </>
                )}
              </div>

              {/* الوصف */}
              {product.description && (
                <div className="mb-6 sm:mb-8">
                  <h3 className="text-white font-bold text-sm sm:text-base mb-2">
                    الوصف
                  </h3>
                  <p className="text-gray-400 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                    {product.description}
                  </p>
                </div>
              )}

              {/* زر الإضافة للسلة */}
              <div className="mt-auto">
                <AddToCartButton product={product} />

                {/* مميزات إضافية */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 sm:mt-6">
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 text-center">
                    <Truck size={18} className="text-amber-500 mx-auto mb-1 sm:mb-1.5" />
                    <span className="text-[10px] sm:text-xs text-gray-400 block">
                      شحن سريع
                    </span>
                  </div>
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 text-center">
                    <ShieldCheck size={18} className="text-amber-500 mx-auto mb-1 sm:mb-1.5" />
                    <span className="text-[10px] sm:text-xs text-gray-400 block">
                      ضمان جودة
                    </span>
                  </div>
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl sm:rounded-2xl p-2.5 sm:p-3 text-center">
                    <RotateCcw size={18} className="text-amber-500 mx-auto mb-1 sm:mb-1.5" />
                    <span className="text-[10px] sm:text-xs text-gray-400 block">
                      استبدال سهل
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}