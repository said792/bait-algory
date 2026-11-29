// components/Header.tsx — الهيدر الموحد لكل الصفحات
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart, PackageSearch, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/store/cart";
import { ThemeSwitcher, ModeToggleButton } from "@/components/theme";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المنتجات" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "اتصل بنا" },
  { href: "/orders", label: "تتبع الطلب" },
];

// عداد على مستوى الموديول (لا يتأثر بإعادة تحميل المكونات)
let logoTapCount = 0;
let logoTapTimer: ReturnType<typeof setTimeout> | null = null;

export default function Header() {
  const { items } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  // ===== الدخول السري للإدارة: 5 نقرات متتالية على الشعار خلال 3 ثوان =====
  const handleLogoTap = (e: React.MouseEvent) => {
    logoTapCount += 1;
    if (logoTapTimer) clearTimeout(logoTapTimer);
    logoTapTimer = setTimeout(() => (logoTapCount = 0), 3000);

    if (logoTapCount >= 5) {
      // منع تنقل الرابط نفسه حتى ينجح التحويل لصفحة الإدارة
      e.preventDefault();
      logoTapCount = 0;
      toast.success("تم فتح بوابة الإدارة", { description: "جاري تحويلك لصفحة تسجيل الدخول" });
      router.push("/admin/login");
    }
  };

  // منع التمرير في الخلفية عند فتح قائمة الموبايل
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="fixed top-0 w-full z-50 transition-all duration-300">
      <div
        className={`absolute inset-0 transition-all duration-300 ${
          isScrolled
            ? "bg-base/90 backdrop-blur-md border-b border-accent/20"
            : "bg-base/60 backdrop-blur-sm"
        }`}
      ></div>

      <div className="container mx-auto px-4 max-w-7xl relative">
        <nav className="flex justify-between items-center h-20 gap-3">
          {/* الشعار — 5 نقرات متتالية تفتح بوابة الإدارة */}
          <Link
            href="/"
            onClick={handleLogoTap}
            className="flex items-center gap-3 group shrink-0"
          >
            <div className="w-12 h-12 rounded-full bg-hover-soft border border-line flex items-center justify-center overflow-hidden group-hover:scale-110 transition">
              <img src="/logo.png" alt="شعار الامين لصناعة النجف" className="w-full h-full object-contain" />
            </div>
            <span className="text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-linear-to-r from-amber-200 via-amber-400 to-amber-600 drop-shadow-sm whitespace-nowrap">
              الامين لصناعة النجف
            </span>
          </Link>

          {/* روابط التنقل - سطح المكتب */}
          <div className="hidden md:flex gap-6 lg:gap-8 items-center text-sm">
            {NAV_LINKS.slice(0, 4).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition relative group ${
                  isActive(link.href) ? "text-accent font-medium" : "text-dim hover:text-body"
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-1 right-0 h-0.5 bg-accent transition-all duration-300 ${
                    isActive(link.href) ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                ></span>
              </Link>
            ))}
            <Link
              href="/orders"
              className={`hidden lg:flex items-center gap-1.5 transition ${
                isActive("/orders") ? "text-accent font-medium" : "text-dim hover:text-accent"
              }`}
            >
              <PackageSearch size={16} />
              <span>تتبع الطلب</span>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 md:gap-2.5">
            {/* مبدل الثيمات + الوضع الفاتح/الغامق */}
            <ThemeSwitcher />
            <ModeToggleButton />

            {/* زر القائمة - موبايل */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-full hover:bg-hover text-accent transition"
              aria-label="فتح القائمة"
            >
              <Menu size={26} />
            </button>

            {/* أيقونة السلة */}
            <Link href="/cart" className="relative p-2 rounded-full hover:bg-hover transition group" aria-label="سلة المشتريات">
              <ShoppingCart className="w-6 h-6 text-dim group-hover:text-accent transition" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-[var(--base)]">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </nav>
      </div>

      {/* قائمة الموبايل */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-raised/95 backdrop-blur-xl border border-accent/30 rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-4 relative"
          >
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute top-4 left-4 text-dim hover:text-body p-2"
              aria-label="إغلاق القائمة"
            >
              <X size={24} />
            </button>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-bold text-xl p-3 border-b border-line text-center block transition ${
                  isActive(link.href) ? "text-accent" : "text-body hover:text-accent"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="flex justify-between items-center pt-4 border-t border-line">
              <span className="text-dim text-sm">السلة</span>
              <Link
                href="/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className="bg-accent-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-bold"
              >
                <ShoppingCart size={20} />
                <span>{totalItems}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
