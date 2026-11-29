// app/cart/page.tsx
"use client";

import Link from "next/link";
import Header from "@/components/Header";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, ChevronRight } from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem } = useCart();

  // ✅ حساب الإجمالي الكلي يدوياً (المنطق موجود بالفعل وهو صحيح)
  const totalAmount = items.reduce((total, item) => {
    const effectivePrice = item.discount_price ? Number(item.discount_price) : Number(item.price);
    return total + (effectivePrice * item.quantity);
  }, 0);

  // حالة السلة فارغة
  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-base pt-28 pb-20 flex items-center justify-center">
        <Header />
        <div className="text-center max-w-md px-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/10 text-amber-500 mb-6">
            <ShoppingBag size={40} />
          </div>
          <h1 className="text-2xl font-bold text-body mb-4">سلة المشتريات فارغة</h1>
          <p className="text-gray-400 mb-8">لم تقم بإضافة أي منتجات بعد. ابدأ الآن وتسوق من تشكيلتنا الفاخرة.</p>
          <Link href="/products">
            {/* ✅ تصحيح: bg-linear-to-r إلى bg-gradient-to-r */}
            <Button className="w-full md:w-auto bg-gradient-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white border-none py-6 px-8 rounded-xl">
              تصفح المنتجات
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-base pt-28 pb-20">
      <Header />
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* رأس الصفحة */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="p-3 bg-hover-soft hover:bg-hover rounded-full border border-line transition group">
            <ArrowLeft className="text-gray-400 group-hover:text-body" size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-black text-body">سلة المشتريات</h1>
            <p className="text-gray-400 text-sm">لديك {items.length} منتجات في السلة</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* ---------------- قائمة المنتجات ---------------- */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              // ✅ تحديد السعر الفعلي
              const effectivePrice = item.discount_price ? Number(item.discount_price) : Number(item.price);
              
              return (
                <div key={item.id} className="group bg-raised/50 backdrop-blur-md border border-line rounded-3xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-6 hover:border-line-strong transition-all duration-300 shadow-lg">
                  
                  {/* صورة المنتج */}
                  <div className="w-full md:w-28 h-40 md:h-28 bg-deep rounded-2xl overflow-hidden relative shrink-0 border border-line-soft">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-110" 
                    />
                  </div>

                  {/* تفاصيل المنتج والسعر */}
                  <div className="flex-1 w-full text-center md:text-right">
                    <h3 className="text-xl font-bold text-body mb-1 line-clamp-1">{item.name}</h3>
                    
                    {/* منطق عرض السعر */}
                    <div className="flex flex-col gap-1">
                      {item.discount_price ? (
                        // يوجد خصم
                        <>
                          <span className="text-sm text-gray-500 line-through font-medium">
                            {Number(item.price)} ج.م
                          </span>
                          <span className="text-amber-500 font-bold text-lg">
                            {effectivePrice} ج.م
                          </span>
                        </>
                      ) : (
                        // لا يوجد خصم
                        <span className="text-amber-400 font-bold text-lg">
                          {Number(item.price)} ج.م
                        </span>
                      )}
                    </div>
                  </div>

                  {/* تحكم الكمية */}
                  <div className="flex items-center gap-3 bg-deep p-2 rounded-xl border border-line-soft">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-hover-soft hover:bg-amber-500 hover:text-white text-gray-400 transition"
                    >
                      <Minus size={18} />
                    </button>
                    <span className="w-8 text-center font-bold text-body">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-hover-soft hover:bg-amber-500 hover:text-white text-gray-400 transition"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  {/* حذف المنتج */}
                  <button
                    onClick={() => removeItem(item.id)}
                    className="w-full md:w-auto flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 border border-transparent hover:border-red-500/30"
                  >
                    <Trash2 size={20} />
                    <span className="hidden md:inline font-bold">حذف</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* ---------------- ملخص الطلب (Sidebar) ---------------- */}
          <div className="lg:col-span-1">
            <div className="bg-raised/50 backdrop-blur-md border border-line rounded-3xl p-6 md:p-8 sticky top-28 shadow-2xl">
              {/* ✅ تصحيح: text-black إلى text-body لكي يظهر على الخلفية الداكنة */}
              <h2 className="text-2xl font-black text-body mb-6 pb-4 border-b border-line">ملخص الطلب</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-gray-400">
                  <span>عدد المنتجات</span>
                  <span className="text-body font-medium">{items.length}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>رسوم الشحن</span>
                  <span className="text-body font-medium">مجاني</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-8 pt-4 border-t border-line">
                <span className="text-gray-300 font-medium">المجموع الكلي</span>
                {/* ✅ استخدام القيمة المحسوبة */}
                <span className="text-4xl font-black text-amber-400">{totalAmount.toLocaleString()} ج.م</span>
              </div>

              <Link href="/checkout" className="group block w-full">
                <Button 
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold text-lg py-6 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] border-none"
                  size="lg"
                >
                  إتمام الطلب
                  <ChevronRight className="mr-2 w-5 h-5 group-hover:translate-x-1 transition" />
                </Button>
              </Link>

              <p className="text-center text-xs text-gray-500 mt-4">
                يتم احتساب الضرائب عند الدفع
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
