import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  Plus,
  ChevronLeft,
  Package,
  Layers,
  LayoutGrid,
  AlertTriangle,
} from "lucide-react";
// ✅ اسم الملف الفعلي
import { ProductsTable } from "./ProductsTable";

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const { data: products } = await supabase
    .from("products")
    .select(
      `
      *,
      categories (name),
      subcategories (name)
    `
    )
    .order("created_at", { ascending: false });

  // ✅ تعيين قيمة افتراضية لمنع undefined
  const safeProducts = products ?? [];

  const outOfStock = safeProducts.filter(
    (p) => !p.in_stock && (!p.quantity || p.quantity <= 0)
  ).length;

  const uniqueCategories = new Set(
    safeProducts.map((p) => p.categories?.name).filter(Boolean)
  ).size;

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
      `}</style>

      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6 lg:space-y-8">
        {/* رأس الصفحة */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/[0.06] fade-in">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white">
              إدارة <span className="text-amber-400">المنتجات</span>
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              التحكم في مخزون النجف والتحف والأدوات المنزلية
            </p>
          </div>

          <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
            <Link
              href="/admin"
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-gray-400 bg-white/5 border border-white/[0.06] rounded-xl hover:bg-white/10 hover:text-white transition-all font-medium text-xs sm:text-sm flex-1 sm:flex-none touch-manipulation"
            >
              <ChevronLeft size={16} />
              <span>العودة</span>
            </Link>
            <Link
              href="/admin/products/new"
              className="flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white rounded-xl font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.3)] text-xs sm:text-sm flex-1 sm:flex-none touch-manipulation active:scale-95"
            >
              <Plus size={16} />
              <span>إضافة منتج</span>
            </Link>
          </div>
        </header>

        {/* إحصائيات */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 fade-in">
            <div className="p-2.5 sm:p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 shrink-0">
              <Layers size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] sm:text-xs font-medium">
                إجمالي المنتجات
              </p>
              <p className="text-xl sm:text-2xl font-black text-white">
                {safeProducts.length}
              </p>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 fade-in delay-1">
            <div className="p-2.5 sm:p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20 shrink-0">
              <LayoutGrid size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] sm:text-xs font-medium">
                الفئات المستخدمة
              </p>
              <p className="text-xl sm:text-2xl font-black text-white">
                {uniqueCategories}
              </p>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 fade-in delay-2">
            <div
              className={`p-2.5 sm:p-3 rounded-xl border shrink-0 ${
                outOfStock > 0
                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              }`}
            >
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] sm:text-xs font-medium">
                نفد من المخزون
              </p>
              <p
                className={`text-xl sm:text-2xl font-black ${
                  outOfStock > 0 ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {outOfStock}
              </p>
            </div>
          </div>
        </div>

        {/* محتوى المنتجات */}
        {safeProducts.length > 0 ? (
          <div className="fade-in delay-2">
            <ProductsTable initialProducts={safeProducts} />
          </div>
        ) : (
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl sm:rounded-3xl p-10 sm:p-16 text-center fade-in delay-1">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white/5 rounded-full flex items-center justify-center mb-5 sm:mb-6 mx-auto border border-white/[0.06]">
              <Package size={32} className="sm:w-12 sm:h-12 text-gray-600" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white mb-2">
              المتجر فارغ حالياً
            </h3>
            <p className="text-gray-400 text-sm mb-6 sm:mb-8 max-w-md mx-auto">
              لم تقم بإضافة أي منتجات للعرض بعد. ابدأ الآن برفع أول قطعة أثرية
              أو تحفة في المخزون.
            </p>
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white rounded-xl font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] text-sm sm:text-base touch-manipulation active:scale-95"
            >
              <Plus size={18} />
              <span>أضف أول منتج</span>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}