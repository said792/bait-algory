"use client";

import { useState } from "react";
import { Pencil, Trash2, Package, Eye, X } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { toast } from "sonner";

export function ProductsTable({ initialProducts }: { initialProducts: any[] }) {
  const [products, setProducts] = useState(initialProducts);
  // حالة المودال
  const [previewProduct, setPreviewProduct] = useState<any | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}" نهائياً؟`)) return;

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      toast.error("فشل الحذف: " + error.message, {
        style: { background: "#1e293b", color: "#fff", border: "1px solid #ef4444" },
      });
    } else {
      setProducts(products.filter((p) => p.id !== id));
      toast.success("تم حذف المنتج بنجاح", {
        icon: "🗑️",
        style: { background: "#1e293b", color: "#fff", border: "1px solid #10b981" },
      });
    }
  };

  if (products.length === 0) {
    return (
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-12 sm:p-16 text-center">
        <Package size={40} className="mx-auto mb-4 text-gray-600" />
        <p className="text-gray-400 text-sm">لا توجد منتجات للعرض</p>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition touch-manipulation"
        >
          إضافة منتج جديد
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* ═══════ كروت الموبايل ═══════ */}
      <div className="lg:hidden space-y-3">
        {products.map((product: any) => (
          <div
            key={product.id}
            className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-14 h-14 rounded-xl bg-[#0b1120] border border-white/[0.06] overflow-hidden shrink-0">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name || product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600">
                    <Package size={20} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-white line-clamp-1 mb-1">
                  {product.name || product.title}
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {product.categories?.name && (
                    <span className="text-[10px] text-gray-500 bg-white/5 px-2 py-0.5 rounded-md">
                      {product.categories.name}
                    </span>
                  )}
                  {product.in_stock || product.quantity > 0 ? (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                      متوفر
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-md border border-red-500/20">
                      نفذت
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3 pt-3 border-t border-white/[0.04]">
              <div>
                <span className="text-xs text-gray-500">السعر</span>
                <p className="text-sm font-bold text-amber-400">{product.price} ج.م</p>
              </div>
              <div className="text-left">
                <span className="text-xs text-gray-500">الكمية</span>
                <p className="text-sm font-bold text-white">{product.quantity || 0}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-white/[0.04]">
              {/* ✅ زر المعاينة يفتح مودال */}
              <button
                onClick={() => setPreviewProduct(product)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-400 bg-white/5 hover:bg-white/10 rounded-xl border border-white/[0.06] transition touch-manipulation"
              >
                <Eye size={14} />
                معاينة
              </button>
              <Link
                href={`/admin/products/${product.id}/edit`}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 rounded-xl border border-amber-500/20 transition touch-manipulation"
              >
                <Pencil size={14} />
                تعديل
              </Link>
              <button
                onClick={() => handleDelete(product.id, product.name || product.title)}
                className="flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/20 transition touch-manipulation"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ═══════ جدول الديسكتوب ═══════ */}
      <div className="hidden lg:block bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">المنتج</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">الفئة</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">السعر</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">المخزون</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">الحالة</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">الإجراءات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.04]">
              {products.map((product: any) => (
                <tr key={product.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#0b1120] border border-white/[0.06] overflow-hidden shrink-0">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name || product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            <Package size={18} />
                          </div>
                        )}
                      </div>
                      <span className="font-bold text-white text-sm line-clamp-1">
                        {product.name || product.title}
                      </span>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="text-sm text-gray-400">
                      {product.categories?.name || "—"}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-amber-400 text-sm">{product.price} ج.م</span>
                  </td>

                  <td className="p-4 text-sm text-gray-300 font-medium">
                    {product.quantity || 0}
                  </td>

                  <td className="p-4">
                    {product.in_stock || product.quantity > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        متوفر
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full text-xs font-bold border border-red-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                        نفذت
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* ✅ زر المعاينة يفتح مودال */}
                      <button
                        onClick={() => setPreviewProduct(product)}
                        className="p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-white/[0.08] touch-manipulation"
                        title="معاينة"
                      >
                        <Eye size={16} />
                      </button>
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="p-2 text-gray-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors border border-transparent hover:border-amber-500/20 touch-manipulation"
                        title="تعديل"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id, product.name || product.title)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20 touch-manipulation"
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══════ مودال المعاينة ═══════ */}
      {previewProduct && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setPreviewProduct(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9998]"
          />
          {/* المودال */}
          <div className="fixed inset-4 sm:inset-8 md:inset-12 lg:inset-16 z-[9999] flex items-center justify-center">
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1e293b] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-4xl max-h-full overflow-y-auto"
            >
              {/* رأس المودال */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/[0.06] sticky top-0 bg-[#1e293b] z-10">
                <h3 className="text-base sm:text-lg font-bold text-white truncate">
                  معاينة المنتج
                </h3>
                <button
                  onClick={() => setPreviewProduct(null)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition touch-manipulation"
                >
                  <X size={20} />
                </button>
              </div>

              {/* محتوى المودال */}
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  {/* الصورة */}
                  <div className="relative aspect-square sm:aspect-[4/3] md:aspect-auto md:h-full min-h-[250px] sm:min-h-[300px] bg-[#0b1120] rounded-xl sm:rounded-2xl overflow-hidden border border-white/[0.06]">
                    {previewProduct.image || previewProduct.images?.[0] ? (
                      <img
                        src={previewProduct.image || previewProduct.images[0]}
                        alt={previewProduct.name || previewProduct.title}
                        className="w-full h-full object-contain p-4"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <Package size={48} />
                      </div>
                    )}

                    {/* شارة الحالة */}
                    <div className="absolute top-3 right-3">
                      {previewProduct.in_stock || previewProduct.quantity > 0 ? (
                        <span className="text-[10px] sm:text-xs font-bold text-emerald-400 bg-emerald-500/90 px-2.5 py-1 rounded-full backdrop-blur-sm">
                          متوفر
                        </span>
                      ) : (
                        <span className="text-[10px] sm:text-xs font-bold text-red-400 bg-red-500/90 px-2.5 py-1 rounded-full backdrop-blur-sm">
                          نفذت الكمية
                        </span>
                      )}
                    </div>
                  </div>

                  {/* التفاصيل */}
                  <div className="space-y-4 sm:space-y-5">
                    {/* القسم */}
                    {previewProduct.categories?.name && (
                      <span className="inline-block text-[10px] sm:text-xs text-amber-500/80 font-bold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                        {previewProduct.categories.name}
                      </span>
                    )}

                    {/* الاسم */}
                    <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                      {previewProduct.name || previewProduct.title}
                    </h2>

                    {/* الأسعار */}
                    <div className="flex items-center gap-3 flex-wrap">
                      {previewProduct.discount_price && Number(previewProduct.discount_price) > 0 && Number(previewProduct.discount_price) < Number(previewProduct.price) ? (
                        <>
                          <span className="text-gray-500 line-through text-sm decoration-red-500/50">
                            {Number(previewProduct.price).toLocaleString()} ج.م
                          </span>
                          <span className="text-xl sm:text-2xl font-black text-amber-400">
                            {Number(previewProduct.discount_price).toLocaleString()} ج.م
                          </span>
                        </>
                      ) : previewProduct.old_price && Number(previewProduct.old_price) > Number(previewProduct.price) ? (
                        <>
                          <span className="text-gray-500 line-through text-sm decoration-red-500/50">
                            {Number(previewProduct.old_price).toLocaleString()} ج.م
                          </span>
                          <span className="text-xl sm:text-2xl font-black text-amber-400">
                            {Number(previewProduct.price).toLocaleString()} ج.م
                          </span>
                        </>
                      ) : (
                        <span className="text-xl sm:text-2xl font-black text-amber-400">
                          {Number(previewProduct.price).toLocaleString()} ج.م
                        </span>
                      )}
                    </div>

                    {/* الوصف */}
                    {previewProduct.description && (
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">الوصف</h4>
                        <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap">
                          {previewProduct.description}
                        </p>
                      </div>
                    )}

                    {/* تفاصيل إضافية */}
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.06]">
                      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-center">
                        <p className="text-[10px] sm:text-xs text-gray-500">الكمية</p>
                        <p className="text-lg sm:text-xl font-bold text-white">
                          {previewProduct.quantity || 0}
                        </p>
                      </div>
                      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-center">
                        <p className="text-[10px] sm:text-xs text-gray-500">المعرف</p>
                        <p className="text-[10px] sm:text-xs font-mono text-gray-400 truncate mt-1">
                          {previewProduct.id.slice(0, 8)}...
                        </p>
                      </div>
                    </div>

                    {/* الصور الإضافية */}
                    {previewProduct.images?.length > 1 && (
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">
                          الصور ({previewProduct.images.length})
                        </h4>
                        <div className="flex gap-2 overflow-x-auto pb-2">
                          {previewProduct.images.map((img: string, i: number) => (
                            <div
                              key={i}
                              className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-white/[0.06] shrink-0 bg-[#0b1120]"
                            >
                              <img
                                src={img}
                                alt={`صورة ${i + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* أزرار المودال */}
              <div className="flex items-center gap-3 p-4 sm:p-5 border-t border-white/[0.06] sticky bottom-0 bg-[#1e293b]">
                <Link
                  href={`/admin/products/${previewProduct.id}/edit`}
                  onClick={() => setPreviewProduct(null)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 sm:py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs sm:text-sm transition touch-manipulation active:scale-95"
                >
                  <Pencil size={16} />
                  تعديل المنتج
                </Link>
                <button
                  onClick={() => setPreviewProduct(null)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 sm:py-3 bg-white/10 hover:bg-white/15 text-gray-300 font-bold rounded-xl text-xs sm:text-sm transition touch-manipulation border border-white/[0.08]"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}