"use client";

// app/products/view/page.tsx — صفحة تفاصيل المنتج (تعمل بدون سيرفر عبر query param)
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase/client";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import {
  ArrowRight, Package, Minus, Plus, ShoppingCart, Loader2, Check,
} from "lucide-react";

function ProductViewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  const { addItem } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      if (!id) {
        setError("لم يتم تحديد المنتج");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        setError("المنتج غير موجود");
      } else {
        setProduct(data);
        const imgs = data.images && data.images.length > 0 ? data.images : [data.image];
        setActiveImage(imgs[0] || null);
      }
      setLoading(false);
    }
    fetchProduct();
  }, [id]);

  const handleAdd = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.title || product.name,
      price: product.discount_price ? Number(product.discount_price) : Number(product.price),
      quantity: qty,
      image: activeImage || product.image,
    });
    setAdded(true);
    toast.success("تمت الإضافة إلى السلة");
    setTimeout(() => setAdded(false), 2000);
  };

  const images = product
    ? (product.images && product.images.length > 0 ? product.images : [product.image]).filter(Boolean)
    : [];

  if (loading) {
    return (
      <main className="min-h-screen bg-base pt-28 pb-20">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <Loader2 size={44} className="animate-spin text-amber-500 mx-auto mb-4" />
            <p className="text-dim">جاري تحميل المنتج...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-base pt-28 pb-20">
        <Header />
        <div className="flex items-center justify-center py-32 px-4">
          <div className="text-center">
            <Package size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-body font-bold text-lg mb-6">{error || "المنتج غير موجود"}</p>
            <button
              onClick={() => router.push("/products")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition"
            >
              <ArrowRight size={18} />
              العودة للمنتجات
            </button>
          </div>
        </div>
      </main>
    );
  }

  const hasDiscount = product.discount_price && Number(product.discount_price) < Number(product.price);

  return (
    <main className="min-h-screen bg-base pt-28 pb-20">
      <Header />
      <div className="container mx-auto px-4 max-w-6xl">

        {/* رابط العودة */}
        <button
          onClick={() => router.push("/products")}
          className="inline-flex items-center gap-2 text-dim hover:text-accent transition mb-8 text-sm font-medium"
        >
          <ArrowRight size={18} />
          العودة للمنتجات
        </button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">

          {/* الصور */}
          <div>
            <div className="relative rounded-3xl overflow-hidden border border-line bg-deep aspect-4/5">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.title || product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-700">
                  <Package size={64} />
                </div>
              )}
              {hasDiscount && (
                <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  خصم {Math.round((1 - Number(product.discount_price) / Number(product.price)) * 100)}%
                </span>
              )}
            </div>

            {/* صور مصغرة */}
            {images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                {images.map((img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                      activeImage === img ? "border-amber-500" : "border-line opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* البيانات */}
          <div>
            {product.category && (
              <span className="inline-block text-xs font-bold text-amber-500/90 bg-amber-500/10 px-3 py-1 rounded-full mb-4 tracking-wider">
                {product.category}
              </span>
            )}

            <h1 className="text-3xl lg:text-4xl font-black text-body mb-4 leading-tight">
              {product.title || product.name}
            </h1>

            {/* السعر */}
            <div className="flex items-end gap-3 mb-6">
              {hasDiscount ? (
                <>
                  <span className="text-3xl lg:text-4xl font-black text-amber-400">
                    {Number(product.discount_price).toLocaleString()} ج.م
                  </span>
                  <span className="text-lg text-gray-500 line-through mb-1">
                    {Number(product.price).toLocaleString()} ج.م
                  </span>
                </>
              ) : (
                <span className="text-3xl lg:text-4xl font-black text-amber-400">
                  {Number(product.price).toLocaleString()} ج.م
                </span>
              )}
            </div>

            {/* الوصف */}
            {product.description && (
              <div className="bg-raised/50 border border-line rounded-2xl p-5 mb-6">
                <h3 className="font-bold text-body mb-2">وصف المنتج</h3>
                <p className="text-dim leading-relaxed whitespace-pre-line">{product.description}</p>
              </div>
            )}

            {/* حالة المخزون */}
            {typeof product.quantity === "number" && (
              <p className={`text-sm font-medium mb-6 ${product.quantity > 0 ? "text-green-500" : "text-red-500"}`}>
                {product.quantity > 0
                  ? `متوفر في المخزون (${product.quantity} قطعة)`
                  : "غير متوفر حالياً"}
              </p>
            )}

            {/* الكمية + الإضافة للسلة */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center border border-line rounded-2xl bg-deep overflow-hidden shrink-0">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-4 hover:bg-hover text-dim transition"
                  aria-label="تقليل الكمية"
                >
                  <Minus size={18} />
                </button>
                <span className="w-12 text-center font-black text-body text-lg">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="p-4 hover:bg-hover text-dim transition"
                  aria-label="زيادة الكمية"
                >
                  <Plus size={18} />
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={typeof product.quantity === "number" && product.quantity <= 0}
                className={`grow flex items-center justify-center gap-2 px-8 py-4 font-bold rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                  added
                    ? "bg-green-600 text-white"
                    : "bg-linear-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)]"
                }`}
              >
                {added ? (
                  <>
                    <Check size={20} />
                    تمت الإضافة
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} />
                    إضافة إلى السلة
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductViewPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-base flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-amber-500" />
      </main>
    }>
      <ProductViewContent />
    </Suspense>
  );
}
