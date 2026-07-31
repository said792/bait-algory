"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronLeft,
  UploadCloud,
  Image as ImageIcon,
  Hash,
  Tag,
  Layers,
  Loader2,
  Save,
  PackageX,
} from "lucide-react";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(false);
  const [fetchingProduct, setFetchingProduct] = useState(true);
  const [productNotFound, setProductNotFound] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    discount_price: "",
    quantity: "1",
    category_id: "",
    subcategory_id: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

   // جلب المنتج والفئات
  useEffect(() => {
    async function loadData() {
      try {
        // 1. جلب الفئات مع الفرعية من Supabase
        const { supabase } = await import("@/lib/supabase/client");
        const { data: cats } = await supabase
          .from("categories")
          .select(
            `
            *,
            subcategories (
              id,
              name
            )
          `
          )
          .order("name", { ascending: true });
        setCategories(cats || []);

        // 2. جلب بيانات المنتج
        const { data: product, error } = await supabase
          .from("products")
          .select("*")
          .eq("id", id)
          .single();

        if (error || !product) {
          setProductNotFound(true);
          setFetchingProduct(false);
          return;
        }

        setFormData({
          name: product.name || product.title || "",
          description: product.description || "",
          price: product.price?.toString() || "",
          discount_price: product.discount_price?.toString() || product.old_price?.toString() || "",
          quantity: product.quantity?.toString() || "1",
          category_id: product.category_id || "",
          subcategory_id: product.subcategory_id || "",
        });
        setPreview(product.image || product.images?.[0] || null);
        setFetchingProduct(false);
      } catch (err) {
        console.error("Error loading data:", err);
        toast.error("خطأ في تحميل البيانات", {
          style: { background: "#1e293b", color: "#fff", border: "1px solid #ef4444" },
        });
        setFetchingProduct(false);
      }
    }

    loadData();
  }, [id]);
  // فلترة الفئات الفرعية
  useEffect(() => {
    const selected = categories.find((cat) => cat.id === formData.category_id);
    setSubcategories(selected?.subcategories || []);
  }, [formData.category_id, categories]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSend = new FormData();
      dataToSend.append("file", file || "");
      dataToSend.append("name", formData.name);
      dataToSend.append("description", formData.description);
      dataToSend.append("price", formData.price);
      dataToSend.append("discount_price", formData.discount_price);
      dataToSend.append("quantity", formData.quantity);
      dataToSend.append("category_id", formData.category_id);
      dataToSend.append("subcategory_id", formData.subcategory_id);

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        body: dataToSend,
      });

      if (res.ok) {
        toast.success("تم تعديل المنتج بنجاح! ✅", {
          style: { background: "#1e293b", color: "#fff", border: "1px solid #10b981" },
        });
        router.push("/admin/products");
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.error || "حدث خطأ أثناء التعديل", {
          style: { background: "#1e293b", color: "#fff", border: "1px solid #ef4444" },
        });
      }
    } catch {
      toast.error("خطأ في الاتصال بالخادم", {
        style: { background: "#1e293b", color: "#fff", border: "1px solid #ef4444" },
      });
    }

    setLoading(false);
  };

  // حالة التحميل
  if (fetchingProduct) {
    return (
      <div className="flex items-center justify-center py-32 sm:py-40">
        <div className="text-center">
          <Loader2 className="animate-spin text-amber-500 mx-auto mb-4" size={40} />
          <p className="text-gray-400 text-sm">جاري تحميل بيانات المنتج...</p>
        </div>
      </div>
    );
  }

  // حالة عدم وجود المنتج
  if (productNotFound) {
    return (
      <div className="flex items-center justify-center py-32 sm:py-40">
        <div className="text-center">
          <PackageX size={48} className="mx-auto mb-4 text-red-400/60" />
          <h2 className="text-xl font-bold text-white mb-2">المنتج غير موجود</h2>
          <p className="text-gray-400 text-sm mb-6">ربما تم حذفه أو الرابط غير صحيح</p>
          <button
            onClick={() => router.push("/admin/products")}
            className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition touch-manipulation"
          >
            العودة للمنتجات
          </button>
        </div>
      </div>
    );
  }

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

      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6 lg:space-y-8">
        {/* ═══ رأس الصفحة ═══ */}
        <header className="flex items-center gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/[0.06] fade-in">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-400 hover:text-amber-400 transition font-medium px-3 sm:px-4 py-2 rounded-xl hover:bg-white/5 border border-white/[0.06] text-xs sm:text-sm touch-manipulation"
          >
            <ChevronLeft size={16} />
            <span>عودة</span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white">
              تعديل المنتج
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
              تحديث بيانات وتفاصيل القطعة
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 lg:space-y-8">
          {/* ═══ قسم الصورة ═══ */}
          <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl fade-in">
            <label className="flex items-center gap-2 text-sm sm:text-base font-bold text-white mb-4">
              <ImageIcon size={18} className="text-amber-400" />
              صورة المنتج
            </label>

            <div className="relative group">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept="image/*"
              />
              <div
                className={`border-2 rounded-xl sm:rounded-2xl p-6 sm:p-10 text-center transition-all duration-200 flex flex-col items-center justify-center ${
                  preview
                    ? "border-white/[0.08] bg-white/[0.02]"
                    : "border-dashed border-white/[0.12] group-hover:border-amber-500/40 group-hover:bg-amber-500/5"
                }`}
              >
                {preview ? (
                  <div className="relative w-full max-w-sm sm:max-w-md aspect-video">
                    <img
                      src={preview}
                      alt="Current Product"
                      className="w-full h-full object-contain rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all rounded-lg flex items-center justify-center">
                      <p className="text-white opacity-0 group-hover:opacity-100 bg-black/60 px-4 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2">
                        <UploadCloud size={14} />
                        تغيير الصورة
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-gray-500">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/5 rounded-full flex items-center justify-center mb-3 sm:mb-4 border border-white/[0.06]">
                      <UploadCloud size={28} className="text-gray-500 group-hover:text-amber-400 transition-colors" />
                    </div>
                    <p className="font-bold text-gray-400 text-sm sm:text-base">
                      اضغط لرفع صورة
                    </p>
                    <p className="text-[10px] sm:text-xs mt-1 text-gray-600">
                      لا توجد صورة حالياً
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ═══ تفاصيل المنتج ═══ */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {/* المعلومات الأساسية */}
            <div className="lg:col-span-2 fade-in delay-1">
              <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-6 rounded-2xl sm:rounded-3xl">
                <h3 className="font-bold text-white text-sm sm:text-base mb-4 pb-3 border-b border-white/[0.06]">
                  المعلومات الأساسية
                </h3>

                <div className="space-y-4 sm:space-y-5">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-400 mb-1.5 sm:mb-2">
                      اسم المنتج <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                      className="w-full bg-[#0b1120] border border-white/[0.08] rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-400 mb-1.5 sm:mb-2">
                      الوصف التفصيلي
                    </label>
                    <textarea
                      rows={5}
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      className="w-full bg-[#0b1120] border border-white/[0.08] rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* الأسعار والفئات */}
            <div className="space-y-5 sm:space-y-6 fade-in delay-2">
              {/* التسعير */}
              <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-6 rounded-2xl sm:rounded-3xl">
                <h3 className="font-bold text-white text-sm sm:text-base mb-4 pb-3 border-b border-white/[0.06]">
                  التسعير والمخزون
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-gray-500 uppercase mb-1.5">
                      السعر الأصلي (ج.م) <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <Hash size={14} className="text-gray-500" />
                      </div>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        required
                        className="w-full bg-[#0b1120] border border-white/[0.08] rounded-xl sm:rounded-2xl pr-10 pl-4 py-3 sm:py-3.5 text-white text-base sm:text-lg font-bold outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-amber-400 uppercase mb-1">
                      سعر العرض (اختياري)
                    </label>
                    <p className="text-[9px] sm:text-[10px] text-gray-600 mb-1.5">
                      سيظهر هذا السعر والقديم يُشطب
                    </p>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <Tag size={14} className="text-amber-400/60" />
                      </div>
                      <input
                        type="number"
                        placeholder="اتركه فارغاً"
                        value={formData.discount_price}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            discount_price: e.target.value,
                          })
                        }
                        className="w-full bg-amber-500/5 border border-amber-500/20 rounded-xl sm:rounded-2xl pr-10 pl-4 py-3 sm:py-3.5 text-amber-300 text-sm sm:text-base font-bold outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all placeholder-amber-800/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-gray-500 uppercase mb-1.5">
                      الكمية المتاحة
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <Layers size={14} className="text-gray-500" />
                      </div>
                      <input
                        type="number"
                        value={formData.quantity}
                        onChange={(e) =>
                          setFormData({ ...formData, quantity: e.target.value })
                        }
                        className="w-full bg-[#0b1120] border border-white/[0.08] rounded-xl sm:rounded-2xl pr-10 pl-4 py-3 sm:py-3.5 text-white text-sm sm:text-base outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* التصنيف */}
              <div className="bg-white/[0.03] border border-white/[0.06] p-4 sm:p-6 rounded-2xl sm:rounded-3xl">
                <h3 className="font-bold text-white text-sm sm:text-base mb-4 pb-3 border-b border-white/[0.06]">
                  التصنيف
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-gray-500 uppercase mb-1.5">
                      الفئة الرئيسية <span className="text-red-400">*</span>
                    </label>
                    <select
                      className="w-full bg-[#0b1120] border border-white/[0.08] rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all appearance-none cursor-pointer"
                      value={formData.category_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          category_id: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="" className="bg-[#0b1120]">
                        اختر الفئة...
                      </option>
                      {categories.map((cat) => (
                        <option
                          key={cat.id}
                          value={cat.id}
                          className="bg-[#0b1120]"
                        >
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-gray-500 uppercase mb-1.5">
                      الفئة الفرعية
                    </label>
                    <select
                      className={`w-full rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-sm sm:text-base outline-none transition-all appearance-none cursor-pointer ${
                        formData.category_id
                          ? "bg-[#0b1120] border border-white/[0.08] text-white focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30"
                          : "bg-white/[0.02] border border-white/[0.04] text-gray-600 cursor-not-allowed"
                      }`}
                      value={formData.subcategory_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          subcategory_id: e.target.value,
                        })
                      }
                      disabled={!formData.category_id}
                    >
                      <option value="" className="bg-[#0b1120]">
                        {formData.category_id
                          ? "اختر الفرعية..."
                          : "أولاً اختر رئيسية"}
                      </option>
                      {subcategories.map((sub) => (
                        <option
                          key={sub.id}
                          value={sub.id}
                          className="bg-[#0b1120]"
                        >
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ═══ أزرار الحفظ ═══ */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 fade-in delay-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 border border-white/[0.08] text-gray-400 hover:text-white hover:bg-white/5 rounded-xl font-medium transition text-sm touch-manipulation"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white rounded-xl font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none text-sm sm:text-base touch-manipulation active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>حفظ التعديلات</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}