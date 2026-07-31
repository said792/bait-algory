import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  Package,
  ShoppingCart,
  FolderTree,
  ArrowLeft,
  MoreHorizontal,
  TrendingUp,
  CheckCircle,
  Clock,
  Truck,
  Warehouse,
  Percent,
} from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: productsCount },
    { count: ordersCount },
    { count: categoriesCount },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(5),
  ]);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
      case "new":
        return { icon: Clock, text: "جديد", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
      case "processing":
        return { icon: Package, text: "جاري التجهيز", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
      case "shipped":
        return { icon: Truck, text: "تم الشحن", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
      case "completed":
        return { icon: CheckCircle, text: "مكتمل", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
      default:
        return { icon: Clock, text: status || "جديد", color: "text-gray-400 bg-gray-500/10 border-gray-500/20" };
    }
  };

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
        .delay-3 { animation-delay: 0.3s; }
        .delay-4 { animation-delay: 0.4s; }

        .admin-scroll::-webkit-scrollbar { width: 4px; }
        .admin-scroll::-webkit-scrollbar-track { background: transparent; }
        .admin-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6 lg:space-y-8">
        {/* ═══ رأس الصفحة ═══ */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/[0.06] fade-in">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white">
              لوحة <span className="text-amber-400">التحكم</span>
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">مرحباً بك في إدارة بيت الجوري</p>
          </div>

          {/* زر العودة — مخفي على ديسكتوب (لوجود السايدبار) */}
          <Link
            href="/"
            className="lg:hidden flex items-center gap-2 text-gray-400 hover:text-amber-400 transition font-medium px-4 py-2 rounded-xl hover:bg-white/5 border border-white/[0.06] text-xs sm:text-sm touch-manipulation"
          >
            <ArrowLeft size={16} />
            <span>العودة للموقع</span>
          </Link>
        </header>

        {/* ═══ الإحصائيات ═══ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          <Link href="/admin/products" className="fade-in delay-1">
            <StatCard
              title="إجمالي المنتجات"
              value={productsCount || 0}
              description="اضغط للإدارة"
              icon={<Package size={22} />}
              accentColor="amber"
            />
          </Link>
          <Link href="/admin/orders" className="fade-in delay-2">
            <StatCard
              title="إجمالي الطلبات"
              value={ordersCount || 0}
              description="اضغط للمتابعة"
              icon={<ShoppingCart size={22} />}
              accentColor="blue"
            />
          </Link>
          <Link href="/admin/categories" className="sm:col-span-2 lg:col-span-1 fade-in delay-3">
            <StatCard
              title="الأقسام والفئات"
              value={categoriesCount || 0}
              description="إدارة التصنيفات"
              icon={<FolderTree size={22} />}
              accentColor="purple"
            />
          </Link>
        </div>

        {/* ═══ بانر الترحيب ═══ */}
        <section className="relative bg-gradient-to-bl from-[#1e1b4b] to-[#0f172a] rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 text-white shadow-2xl overflow-hidden border border-white/[0.06] fade-in delay-2">
          <div className="absolute right-0 top-0 w-48 sm:w-64 h-48 sm:h-64 bg-amber-500/10 rounded-full blur-3xl -mr-16 sm:-mr-20 -mt-16 sm:-mt-20 pointer-events-none" />
          <div className="absolute left-0 bottom-0 text-amber-500/[0.03] transform -rotate-12 pointer-events-none">
            <FolderTree size={200} className="sm:w-[300px] sm:h-[300px]" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] sm:text-xs font-bold tracking-wider mb-3 sm:mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              المتجر يعمل بكفاءة
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black mb-3 sm:mb-4 text-white">
              أهلاً بك في لوحة التحكم
            </h2>

            <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-6 sm:mb-8">
              هنا يمكنك الإشراف على كنوز المتجر. تابع مخزون النجف الكريستالي، أدر طلبات التحف العتيقة، وتفقد أدوات المنزل العصرية.
            </p>

            <div className="flex flex-wrap gap-3 sm:gap-4">
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-l from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white rounded-xl font-bold transition-all duration-300 hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] text-xs sm:text-sm touch-manipulation active:scale-95"
              >
                <Package size={18} />
                <span>إدارة المنتجات</span>
              </Link>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-xl font-bold transition-all duration-300 text-xs sm:text-sm touch-manipulation"
              >
                <ShoppingCart size={18} />
                <span>عرض الطلبات</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ═══ روابط سريعة + آخر الطلبات ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
          {/* روابط سريعة */}
          <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl sm:rounded-3xl border border-white/[0.06] p-4 sm:p-6 fade-in delay-3">
            <h3 className="text-base sm:text-lg font-bold text-white mb-4 pb-3 border-b border-white/[0.06]">
              روابط سريعة
            </h3>
            <div className="space-y-2 sm:space-y-3">
              <QuickLink
                title="إضافة منتج جديد"
                desc="رفع صور ووصف المنتج"
                icon={<Package size={18} />}
                href="/admin/products/new"
              />
              <QuickLink
                title="تحديث المخزون"
                desc="تعديل كميات الطلبيات"
                icon={<Warehouse size={18} />}
                href="/admin/inventory"
              />
              <QuickLink
                title="الأقسام والفئات"
                desc="إدارة فئات النجف والإكسسوارات"
                icon={<FolderTree size={18} />}
                href="/admin/categories"
              />
              <QuickLink
                title="تسجيل خصومات"
                desc="إدارة العروض والتخفيضات"
                icon={<Percent size={18} />}
                href="/admin/discounts"
              />
            </div>
          </div>

          {/* آخر الطلبات */}
          <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl sm:rounded-3xl border border-white/[0.06] p-4 sm:p-6 flex flex-col fade-in delay-4">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/[0.06]">
              <h3 className="text-base sm:text-lg font-bold text-white">آخر الطلبات</h3>
              <Link
                href="/admin/orders"
                className="text-xs sm:text-sm text-amber-500 hover:text-amber-400 font-medium touch-manipulation"
              >
                عرض الكل
              </Link>
            </div>

            <div className="space-y-2 sm:space-y-3 overflow-y-auto max-h-[240px] sm:max-h-[320px] lg:max-h-[360px] admin-scroll pr-1 flex-1">
              {recentOrders && recentOrders.length > 0 ? (
                recentOrders.map((order: any) => {
                  const status = getStatusInfo(order.status);
                  const StatusIcon = status.icon;

                  return (
                    <Link
                      key={order.id}
                      href={`/admin/orders/${order.id}`}
                      className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl hover:bg-white/[0.03] transition-colors border border-white/[0.04] hover:border-white/[0.08] group touch-manipulation"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className={`p-1.5 sm:p-2 rounded-lg border shrink-0 ${status.color}`}>
                          <StatusIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-white group-hover:text-amber-400 transition-colors truncate">
                            {order.customer_name}
                          </p>
                          <p className="text-[10px] sm:text-xs text-gray-500">
                            {new Date(order.created_at).toLocaleDateString("ar-EG", {
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 shrink-0 whitespace-nowrap mr-2">
                        {Number(order.total || 0).toLocaleString()} ج.م
                      </span>
                    </Link>
                  );
                })
              ) : (
                <div className="text-center py-10 sm:py-16 text-gray-500">
                  <ShoppingCart size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">لا توجد طلبات حديثة</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════
   مكونات فرعية
   ═══════════════════════════════════════════ */

const accentMap: Record<string, { bg: string; text: string; border: string; bar: string; badge: string }> = {
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/20",
    bar: "bg-amber-500",
    badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  blue: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/20",
    bar: "bg-blue-500",
    badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  purple: {
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/20",
    bar: "bg-purple-500",
    badge: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  },
};

function StatCard({
  title,
  value,
  description,
  icon,
  accentColor = "amber",
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  accentColor?: string;
}) {
  const colors = accentMap[accentColor] || accentMap.amber;

  return (
    <div className="group bg-white/[0.03] backdrop-blur-md p-4 sm:p-5 lg:p-6 rounded-2xl sm:rounded-3xl border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl relative overflow-hidden h-full cursor-pointer">
      {/* شريط جانبي */}
      <div className={`absolute left-0 top-0 w-1 sm:w-1.5 h-full ${colors.bar}`} />

      <div className="flex justify-between items-start mb-3 sm:mb-4">
        <div className={`p-2.5 sm:p-3 rounded-xl ${colors.bg} ${colors.text} border ${colors.border} transition-colors`}>
          {icon}
        </div>
        <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:py-1 rounded-full flex items-center gap-1 border ${colors.badge}`}>
          <TrendingUp size={10} />
          نشط
        </span>
      </div>

      <div>
        <p className="text-gray-400 text-xs sm:text-sm font-medium">{title}</p>
        <h3 className="text-3xl sm:text-4xl font-black text-white mt-0.5 sm:mt-1 mb-0.5 sm:mb-1">
          {value.toLocaleString()}
        </h3>
        <p className="text-[10px] sm:text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}

function QuickLink({
  title,
  desc,
  icon,
  href,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl hover:bg-white/[0.03] border border-white/[0.04] hover:border-white/[0.08] transition-all group touch-manipulation"
    >
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#0b1120] flex items-center justify-center text-gray-400 group-hover:bg-amber-600 group-hover:text-white transition-colors shrink-0 border border-white/[0.06]">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-white text-xs sm:text-sm group-hover:text-amber-400 transition">{title}</h4>
        <p className="text-[10px] sm:text-xs text-gray-500 truncate">{desc}</p>
      </div>
      <MoreHorizontal size={16} className="text-gray-600 group-hover:text-white shrink-0" />
    </Link>
  );
}