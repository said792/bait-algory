"use client";

// app/admin/products/edit/page.tsx — تعديل المنتج (تعمل بدون سيرفر عبر query param)
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import {
  ArrowRight, UploadCloud, Image as ImageIcon, Loader2, Package, Save,
} from "lucide-react";

function EditProductContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    discount_price: "",
    quantity: "0",
    category_id: "",
    subcategory_id: "",
  });

  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // جلب بيانات المنتج + الفئات
  useEffect(() => {
    async function init() {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const [{ data: product, error }, { data: cats }] = await Promise.all([
        supabase.from("products").select("*").eq("id", id).single(),
        supabase.from("categories").select("*, subcategories(*)"),
      ]);

      setCategories(cats || []);

      if (error || !product) {
        setNotFound(true);
      } else {
        setFormData({
          name: product.name || "",
          description: product.description || "",
          price: product.price != null ? String(product.price) : "",
          discount_price: product.discount_price != null ? String(product.discount_price) : "",
          quantity: product.quantity != null ? String(product.quantity) : "0",
          category_id: product.category_id || "",
          subcategory_id: product.subcategory_id || "",
        });
        setExistingImage(product.image || null);
      }
      setLoading(false);
    }
    init();
  }, [id]);

  // تحديث الفئات الفرعية
  useEffect(() => {
    const selectedCategory = categories.find((cat) => cat.id === formData.category_id);
    setSubcategories(selectedCategory?.subcategories || []);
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
    setSaving(true);

    try {
      let imageUrl = existingImage;

      // رفع صورة جديدة إن اختيرت
      if (file) {
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `products/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(filePath, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from("products").getPublicUrl(filePath);
        imageUrl = urlData?.publicUrl || existingImage;
      }

      const { error: updateError } = await supabase
        .from("products")
        .update({
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          discount_price: formData.discount_price ? Number(formData.discount_price) : null,
          quantity: Number(formData.quantity) || 0,
          category_id: formData.category_id || null,
          subcategory_id: formData.subcategory_id || null,
          image: imageUrl,
          images: imageUrl ? [imageUrl] : [],
        })
        .eq("id", id);

      if (updateError) throw updateError;

      alert("تم حفظ التعديلات بنجاح!");
      router.push("/admin/products");
    } catch (error: any) {
      console.error("Edit Product Error:", error);
      alert("حدث خطأ أثناء الحفظ: " + (error?.message || "خطأ غير معروف"));
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fdfbf7] flex items-center justify-center">
        <div className="text-center text-stone-500">
          <Loader2 size={40} className="animate-spin mx-auto mb-3 text-amber-600" />
          جاري تحميل بيانات المنتج...
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="min-h-screen bg-[#fdfbf7] flex items-center justify-center p-4">
        <div className="text-center">
          <Package size={48} className="mx-auto text-stone-300 mb-4" />
          <p className="text-stone-600 font-bold text-lg mb-6">المنتج غير موجود</p>
          <button
            onClick={() => router.push("/admin/products")}
            className="inline-flex items-center gap-2 text-amber-700 font-bold hover:bg-amber-50 px-4 py-2 rounded-lg transition border border-stone-200 bg-white"
          >
            <ArrowRight size={18} />
            العودة للمنتجات
          </button>
        </div>
      </main>
    );
  }

  const inputCls =
    "w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-800 bg-stone-50 focus:bg-white focus:ring-1 focus:ring-amber-500 outline-none transition";

  return (
    <main className="min-h-screen bg-[#fdfbf7] font-sans text-stone-800 pb-12">
      <div className="max-w-4xl mx-auto px-6 md:px-10 py-8">

        {/* Header */}
        <header className="flex items-center gap-4 mb-8 border-b border-stone-200 pb-6">
          <button
            onClick={() => router.push("/admin/products")}
            className="flex items-center gap-2 text-stone-600 hover:text-amber-700 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-stone-100"
          >
            <ArrowRight size={18} />
            <span>عودة للمنتجات</span>
          </button>
          <div>
            <h1 className="text-3xl font-serif font-bold text-stone-900">تعديل المنتج</h1>
            <p className="text-stone-500 text-sm mt-1">تحديث بيانات المنتج وصورته وأسعاره</p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* قسم الصورة */}
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm">
            <label className="block text-lg font-bold font-serif text-stone-800 mb-4 items-center gap-2">
              <ImageIcon size={20} className="text-amber-600" />
              صورة المنتج
            </label>
            <div className="relative group">
              <input
                type="file"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept="image/*"
              />
              <div className={`border-2 rounded-xl p-8 text-center transition-all duration-200 flex flex-col items-center justify-center
                ${preview ? "border-stone-200 bg-white" : "border-dashed border-stone-300 group-hover:border-amber-400 group-hover:bg-amber-50/30"}
              `}>
                {preview || existingImage ? (
                  <div className="relative w-full max-w-md aspect-video">
                    <img
                      src={preview || existingImage || ""}
                      alt="صورة المنتج"
                      className="w-full h-full object-contain rounded-lg"
                    />
                    <p className="text-xs text-stone-400 mt-3">
                      {file ? "صورة جديدة — سيتم الرفع عند الحفظ" : "الصورة الحالية — اختر صورة جديدة للاستبدال"}
                    </p>
                  </div>
                ) : (
                  <>
                    <UploadCloud size={40} className="text-stone-300 mb-3" />
                    <p className="text-stone-500 font-medium">اضغط لاختيار صورة المنتج</p>
                    <p className="text-xs text-stone-400 mt-1">PNG, JPG حتى 5MB</p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* بيانات المنتج */}
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm space-y-5">
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">اسم المنتج</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={inputCls}
                placeholder="مثال: نجف كريستال فاخر"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 mb-2">وصف المنتج</label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`${inputCls} resize-none`}
                placeholder="وصف تفصيلي للمنتج..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">السعر (ج.م)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">سعر الخصم (اختياري)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.discount_price}
                  onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                  className={inputCls}
                  placeholder="اتركه فارغاً بدون خصم"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">الكمية بالمخزون</label>
                <input
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">الفئة الرئيسية</label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value, subcategory_id: "" })}
                  className={inputCls}
                >
                  <option value="">— اختر الفئة —</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">الفئة الفرعية</label>
                <select
                  value={formData.subcategory_id}
                  onChange={(e) => setFormData({ ...formData, subcategory_id: e.target.value })}
                  className={inputCls}
                  disabled={!formData.category_id}
                >
                  <option value="">— بدون —</option>
                  {subcategories.map((sub: any) => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* زر الحفظ */}
          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-amber-200 transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save size={20} />
                حفظ التعديلات
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function EditProductPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#fdfbf7] flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-amber-600" />
      </main>
    }>
      <EditProductContent />
    </Suspense>
  );
}
