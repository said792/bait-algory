"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase/client";
import ProductCard from "@/app/products/product-card";
import Link from "next/link";
import { ChevronLeft, Filter, X, CheckCircle, List, Package } from "lucide-react";

// تعريف واجهة القسم (يحتاج على الـ ID والـ Name)
interface CategoryItem {
  id: string; // الكود للفلترة
  name: string; // الاسم للعرض
}

export default function ProductsPage() {
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // حالة القائمة الجانبية (نستخدم الـ ID للفلترة)
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  // جلب المنتجات عند التحميل
  useEffect(() => {
    async function fetchProducts() {
      try {
        // ✅ الخطوة الهامة: نجلب المنتجات مع بيانات الأقسام المرتبطة (Join)
        // نطلب "id, name" من جدول categories المرتبط
        const { data: products, error } = await supabase
          .from("products")
          .select(`
            *,
            categories (
              id,
              name
            )
          `)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error:", error);
        } else if (products) {
          setAllProducts(products);
          
          // ✅ بناء قائمة الأقسام للقائمة الجانبية
          // نقوم بعمل Map لتجنب التكرار: ID -> Name
          const categoriesMap = new Map<string, string>();
          
          products.forEach((p) => {
            // إذا كان المنتج مرتبط بقسم، نضيفه للـ Map
            if (p.categories?.id && p.categories?.name) {
              categoriesMap.set(p.categories.id, p.categories.name);
            }
          });

          // تحويل الـ Map إلى مصفوفة [{id, name}, ...]
          const uniqueCategories = Array.from(categoriesMap.entries()).map(([id, name]) => ({
            id,
            name
          }));

          console.log("📂 الأقسام المستخرجة:", uniqueCategories); // للطباعة في الـ Console للفحص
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

  // منطق الفلترة (نقارن بالـ ID وليس بالاسم)
  const filteredProducts = selectedCategoryId === "all" 
    ? allProducts 
    : allProducts.filter((product) => product.categories?.id === selectedCategoryId);

  return (
    <div className="min-h-screen bg-base pt-28 pb-20">
      <Header />
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* رأس الصفحة */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-amber-400 transition mb-4 group">
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition" />
              <span>العودة للرئيسية</span>
            </Link>
            <h1 className="text-4xl md:text-5xl font-black text-body">
              تشكيلة <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-300 to-amber-600">المنتجات</span>
            </h1>
            <p className="text-gray-400">
              تصفح مجموعتنا الكاملة من النجف الفاخر والتحف المميزة
            </p>
          </div>

          {/* زر فتح الفلتر */}
          <button 
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl transition shadow-lg shadow-amber-500/20 whitespace-nowrap"
          >
            <Filter size={18} />
            <span>تصفية النتائج</span>
          </button>
        </div>

        {/* شبكة المنتجات */}
        {loading ? (
          <div className="text-center py-32">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4"></div>
            <p className="text-gray-400">جاري تحميل المنتجات...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="h-full">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-deep rounded-3xl border border-dashed border-line">
            <div className="text-6xl mb-4">🕸️</div>
            <h3 className="text-xl font-bold text-body mb-2">لا توجد منتجات في هذا القسم</h3>
            <button 
              onClick={() => setSelectedCategoryId("all")}
              className="text-amber-500 hover:text-amber-400 font-medium underline"
            >
              عرض كل المنتجات
            </button>
          </div>
        )}

      </div>

      {/* ================= القائمة الجانبية للفلتر (Sidebar) ================= */}
      {/* Overlay */}
      {isFilterOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300"
          onClick={() => setIsFilterOpen(false)}
        ></div>
      )}

      {/* القائمة المنزلقة */}
      <div className={`fixed top-0 right-0 h-full w-80 bg-raised shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-line ${isFilterOpen ? "translate-x-0" : "translate-x-full"}`}>
        
        {/* رأس القائمة */}
        <div className="flex items-center justify-between p-6 border-b border-line">
          <h2 className="text-xl font-bold text-body flex items-center gap-2">
            <List size={20} className="text-amber-500" />
            الأقسام
          </h2>
          <button onClick={() => setIsFilterOpen(false)} className="text-gray-400 hover:text-body">
            <X size={24} />
          </button>
        </div>

        {/* قائمة الفئات */}
        <div className="p-6 overflow-y-auto max-h-[calc(100vh-80px)]">
          
          {/* رسالة تحذيرية إذا لم تظهر الأقسام */}
          {categories.length === 0 && !loading && (
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl mb-4 text-center text-amber-300 text-sm">
              لا توجد أقسام مرتبطة بالمنتجات.
            </div>
          )}

          <div className="space-y-2">
            {/* زر "الكل" */}
            <button
              onClick={() => {
                setSelectedCategoryId("all");
                setIsFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between p-4 rounded-xl transition duration-200 group ${selectedCategoryId === "all" ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20" : "bg-deep text-gray-400 hover:bg-hover hover:text-white"}`}
            >
              <span className="font-medium text-base">جميع المنتجات</span>
              {selectedCategoryId === "all" && <CheckCircle size={18} />}
            </button>

            {/* عرض الفئات المستخرجة */}
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  // ✅ نستخدم الـ ID للفلترة
                  setSelectedCategoryId(cat.id);
                  setIsFilterOpen(false);
                }}
                className={`w-full flex items-center justify-between p-4 rounded-xl transition duration-200 group ${selectedCategoryId === cat.id ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20" : "bg-deep text-gray-400 hover:bg-hover hover:text-white"}`}
              >
                <span className="font-medium text-base truncate">{cat.name}</span>
                {selectedCategoryId === cat.id && <CheckCircle size={18} />}
              </button>
            ))}
          </div>
        </div>

        {/* ذيل القائمة */}
        <div className="absolute bottom-0 w-full p-6 border-t border-line bg-raised">
          <button
            onClick={() => {
              setSelectedCategoryId("all");
              setIsFilterOpen(false);
            }}
            className="w-full py-3 rounded-xl border border-line text-gray-300 hover:bg-hover-soft hover:text-body transition text-sm font-medium"
          >
            إلغاء الفلتر
          </button>
        </div>
      </div>
    </div>
  );
}
