// app/admin/orders/[id]/page.tsx
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { OrderStatusUpdater } from "../OrderStatusUpdater";
import { ArrowRight, User, MapPin, Phone, Calendar, Receipt, Package } from "lucide-react";
import Link from "next/link";

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        *,
        products (name, image)
      )
    `)
    .eq("id", id)
    .single();

  if (error || !order) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#0f172a] pb-12">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-8">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link 
                href="/admin/orders" 
                className="flex items-center gap-2 text-gray-400 hover:text-amber-400 transition-colors font-medium text-sm bg-white/5 px-4 py-2 rounded-full border border-white/[0.06]"
              >
                <ArrowRight size={18} />
                <span>عودة للطلبات</span>
              </Link>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white">
              تفاصيل <span className="text-amber-400">الطلب</span>
            </h1>
            <p className="text-gray-500 mt-1 text-sm font-mono tracking-wider">#{order.id.slice(0, 8)}</p>
          </div>
          
          <div className="flex items-center gap-2">
             <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/[0.06] text-xs font-bold text-gray-400 flex items-center gap-2">
               <Calendar size={14} />
               {new Date(order.created_at).toLocaleDateString("ar-EG")}
             </span>
          </div>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Main Content: Customer Info & Items (Left Column) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Customer Info Card */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-white/[0.04] bg-white/[0.02] flex items-center gap-2">
                <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
                  <User size={18} />
                </div>
                <h2 className="font-bold text-white">بيانات العميل والتوصيل</h2>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-gray-500 bg-white/5 p-1.5 rounded-full"><Phone size={16} /></div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">رقم الهاتف</p>
                        <p className="text-white font-medium">{order.customer_phone || "غير متوفر"}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-gray-500 bg-white/5 p-1.5 rounded-full"><User size={16} /></div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">الاسم</p>
                        <p className="text-white font-medium">{order.customer_name}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white/[0.02] p-4 rounded-xl border border-white/[0.04]">
                    <div className="mt-1 text-gray-500 bg-white/5 p-1.5 rounded-full"><MapPin size={16} /></div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">عنوان الشحن</p>
                      <p className="text-gray-300 font-medium leading-relaxed">
                        {order.customer_address || "لم يتم تحديد العنوان"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items Card */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-white/[0.04] bg-white/[0.02] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
                    <Receipt size={18} />
                  </div>
                  <h2 className="font-bold text-white">المنتجات المطلوبة</h2>
                </div>
                <span className="text-xs font-medium text-gray-500">عدد القطع: {order.order_items.length}</span>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  {order.order_items.map((item: any) => (
                    <div key={item.id} className="flex gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-amber-500/20 transition-colors">
                      <div className="w-20 h-20 bg-white/5 rounded-lg border border-white/[0.06] shrink-0 relative overflow-hidden">
                        {item.products?.image ? (
                          <img 
                            src={item.products.image} 
                            alt={item.products.name} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-white/[0.03] text-gray-700">
                            <Package size={32} />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 flex flex-col justify-center">
                        <h3 className="font-bold text-white text-base leading-tight">
                          {item.products?.name || "منتج محذوف"}
                        </h3>
                        <div className="flex items-center gap-2 mt-2 text-sm">
                          <span className="text-gray-500">الكمية:</span>
                          <span className="font-medium text-gray-300 bg-white/5 px-2 py-0.5 rounded border border-white/[0.06] text-xs">
                            {item.quantity}
                          </span>
                        </div>
                      </div>

                      <div className="text-left flex flex-col justify-center">
                        <p className="text-sm text-gray-500 mb-1">{item.price} × {item.quantity}</p>
                        <p className="text-lg font-bold text-amber-400">
                          {(item.price * item.quantity).toLocaleString()} ج.م
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Status & Summary (Right Column) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Status Component */}
            <div className="sticky top-6">
              <OrderStatusUpdater orderId={order.id} currentStatus={order.status} />
              
              {/* Total Summary Card */}
              <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden mt-6">
                <div className="p-5 border-b border-white/[0.04] bg-white/[0.02]">
                   <h2 className="font-bold text-white text-center">ملخص الدفع</h2>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">المجموع الفرعي</span>
                    <span className="font-medium text-gray-300">
                      {order.total.toLocaleString()} ج.م
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">الشحن</span>
                    <span className="font-medium text-emerald-400">مجاني</span>
                  </div>
                  <div className="border-t border-white/[0.06] my-2 pt-4 flex justify-between items-end">
                    <span className="font-bold text-white text-lg">الإجمالي النهائي</span>
                    <span className="font-black text-2xl text-amber-400">
                      {order.total.toLocaleString()} ج.م
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
          </div>

        </div>
      </div>
    </main>
  );
}