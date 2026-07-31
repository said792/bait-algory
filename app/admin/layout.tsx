"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  Menu,
  X,
  FolderTree,
  Warehouse,
  Percent,
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "الرئيسية", exact: true },
  { href: "/admin/products", icon: Package, label: "المنتجات" },
  { href: "/admin/categories", icon: FolderTree, label: "الفئات" },
  { href: "/admin/orders", icon: ShoppingCart, label: "الطلبات" },
  { href: "/admin/inventory", icon: Warehouse, label: "الرصيد" },
  { href: "/admin/discounts", icon: Percent, label: "تسجيل خصومات" },
];

function NavItem({
  href,
  icon: Icon,
  label,
  exact,
  onClose,
}: {
  href: string;
  icon: any;
  label: string;
  exact?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onClose}
      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium touch-manipulation ${
        isActive
          ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
          : "text-gray-400 hover:bg-white/5 hover:text-white border border-transparent"
      }`}
    >
      <Icon size={18} className="shrink-0" />
      <span>{label}</span>
    </Link>
  );
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* رأس */}
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between">
          <Link href="/admin" onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">لوحة التحكم</h2>
              <p className="text-[10px] text-gray-500">بيت الجوري</p>
            </div>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition touch-manipulation"
              aria-label="إغلاق"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* ✅ تمرير onClose لكل عنصر */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => (
          <NavItem
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            exact={item.exact}
            onClose={onClose}
          />
        ))}
      </nav>

      {/* خروج */}
      <div className="p-3 border-t border-white/[0.06]">
        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-sm font-medium touch-manipulation border border-transparent hover:border-red-500/20"
        >
          <LogOut size={18} className="shrink-0" />
          <span>العودة للموقع</span>
        </Link>
      </div>
    </div>
  );
}

/* ═══════ سايدبار الموبايل بـ Portal ═══════ */
function MobileSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const open = () => {
    setIsOpen(true);
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    setIsOpen(false);
    document.body.style.overflow = "";
  };

  const trigger = (
    <button
      onClick={open}
      className="p-2 -mr-2 text-gray-300 hover:text-white transition touch-manipulation active:bg-white/10 rounded-lg"
      aria-label="فتح القائمة"
    >
      <Menu size={24} />
    </button>
  );

  if (!mounted || !isOpen) {
    return trigger;
  }

  return (
    <>
      {trigger}
      {createPortal(
        <>
          <div
            onClick={close}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9998]"
          />
          <div className="fixed top-0 right-0 bottom-0 w-[280px] bg-[#0b1120] border-l border-white/[0.06] z-[9999] shadow-2xl overflow-y-auto">
            <SidebarContent onClose={close} />
          </div>
        </>,
        document.body
      )}
    </>
  );
}

/* ═══════ الـ Layout الرئيسي ═══════ */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#0f172a] text-gray-100 overflow-hidden" dir="rtl">
      {/* سايدبار ديسكتوب */}
      <aside className="hidden lg:flex w-64 xl:w-72 bg-[#0b1120] border-l border-white/[0.06] flex-col shrink-0 overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* المحتوى */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* هيدر الموبايل */}
        <div className="lg:hidden shrink-0 bg-[#0f172a] border-b border-white/[0.06] px-4 py-3 flex items-center justify-between">
          <MobileSidebar />
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
            </div>
            <span className="text-sm font-bold text-white">لوحة التحكم</span>
          </Link>
          <div className="w-8" />
        </div>

        {/* المحتوى القابل للتمرير */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 xl:p-10">
          {children}
        </div>
      </div>
    </div>
  );
}