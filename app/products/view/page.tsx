"use client";

// app/products/view/page.tsx — صفحة تفاصيل المنتج (تعمل بدون سيرفر عبر query param)
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, PackageX, ShoppingCart, CheckCircle, Truck, ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase/client";
import { useCart } from "@/store/cart";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  title?: string;
  description?: string;
  price: number;
  discount_price?: number | null;
  image?: string;
  images?: string[];
  in_stock?: boolean;
  quantity?: number;
}

function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();

  const handleAdd = () => {
    if (!product.in_stock) {
      toast.error("عذراً، هذا المنتج غير متوفر حالياً");
      return;
    }

    addItem({
      id: product.id,
      name: product.name || product.title || "منتج",
      price: product.discount_price ? Number(product.discount_price) : Number(product.price),
      discount_price: product.discount_price || undefined,
      quantity: 1,
      image: product.image || product.images?.[0],
    });

    toast.success("تمت إضافة المنتج للسلة بنجاح", {
      style: { background: "#1e293b", color: "#fff", border: "1px solid #f59e0b" },
      icon: "🛍️",
    });
  };

  return (
    <button
      onClick={handleAdd}
      disabled={!product.in_stock}
      className={`
        group relative w-full sm:w-auto overflow-hidden rounded-xl px-10 py-4 text-lg font-bold tracking-wide
        transition-all duration-300 ease-out
        ${product.in_stock
          ? "bg-linear-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 hover:-translate-y-1 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.5)] text-white border-0"
          : "bg-hover-soft text-dim cursor-not-allowed border border-line"
        }
      `}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {product.in_stock ? (
          <>
            <ShoppingCart className="w-5 h-5 transition-transform group-hover:scale-110" />
            أضف للسلة
          </>
        ) : (
          <>
            <PackageX className="w-5 h-5" />
            نفذت الكمية
          </>
        )}
      </span>
    </button>
  );
}

function ProductViewContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      if (!id) {
        setError("لم يتم تحديد المنتج");
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("id", id)
          .single();

        if (error || !data) {
          setError("المنتج غير موجود");
        } else {
          setProduct(data as Product);
        }
      } catch (err: any) {
        console.error("Error fetching product:", err);
        setError(err?.message || "حدث خطأ أثناء تحميل المنتج");
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  const displayImage = product?.images && product.images.length > 0 ? product.images[0] : product?.image;

  return (
    <main className="min-h-screen bg-base pt-28 pb-20">
      <Header />
      <div className="container mx-auto px-4 max-w-6xl">

        {/* رأس الصفحة */}
        <div className="mb-10">
          <Link href="/products" className="inline-flex items-center gap-2 text-dim hover:text-accent-400 transition mb-4 group">
            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition" />
            <span>العودة للمنتجات</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-32">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500 mx-auto mb-4"></div>
            <p className="text-dim">جاري تحميل المنتج...</p>
          </div>
        ) : error || !product ? (
          <div className="text-center py-32 bg-deep rounded-3xl border border-dashed border-line">
            <PackageX size={56} className="mx-auto text-dim-soft mb-4" />
            <h3 className="text-xl font-bold text-body mb-2">{error || "المنتج غير موجود"}</h3>
            <Link href="/products" className="text-accent-400 hover:text-accent-300 font-medium underline">
              تصفح المنتجات الأخرى
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-start">

            {/* صورة المنتج */}
            <div className="relative rounded-3xl overflow-hidden bg-deep border border-line shadow-2xl">
              <img
                src={displayImage || "/placeholder.png"}
                alt={product.name || product.title}
                className="w-full aspect-4/5 object-cover"
              />
              {product.discount_price ? (
                <span className="absolute top-5 right-5 bg-red-500 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg">
                  خصم خاص
                </span>
              ) : null}
            </div>

            {/* تفاصيل المنتج */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-black text-body leading-snug">
                  {product.title || product.name}
                </h1>
              </div>

              {/* السعر */}
              <div className="flex items-end gap-3">
                {product.discount_price ? (
                  <>
                    <span className="text-2xl text-dim-soft line-through decoration-red-500">
                      {product.price} ج.م
                    </span>
                    <span className="text-4xl font-black text-accent-400">
                      {product.discount_price} ج.م
                    </span>
                  </>
                ) : (
                  <span className="text-4xl font-black text-accent-400">
                    {product.price} ج.م
                  </span>
                )}
              </div>

              {/* حالة التوفر */}
              <div className="flex items-center gap-2">
                {product.in_stock ? (
                  <span className="inline-flex items-center gap-1.5 text-green-400 font-bold">
                    <CheckCircle size={18} />
                    متوفر في المخزن
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-red-400 font-bold">
                    <PackageX size={18} />
                    غير متوفر حالياً
                  </span>
                )}
              </div>

              {/* الوصف */}
              <div className="bg-raised/50 backdrop-blur-md border border-line rounded-2xl p-6">
                <h3 className="text-accent-400 font-bold mb-3">وصف المنتج</h3>
                <p className="text-dim leading-relaxed whitespace-pre-wrap">
                  {product.description || "لا يوجد وصف متاح لهذا المنتج."}
                </p>
              </div>

              {/* زر الإضافة */}
              <div className="flex flex-col sm:flex-row gap-4">
                <AddToCartButton product={product} />
                <Link
                  href="/cart"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-line text-body font-bold hover:bg-hover-soft transition"
                >
                  <ShoppingCart size={18} />
                  عرض السلة
                </Link>
              </div>

              {/* مزايا */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-3 p-4 bg-deep rounded-2xl border border-line-soft">
                  <Truck size={22} className="text-accent-500 shrink-0" />
                  <span className="text-sm text-dim">توصيل لجميع المحافظات</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-deep rounded-2xl border border-line-soft">
                  <ShieldCheck size={22} className="text-accent-500 shrink-0" />
                  <span className="text-sm text-dim">جودة مضمونة 100%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ProductViewPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-base flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500"></div>
        </main>
      }
    >
      <ProductViewContent />
    </Suspense>
  );
}
