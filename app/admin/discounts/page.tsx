// app/admin/discounts/page.tsx
"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, Percent, Save, Search, Package, CheckCircle2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";

interface Product {
  id: string;
  name: string;
  price: number;
  discount_price?: number | null;
  image?: string;
  category?: string;
  categories?: { name: string }; // قد تأتي مع البيانات
}

export default function DiscountsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // الحالة المختارة للمنتجات (Set لمنع التكرار)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // نسبة الخصم المراد تطبيقها في هذا الجلسة
  const [discountPercentage, setDiscountPercentage] = useState<number>(0);

  // جلب المنتجات عند تحميل الصفحة
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setProducts(data || []);
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
  }, []);

  // معالجة اختيار المنتج (إضافة/إزالة ID)
  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  // اختيار الكل
  const toggleSelectAll = () => {
    const filteredIds = filteredProducts.map(p => p.id);
    if (filteredIds.length > 0 && selectedIds.size === filteredIds.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredIds));
    }
  };

  // فلترة المنتجات للبحث
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // دالة لحساب سعر العرض المقترح
  const getPreviewPrice = (originalPrice: number) => {
    if (discountPercentage <= 0) return null;
    const discountAmount = (originalPrice * discountPercentage) / 100;
    return Math.round(originalPrice - discountAmount);
  };

  // دالة تطبيق وحفظ الخصومات
  const handleApplyDiscounts = async () => {
    if (selectedIds.size === 0) {
      alert("يرجى اختيار منتج واحد على الأقل");
      return;
    }
    if (discountPercentage <= 0) {
      alert("يرجى إدخال نسبة خصم صحيحة");
      return;
    }

    if (!confirm(`هل أنت متأكد من تطبيق خصم ${discountPercentage}% على ${selectedIds.size} منتج؟`)) return;

    setSaving(true);
    
    // نقوم بإرسال طلب تحديث لكل منتج
    // تحديث سعر الخصم مباشرة في قاعدة البيانات لكل منتج
    const updatePromises = Array.from(selectedIds).map(async (id) => {
      const product = products.find(p => p.id === id);
      if (!product) return;

      const newPrice = getPreviewPrice(product.price)!;

      return supabase
        .from("products")
        .update({ discount_price: newPrice })
        .eq("id", id);
    });

    try {
      await Promise.all(updatePromises);
      alert("تم تطبيق الخصومات بنجاح!");
      
      // إعادة تحميل المنتجات لتحديث الأسعار في الواجهة
      const { data: refreshed } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      setProducts(refreshed || []);
      
      setSelectedIds(new Set()); // إفراغ الاختيار
      setDiscountPercentage(0); // تصفير النسبة
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء التحديث، يرجى المحاولة مرة أخرى.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-base font-sans text-body">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-8">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-8 border-b border-line pb-6">
          <div className="flex items-center gap-4">
            <Link href="/admin/products" className="p-2 hover:bg-hover-soft rounded-full transition">
              <ChevronLeft size={24} />
            </Link>
            <div>
              <h1 className="text-3xl font-serif font-bold text-body">إدارة العروض والخصومات</h1>
              <p className="text-dim text-sm mt-1">طبق خصومات جماعية على المنتجات بسهولة</p>
            </div>
          </div>
        </header>

        {/* شريط التحكم العلو (Sticky) */}
        <div className="bg-raised p-6 rounded-2xl border border-line shadow-sm mb-8 sticky top-4 z-10">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            
            {/* إدخال نسبة الخصم */}
            <div className="flex items-center gap-4 w-full md:w-auto flex-1">
              <div className="relative w-full md:w-48">
                <input
                  type="number"
                  min="1"
                  max="100"
                  placeholder="نسبة %"
                  value={discountPercentage === 0 ? "" : discountPercentage}
                  onChange={(e) => setDiscountPercentage(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-3 bg-accent/10 border border-accent/30 rounded-xl text-lg font-bold text-accent-700 focus:ring-2 focus:ring-accent outline-none transition-all"
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-accent-500">
                  <Percent size={18} />
                </div>
              </div>
              <div className="text-sm text-dim font-medium hidden md:block">
                قم بتحديد النسبة المئوية للعرض
              </div>
            </div>

            {/* أزرار التحكم */}
            <div className="flex items-center gap-4 w-full md:w-auto justify-end">
              <div className="text-sm font-bold text-body whitespace-nowrap bg-hover-soft px-3 py-2 rounded-lg">
                <span className="text-accent-600 text-lg">{selectedIds.size}</span> منتج محدد
              </div>
              
              <button
                onClick={toggleSelectAll}
                className="px-4 py-2.5 bg-hover-soft hover:bg-hover text-body font-bold rounded-xl transition-colors"
              >
                {filteredProducts.length > 0 && selectedIds.size === filteredProducts.length ? "إلغاء الكل" : "اختيار الكل"}
              </button>

              <button
                onClick={handleApplyDiscounts}
                disabled={selectedIds.size === 0 || saving || discountPercentage <= 0}
                className="flex items-center gap-2 px-6 py-2.5 bg-accent-600 hover:bg-accent-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-accent-500/25 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>جاري الحفظ...</span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>حفظ التغييرات</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* البحث */}
        <div className="mb-6 relative max-w-md">
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Search size={20} className="text-dim" />
          </div>
          <input
            type="text"
            placeholder="ابحث عن منتج بالاسم..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-raised border border-line rounded-xl pr-10 pl-4 py-3 outline-none focus:ring-2 focus:ring-accent transition-all"
          />
        </div>

        {/* جدول المنتجات */}
        {loading ? (
          <div className="text-center py-20 text-dim flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-line border-t-accent rounded-full animate-spin mb-4"></div>
            جاري تحميل المنتجات...
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 bg-raised rounded-2xl border border-dashed border-line">
                <Package size={48} className="mx-auto text-dim mb-4" />
                <p className="text-dim font-bold">لا توجد منتجات</p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const isSelected = selectedIds.has(product.id);
                
                // 1. السعر المخزون في قاعدة البيانات
                const savedDiscountPrice = product.discount_price ? Number(product.discount_price) : null;
                
                // 2. سعر المعاينة الحالي بناءً على الإدخال
                const previewPrice = getPreviewPrice(product.price);

                // 3. منطق عرض السعر
                // إذا يوجد سعر مخزون من قبل، نعرضه.
                // إذا المنتج محدد الآن في القائمة ونكتبنا نسبة، نعرض سعر المعاينة.
                const hasExistingDiscount = savedDiscountPrice !== null;
                const finalPriceToShow = hasExistingDiscount ? savedDiscountPrice : (isSelected ? previewPrice : null);
                
                return (
                  <div 
                    key={product.id}
                    onClick={() => toggleSelect(product.id)}
                    className={`
                      relative group p-4 rounded-2xl border transition-all duration-200 cursor-pointer bg-raised flex items-center gap-6
                      ${isSelected ? 'border-accent ring-1 ring-accent/30 bg-accent/30 shadow-md' : 'border-line hover:border-accent/40 hover:shadow-sm'}
                    `}
                  >
                    {/* Checkbox */}
                    <div className={`
                      w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-colors shrink-0
                      ${isSelected ? 'bg-accent/100 border-accent text-white' : 'border-line text-transparent group-hover:border-accent/60'}
                    `}>
                      <CheckCircle2 size={16} />
                    </div>

                    {/* صورة المنتج */}
                    <div className="w-24 h-24 bg-hover-soft rounded-xl overflow-hidden shrink-0 border border-line relative">
                      <img src={product.image || "/placeholder.png"} alt={product.name} className="w-full h-full object-cover" />
                      {/* شارة إذا كان عليه خصم أصلاً */}
                      {hasExistingDiscount && (
                        <div className="absolute top-1 right-1 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-sm">
                          خصم نشط
                        </div>
                      )}
                    </div>

                    {/* تفاصيل المنتج */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-body truncate mb-1">{product.name}</h3>
                      <span className="text-xs font-medium text-dim uppercase tracking-wider">
                        {product.category || product.categories?.name || "عام"}
                      </span>
                    </div>

                    {/* عرض الأسعار (الجزء الهام) */}
                    <div className="flex items-center gap-10 shrink-0">
                      
                      {/* السعر الأصلي */}
                      <div className="text-right">
                        <span className="text-xs text-dim block mb-1">السعر الأساسي</span>
                        <span className={`font-bold text-sm transition-all ${finalPriceToShow ? 'text-red-400 line-through' : 'text-body'}`}>
                          {product.price.toLocaleString()} ج.م
                        </span>
                      </div>

                      {/* سعر العرض */}
                      <div className="text-right min-w-30">
                        <span className="text-xs text-accent-600 block mb-1 font-bold">
                          {hasExistingDiscount ? "سعر الخصم الحالي" : "سعر العرض المقترح"}
                        </span>
                        <span className="text-xl font-black">
                          {finalPriceToShow ? (
                            <span className={hasExistingDiscount ? "text-green-700" : "text-accent-700"}>
                              {finalPriceToShow.toLocaleString()} ج.م
                            </span>
                          ) : (
                            <span className="text-dim">-</span>
                          )}
                        </span>
                      </div>
                      
                      {/* أيقونة حالة الحفظ */}
                      {finalPriceToShow && hasExistingDiscount && (
                         <div className="text-green-600 bg-green-50 p-2 rounded-full" title="تم الحفظ في قاعدة البيانات">
                           <CheckCircle2 size={20} />
                         </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

      </div>
    </main>
  );
}