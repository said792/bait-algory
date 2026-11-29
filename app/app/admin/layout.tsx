"use client";

// app/admin/layout.tsx — حماية لوحة التحكم + قائمة جانبية + أزرار الثيمات
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, Users, LogOut, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { ThemeSwitcher, ModeToggleButton } from "@/components/theme";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  // التحقق من جلسة الدخول قبل عرض أي صفحة إدارية
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        setAllowed(true);
        setChecking(false);
      } else if (!isLoginPage) {
        // محاولة الوصول للوحة بدون تسجيل دخول → تحويل لصفحة الدخول
        router.replace("/admin/login");
      } else {
        setChecking(false);
      }
    });

    // مراقبة تسجيل الخروج
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && !isLoginPage) {
        router.replace("/admin/login");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [isLoginPage, router]);

  // صفحة الدخول تعرض بدون قائمة جانبية
  if (isLoginPage) {
    return <>{children}</>;
  }

  // شاشة التحقق من الجلسة
  if (checking || !allowed) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Loader2 size={44} className="animate-spin text-accent-500 mx-auto mb-4" />
          <p className="text-dim">جاري التحقق من صلاحية الدخول...</p>
        </div>
      </div>
    );
  }

  return (
    // ✅ dir="rtl" للتأكد من التوجيه الصحيح
    <div className="flex min-h-screen bg-base" dir="rtl">
      {/* Sidebar (سيكون في اليمين تلقائياً مع RTL) */}
      <aside className="w-64 bg-abyss text-white hidden md:flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-line text-center">
          <h2 className="text-xl font-bold">لوحة التحكم</h2>
          <p className="text-xs text-dim mt-1">الامين لصناعة النجف</p>
        </div>

        <nav className="p-4 space-y-2 flex-1">
          <NavItem href="/admin" icon={<LayoutDashboard size={20} />} label="الرئيسية" />
          <NavItem href="/admin/products" icon={<Package size={20} />} label="المنتجات" />
          <NavItem href="/admin/categories" icon={<Users size={20} />} label="الفئات" />
          <NavItem href="/admin/orders" icon={<ShoppingCart size={20} />} label="الطلبات" />
          <NavItem href="/admin/inventory" icon={<ShoppingCart size={20} />} label="الرصيد" />
          <NavItem href="/admin/discounts" icon={<ShoppingCart size={20} />} label="تسجيل خصومات" />
        </nav>

        {/* أزرار الثيمات داخل اللوحة (سطح المكتب) */}
        <div className="px-4 pb-2">
          <p className="text-[11px] font-bold text-dim mb-2 flex items-center gap-1.5 px-1">
            مظهر اللوحة
          </p>
          <div className="flex items-center gap-1.5 px-1">
            <div className="relative">
              <ThemeSwitcher compact />
            </div>
            <ModeToggleButton />
          </div>
        </div>

        {/* خروج */}
        <div className="p-4 border-t border-line space-y-2">
          <SignOutButton />
          <Link href="/" className="flex items-center gap-3 text-dim hover:text-white transition">
            <LogOut size={18} />
            <span>خروج من الإدارة</span>
          </Link>
        </div>
      </aside>

      {/* Main Content (سيكون في الشمال) */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {children}
      </main>

      {/* أزرار الثيمات — موبايل (زر عائم أسفل يمين اللوحة) */}
      <div className="md:hidden fixed bottom-5 right-4 z-40">
        <div className="bg-raised border border-line rounded-2xl shadow-2xl p-1.5 flex flex-col items-center gap-1">
          <div className="relative">
            <ThemeSwitcher compact />
          </div>
          <ModeToggleButton />
        </div>
      </div>
    </div>
  );
}

function NavItem({ href, icon, label }: any) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-hover text-dim hover:text-white transition font-medium">
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function SignOutButton() {
  return (
    <button
      onClick={() => supabase.auth.signOut()}
      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-300 transition font-medium"
    >
      <LogOut size={18} />
      <span>تسجيل الخروج</span>
    </button>
  );
}
