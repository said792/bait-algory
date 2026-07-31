"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import ProductCard from "@/app/products/product-card";
import Link from "next/link";
import {
  ChevronLeft,
  Filter,
  X,
  CheckCircle,
  List,
  Search,
  SlidersHorizontal,
} from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
}

export default function ProductsPage() {
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // جلب المنتجات
  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data: products, error } = await supabase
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
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error:", error);
        } else if (products) {
          setAllProducts(products);

          const categoriesMap = new Map<string, string>();
          products.forEach((p) => {
            if (p.categories?.id && p.categories?.name) {
              categoriesMap.set(p.categories.id, p.categories.name);
            }
          });

          const uniqueCategories = Array.from(categoriesMap.entries()).map(
            ([id, name]) => ({ id, name })
          );
          setCategories(uniqueCategories);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // فلترة حسب القسم والبحث
  const filteredProducts = allProducts.filter((product) => {
    const matchesCategory =
      selectedCategoryId === "all" ||
      product.categories?.id === selectedCategoryId;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query === "" ||
      (product.title || product.name || "").toLowerCase().includes(query) ||
      (product.description || "").toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  // اسم القسم المحدد
  const selectedCategoryName =
    selectedCategoryId === "all"
      ? "جميع المنتجات"
      : categories.find((c) => c.id === selectedCategoryId)?.name || "المنتجات";

  const closeFilter = useCallback(() => setIsFilterOpen(false), []);

  return (
    <>
      {/* أنيميشن الـ Bottom Sheet */}
      <style jsx>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        @keyframes slideRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>

      <div className="min-h-screen bg-[#0f172a] pt-20 sm:pt-24 md:pt-28 pb-16 sm:pb-20">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl">
          {/* ═══════ رأس الصفحة ═══════ */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-3 sm:gap-4">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-gray-400 hover:text-amber-400 transition mb-2 sm:mb-3 group text-sm"
              >
                <ChevronLeft
                  size={18}
                  className="group-hover:-translate-x-1 transition"
                />
                <span>العودة للرئيسية</span>
              </Link>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white">
                تشكيلة{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-600">
                  {selectedCategoryName}
                </span>
              </h1>
              <p className="text-gray-400 text-xs sm:text-sm mt-1">
                {filteredProducts.length} منتج — تصفح مجموعتنا الكاملة من النجف
                الفاخر والتحف المميزة
              </p>
            </div>

            {/* زر فتح الفلتر */}
            <button
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-gradient-to-l from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl sm:rounded-2xl transition shadow-lg shadow-amber-500/20 whitespace-nowrap text-sm sm:text-base touch-manipulation active:scale-95 shrink-0"
            >
              <SlidersHorizontal size={16} />
              <span>تصفية النتائج</span>
            </button>
          </div>

          {/* ═══════ شريط البحث ═══════ */}
          <div className="mb-6 sm:mb-8">
            <div
              className={`flex items-center gap-2 sm:gap-3 bg-[#1e293b] border rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 transition-all duration-200 ${
                isSearchFocused
                  ? "border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.1)]"
                  : "border-white/10"
              }`}
            >
              <Search
                size={18}
                className={`shrink-0 transition-colors ${
                  isSearchFocused ? "text-amber-500" : "text-gray-500"
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="ابحث عن منتج بالاسم أو الوصف..."
                className="bg-transparent text-white text-sm sm:text-base w-full focus:outline-none placeholder:text-gray-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="p-1 text-gray-400 hover:text-white transition shrink-0 touch-manipulation"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* ═══════ أقسام سريعة (أفقية) ═══════ */}
          {categories.length > 0 && (
            <div className="mb-6 sm:mb-8 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
              <div className="flex gap-2 sm:gap-3 w-max sm:w-full flex-nowrap sm:flex-wrap">
                {/* زر "الكل" */}
                <button
                  onClick={() => setSelectedCategoryId("all")}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition touch-manipulation ${
                    selectedCategoryId === "all"
                      ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                      : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  الكل
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition touch-manipulation ${
                      selectedCategoryId === cat.id
                        ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                        : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ═══════ شبكة المنتجات ═══════ */}
          {loading ? (
            <div className="text-center py-24 sm:py-32">
              <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-amber-500 mx-auto mb-4" />
              <p className="text-gray-400 text-sm sm:text-base">
                جاري تحميل المنتجات...
              </p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-7">
              {filteredProducts.map((product) => (
                <div key={product.id} className="h-full">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 sm:py-32 bg-[#0b1120] rounded-2xl sm:rounded-3xl border border-dashed border-white/10 px-4">
              <div className="text-5xl sm:text-6xl mb-4">🔍</div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                {searchQuery
                  ? "لا توجد نتائج لبحثك"
                  : "لا توجد منتجات في هذا القسم"}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                {searchQuery
                  ? `جرب البحث بكلمات مختلفة أو `
                  : ""}
                <button
                  onClick={() => {
                    setSelectedCategoryId("all");
                    setSearchQuery("");
                  }}
                  className="text-amber-500 hover:text-amber-400 font-medium underline"
                >
                  عرض كل المنتجات
                </button>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          فلتر الموبايل (Bottom Sheet)
          ═══════════════════════════════════════════ */}
      {isFilterOpen && (
        <>
          {/* ✅ Overlay: z-[50] */}
          <div
            onClick={closeFilter}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[50] md:hidden"
          />

          {/* ✅ القائمة: z-[60] — فوق الـ Overlay */}
          <div className="fixed bottom-0 left-0 right-0 z-[60] md:hidden animate-[slideUp_0.3s_ease-out]">
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1e293b] rounded-t-3xl border-t border-amber-500/30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] max-h-[80vh] flex flex-col"
            >
              {/* مقبض السحب */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-gray-600 rounded-full" />
              </div>

              {/* رأس القائمة */}
              <div className="flex items-center justify-between px-5 pb-4 border-b border-white/10">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Filter size={18} className="text-amber-500" />
                  تصفية حسب القسم
                </h2>
                <button
                  onClick={closeFilter}
                  className="p-2 text-gray-400 hover:text-white transition touch-manipulation"
                >
                  <X size={22} />
                </button>
              </div>

              {/* قائمة الأقسام */}
              <div className="flex-1 overflow-y-auto py-3 px-3">
                {categories.length === 0 && !loading && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl mb-3 text-center text-amber-300 text-sm">
                    لا توجد أقسام مرتبطة بالمنتجات.
                  </div>
                )}

                <div className="space-y-2">
                  {/* زر "الكل" */}
                  <button
                    onClick={() => {
                      setSelectedCategoryId("all");
                      closeFilter();
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl transition duration-200 touch-manipulation ${
                      selectedCategoryId === "all"
                        ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20"
                        : "bg-[#0b1120] text-gray-400 active:bg-white/10 active:text-white"
                    }`}
                  >
                    <span className="font-bold text-sm">جميع المنتجات</span>
                    {selectedCategoryId === "all" && (
                      <CheckCircle size={18} />
                    )}
                  </button>

                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategoryId(cat.id);
                        closeFilter();
                      }}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl transition duration-200 touch-manipulation ${
                        selectedCategoryId === cat.id
                          ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20"
                          : "bg-[#0b1120] text-gray-400 active:bg-white/10 active:text-white"
                      }`}
                    >
                      <span className="font-bold text-sm truncate mr-2">
                        {cat.name}
                      </span>
                      {selectedCategoryId === cat.id && (
                        <CheckCircle size={18} className="shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* ذيل القائمة */}
              <div className="px-4 py-4 border-t border-white/10 bg-[#0f172a]/50">
                <button
                  onClick={() => {
                    setSelectedCategoryId("all");
                    closeFilter();
                  }}
                  className="w-full py-3 rounded-2xl border border-white/10 text-gray-300 active:bg-white/5 active:text-white transition text-sm font-bold touch-manipulation"
                >
                  إلغاء الفلتر
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══════════════════════════════════════════
          فلتر الديسكتوب (Side Drawer)
          ═══════════════════════════════════════════ */}
      {isFilterOpen && (
        <>
          {/* ✅ Overlay: z-[50] */}
          <div
            onClick={closeFilter}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[50] hidden md:block"
          />

          {/* ✅ القائمة: z-[60] — فوق الـ Overlay */}
          <div
            className="fixed top-0 right-0 h-full w-80 bg-[#1e293b] shadow-2xl z-[60] hidden md:flex flex-col border-l border-white/10 animate-[slideRight_0.3s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* رأس القائمة */}
            <div className="flex items-center justify-between p-6 border-b border-white/10 shrink-0">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <List size={20} className="text-amber-500" />
                الأقسام
              </h2>
              <button
                onClick={closeFilter}
                className="text-gray-400 hover:text-white transition p-1"
              >
                <X size={24} />
              </button>
            </div>

            {/* قائمة الأقسام */}
            <div className="flex-1 overflow-y-auto p-6">
              {categories.length === 0 && !loading && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl mb-4 text-center text-amber-300 text-sm">
                  لا توجد أقسام مرتبطة بالمنتجات.
                </div>
              )}

              <div className="space-y-2">
                <button
                  onClick={() => {
                    setSelectedCategoryId("all");
                    closeFilter();
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl transition duration-200 ${
                    selectedCategoryId === "all"
                      ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20"
                      : "bg-[#0b1120] text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="font-medium text-base">جميع المنتجات</span>
                  {selectedCategoryId === "all" && <CheckCircle size={18} />}
                </button>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      closeFilter();
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-xl transition duration-200 ${
                      selectedCategoryId === cat.id
                        ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20"
                        : "bg-[#0b1120] text-gray-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="font-medium text-base truncate">
                      {cat.name}
                    </span>
                    {selectedCategoryId === cat.id && (
                      <CheckCircle size={18} className="shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ذيل القائمة */}
            <div className="p-6 border-t border-white/10 shrink-0">
              <button
                onClick={() => {
                  setSelectedCategoryId("all");
                  closeFilter();
                }}
                className="w-full py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 hover:text-white transition text-sm font-medium"
              >
                إلغاء الفلتر
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}