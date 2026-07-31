"use client";

import { supabase } from "@/lib/supabase/client";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import {
  Search,
  ShoppingCart,
  Menu,
  ChevronLeft,
  Truck,
  ShieldCheck,
  Phone,
  Mail,
  LockKeyhole,
  PackageSearch,
  X,
  MapPin,
} from "lucide-react";
import { useCart } from "@/store/cart";

interface Product {
  id: string;
  title: string;
  name: string;
  price: number;
  old_price?: number;
  image?: string;
  images?: string[];
}

/* ═══════════════════════════════════════════
   مكون الهيدر
   ═══════════════════════════════════════════ */
function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { items } = useCart();
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  // منع التمرير عند فتح القائمة
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      if (window.scrollY > 80 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen]);

  const closeMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery.trim())}`;
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  };

  const navLinks = [
    { href: "/", label: "الرئيسية", highlight: true },
    { href: "/products", label: "المنتجات" },
    { href: "/about", label: "من نحن" },
    { href: "/contact", label: "اتصل بنا", highlight: true },
  ];

  return (
    <>
      <header className="fixed top-0 w-full z-50 transition-all duration-300">
        {/* خلفية الهيدر */}
        <div
          className={`absolute inset-0 transition-all duration-300 ${
            isScrolled
              ? "bg-[#0f172a]/90 backdrop-blur-xl border-b border-amber-500/20 shadow-lg shadow-black/20"
              : "bg-transparent"
          }`}
        />

        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl relative">
          <nav className="flex justify-between items-center h-16 sm:h-20">
            {/* زر القائمة - موبايل */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden text-amber-500 p-2 -mr-2 touch-manipulation"
              aria-label="فتح القائمة"
            >
              <Menu size={24} />
            </button>

            {/* اللوجو */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden group-hover:scale-110 transition shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                <img
                  src="/logo.png"
                  alt="بيت الجوري"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 hidden sm:block">
                بيت الجوري
              </span>
            </Link>

            {/* روابط التنقل - ديسكتوب */}
            <div className="hidden md:flex gap-6 lg:gap-8 items-center">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-medium transition relative group text-sm lg:text-base ${
                    link.highlight
                      ? "text-white/90 hover:text-amber-400"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {link.label}
                  {link.highlight && (
                    <span className="absolute -bottom-1 right-0 w-0 h-0.5 bg-amber-400 transition-all duration-300 group-hover:w-full" />
                  )}
                </Link>
              ))}
            </div>

            {/* أيقونات الإجراءات */}
            <div className="flex items-center gap-1 sm:gap-2 lg:gap-4">
              {/* تتبع الطلب - ديسكتوب فقط */}
              <Link
                href="/orders"
                className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-amber-400 transition"
              >
                <PackageSearch size={15} />
                <span>تتبع الطلب</span>
              </Link>

              {/* الإدارة - ديسكتوب فقط */}
              <Link
                href="/admin/login"
                className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-amber-400 transition"
              >
                <LockKeyhole size={15} />
                <span>الإدارة</span>
              </Link>

              {/* البحث */}
              <div className="relative">
                {isSearchOpen ? (
                  <form
                    onSubmit={handleSearch}
                    className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center bg-[#1e293b] border border-amber-500/30 rounded-full overflow-hidden animate-[fadeInUp_0.2s_ease-out]"
                  >
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث عن منتج..."
                      className="bg-transparent text-white text-sm px-4 py-2 w-40 sm:w-56 focus:outline-none placeholder:text-gray-500"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="p-2 text-gray-400 hover:text-white transition"
                    >
                      <X size={16} />
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 text-gray-300 hover:text-amber-400 transition touch-manipulation"
                    aria-label="بحث"
                  >
                    <Search size={20} />
                  </button>
                )}
              </div>

              {/* سلة التسوق */}
              <Link
                href="/cart"
                className="relative p-2 rounded-full hover:bg-white/10 transition group touch-manipulation"
                aria-label="سلة التسوق"
              >
                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-gray-300 group-hover:text-amber-400 transition" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-red-500 text-[9px] sm:text-[10px] font-bold text-white ring-2 ring-[#0f172a]">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* ═══════ قائمة الموبايل (Bottom Sheet) ═══════ */}
      {isMobileMenuOpen && (
        <>
          {/* Overlay */}
          <div
            onClick={closeMenu}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] md:hidden"
          />

          {/* القائمة */}
          <div className="fixed bottom-0 left-0 right-0 z-[70] md:hidden animate-[slideUp_0.3s_ease-out]">
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1e293b] rounded-t-3xl border-t border-amber-500/30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] max-h-[85vh] flex flex-col"
            >
              {/* مقبض السحب */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-600 rounded-full" />
              </div>

              {/* عنوان */}
              <div className="flex items-center justify-between px-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                    <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
                  </div>
                  <span className="font-bold text-white">بيت الجوري</span>
                </div>
                <button
                  onClick={closeMenu}
                  className="p-2 text-gray-400 hover:text-white transition touch-manipulation"
                  aria-label="إغلاق"
                >
                  <X size={22} />
                </button>
              </div>

              {/* الروابط */}
              <div className="flex-1 overflow-y-auto py-2 px-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`flex items-center gap-3 px-4 py-4 rounded-2xl text-base font-bold transition touch-manipulation ${
                      link.highlight
                        ? "text-amber-400 bg-amber-500/10"
                        : "text-white hover:bg-white/5"
                    }`}
                  >
                    <ChevronLeft size={18} className="opacity-50" />
                    {link.label}
                  </Link>
                ))}

                {/* فواصل إضافية للموبايل */}
                <div className="h-px bg-white/10 my-3 mx-4" />

                <Link
                  href="/orders"
                  onClick={closeMenu}
                  className="flex items-center gap-3 px-4 py-4 rounded-2xl text-white font-bold hover:bg-white/5 transition touch-manipulation"
                >
                  <PackageSearch size={18} className="text-gray-400" />
                  تتبع الطلب
                </Link>

                <Link
                  href="/admin/login"
                  onClick={closeMenu}
                  className="flex items-center gap-3 px-4 py-4 rounded-2xl text-white font-bold hover:bg-white/5 transition touch-manipulation"
                >
                  <LockKeyhole size={18} className="text-gray-400" />
                  لوحة الإدارة
                </Link>
              </div>

              {/* سلة التسوق */}
              <div className="px-4 py-4 border-t border-white/10 bg-[#0f172a]/50">
                <Link
                  href="/cart"
                  onClick={closeMenu}
                  className="flex items-center justify-between w-full bg-gradient-to-l from-amber-500 to-amber-600 text-white px-6 py-3.5 rounded-2xl font-bold text-base touch-manipulation active:scale-[0.98] transition"
                >
                  <span>سلة التسوق</span>
                  <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                    <ShoppingCart size={18} />
                    <span>{totalItems} منتج</span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}

      {/* أنيميشن مخصص للـ Bottom Sheet */}
      <style jsx>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}

/* ═══════════════════════════════════════════
   الصفحة الرئيسية
   ═══════════════════════════════════════════ */
export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data, error: fetchError } = await supabase
          .from("products")
          .select("*")
          .limit(8)
          .order("created_at", { ascending: false });

        if (fetchError) throw fetchError;
        if (data) setProducts(data as Product[]);
      } catch (err: any) {
        console.error("Error fetching products:", err);
        setError(err.message || "حدث خطأ أثناء تحميل المنتجات.");
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  return (
    <>
      {/* ═══════ الأنيميشنز العامة ═══════ */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;900&display=swap');
        body {
          font-family: 'Tajawal', sans-serif;
          background-color: #0f172a;
          color: #f8fafc;
          overflow-x: hidden;
        }

        .hero-bg {
          background: radial-gradient(ellipse at 50% 30%, #1e1b4b 0%, #0f172a 70%);
          position: relative;
        }

        .fade-in-up {
          animation: fadeInUp 0.7s ease-out forwards;
          opacity: 0;
          transform: translateY(24px);
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }

        @keyframes fadeInUp {
          to { opacity: 1; transform: translateY(0); }
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.06);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .glass-card:hover {
          background: rgba(255, 255, 255, 0.07);
          border-color: rgba(251, 191, 36, 0.3);
          transform: translateY(-6px);
          box-shadow: 0 20px 40px -8px rgba(0, 0, 0, 0.5);
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-slow { animation: float 8s ease-in-out infinite; animation-delay: 2s; }

        /* إخفاء hover overlay على الموبايل */
        @media (max-width: 768px) {
          .product-hover-overlay {
            opacity: 1 !important;
            background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%) !important;
          }
          .product-hover-btn {
            transform: translateY(0) !important;
            opacity: 0.9;
            font-size: 0.75rem;
            padding: 0.4rem 1rem;
          }
        }

        /* سكرول سلس */
        html { scroll-behavior: smooth; }
        
        /* شريط التمرير المخصص */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}</style>

      <Header />

      {/* ═══════════════════════════════════════
          قسم الهيرو
          ═══════════════════════════════════════ */}
      <section className="hero-bg min-h-screen flex items-center justify-center text-center relative overflow-hidden pt-16 sm:pt-20 px-4 sm:px-6">
        {/* تأثيرات الخلفية */}
        <div className="absolute top-20 right-10 sm:right-20 w-48 sm:w-72 h-48 sm:h-72 bg-amber-600/10 rounded-full blur-[80px] sm:blur-[100px] animate-pulse" />
        <div
          className="absolute bottom-20 left-10 sm:left-20 w-64 sm:w-96 h-64 sm:h-96 bg-purple-900/20 rounded-full blur-[100px] sm:blur-[120px] animate-pulse"
          style={{ animationDelay: "2s" }}
        />

        <div className="container mx-auto max-w-7xl relative z-10 py-12 sm:py-0">
          {/* ═══ تخطيط ديسكتوب: 3 أعمدة ═══ */}
          <div className="hidden md:grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-center">
            {/* صورة يسار */}
            <div className="flex justify-end h-full relative animate-float">
              <img
                src="/logo.png"
                alt="نجف كريستالي"
                className="max-h-[450px] lg:max-h-[550px] object-contain drop-shadow-[0_0_30px_rgba(251,191,36,0.3)] opacity-80 hover:opacity-100 transition-opacity duration-500"
              />
            </div>

            {/* النص الأوسط */}
            <div className="flex flex-col items-center text-center space-y-5 lg:space-y-6 z-20">
              <span className="inline-block py-1.5 px-4 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs sm:text-sm font-bold fade-in-up">
                النجف الفاخر والتحف الأصيلة
              </span>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight text-white fade-in-up delay-100">
                جمال أصيل <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-amber-500 to-amber-700">
                  في كل زاوية
                </span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-gray-400 leading-relaxed max-w-2xl fade-in-up delay-200">
                نقدم لكم تشكيلة مختارة من أرقى أنواع النجف، الثريات، والتحف التي تضفي فخامة وأناقة على منازلكم.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center fade-in-up delay-300 pt-2 w-full sm:w-auto">
                <Link
                  href="/products"
                  className="group relative w-full sm:w-auto px-8 py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 text-white font-bold rounded-full text-base sm:text-lg transition hover:scale-105 shadow-[0_0_30px_rgba(245,158,11,0.4)] touch-manipulation active:scale-95"
                >
                  تسوق الآن
                  <ChevronLeft className="inline mr-2 group-hover:-translate-x-1 transition" />
                </Link>
                <Link
                  href="/products"
                  className="w-full sm:w-auto px-8 py-3.5 border-2 border-white/10 text-white rounded-full text-base sm:text-lg font-bold hover:bg-white/5 transition backdrop-blur-sm touch-manipulation text-center"
                >
                  تصفح الكتالوج
                </Link>
              </div>
            </div>

            {/* صورة يمين */}
            <div className="flex justify-start h-full relative animate-float-slow">
              <img
                src="https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?q=80&w=1000&auto=format&fit=crop"
                alt="تحفة فنية"
                className="max-h-[450px] lg:max-h-[550px] object-contain drop-shadow-[0_0_30px_rgba(251,191,36,0.3)] opacity-80 hover:opacity-100 transition-opacity duration-500 rounded-2xl"
              />
            </div>
          </div>

          {/* ═══ تخطيط موبايل: عمود واحد ═══ */}
          <div className="flex md:hidden flex-col items-center text-center space-y-6 z-20">
            {/* صورة صغيرة أعلى النص */}
            <div className="animate-float fade-in-up">
              <img
                src="/logo.png"
                alt="بيت الجوري"
                className="w-32 h-32 object-contain drop-shadow-[0_0_25px_rgba(251,191,36,0.3)] opacity-90"
              />
            </div>

            <span className="inline-block py-1.5 px-4 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold fade-in-up delay-100">
              النجف الفاخر والتحف الأصيلة
            </span>

            <h1 className="text-3xl sm:text-4xl font-black leading-tight text-white fade-in-up delay-100">
              جمال أصيل <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-amber-500 to-amber-700">
                في كل زاوية
              </span>
            </h1>

            <p className="text-sm sm:text-base text-gray-400 leading-relaxed max-w-md fade-in-up delay-200">
              نقدم لكم تشكيلة مختارة من أرقى أنواع النجف، الثريات، والتحف التي تضفي فخامة وأناقة على منازلكم.
            </p>

            <div className="flex flex-col gap-3 w-full max-w-xs fade-in-up delay-300">
              <Link
                href="/products"
                className="group flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 text-white font-bold rounded-full text-base shadow-[0_0_30px_rgba(245,158,11,0.4)] touch-manipulation active:scale-95 transition"
              >
                تسوق الآن
                <ChevronLeft size={18} className="group-hover:-translate-x-1 transition" />
              </Link>
              <Link
                href="/products"
                className="flex items-center justify-center w-full px-6 py-3.5 border-2 border-white/10 text-white rounded-full text-base font-bold hover:bg-white/5 transition touch-manipulation"
              >
                تصفح الكتالوج
              </Link>
            </div>
          </div>

          {/* ═══ الإحصائيات ═══ */}
          <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-16 sm:mt-24 max-w-3xl mx-auto fade-in-up delay-400 relative z-20">
            <div className="glass-card p-3 sm:p-6 rounded-xl sm:rounded-2xl text-center">
              <div className="text-2xl sm:text-4xl font-black text-amber-400 mb-0.5 sm:mb-2">+500</div>
              <div className="text-[10px] sm:text-sm text-gray-400">منتج حصري</div>
            </div>
            <div className="glass-card p-3 sm:p-6 rounded-xl sm:rounded-2xl text-center">
              <div className="text-2xl sm:text-4xl font-black text-amber-400 mb-0.5 sm:mb-2">24/7</div>
              <div className="text-[10px] sm:text-sm text-gray-400">خدمة عملاء</div>
            </div>
            <div className="glass-card p-3 sm:p-6 rounded-xl sm:rounded-2xl text-center">
              <div className="text-2xl sm:text-4xl font-black text-amber-400 mb-0.5 sm:mb-2">EG</div>
              <div className="text-[10px] sm:text-sm text-gray-400">صناعة محلية</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          قسم المنتجات الحديثة
          ═══════════════════════════════════════ */}
      <section className="py-16 sm:py-24 relative overflow-hidden bg-[#0b1120]">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-amber-900/10 via-transparent to-transparent" />

        <div className="container mx-auto px-3 sm:px-4 lg:px-6 relative z-10">
          {/* عنوان القسم */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 sm:mb-16 gap-3">
            <div>
              <span className="text-amber-400 font-bold tracking-wider text-xs sm:text-sm uppercase">
                وصل حديثاً
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white mt-1.5">
                تشكيلة مميزة
              </h2>
            </div>
            <Link
              href="/products"
              className="text-white hover:text-amber-400 font-bold flex items-center gap-1.5 transition text-sm sm:text-base touch-manipulation"
            >
              عرض كل المنتجات <ChevronLeft size={18} />
            </Link>
          </div>

          {/* حالة التحميل */}
          {loading && (
            <div className="text-center py-24 sm:py-32">
              <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-amber-500 mx-auto mb-4" />
              <p className="text-gray-400 text-sm sm:text-base">جاري تحميل الفخامة...</p>
            </div>
          )}

          {/* حالة الخطأ */}
          {error && !loading && (
            <div className="text-center py-16 sm:py-24 bg-red-900/20 border border-red-500/30 rounded-2xl px-6">
              <p className="text-red-400 font-bold text-base sm:text-lg mb-2">
                حدث خطأ أثناء تحميل المنتجات
              </p>
              <p className="text-gray-400 text-xs sm:text-sm mb-4 bg-black/30 inline-block px-4 py-1.5 rounded-lg max-w-full break-words">
                {error}
              </p>
              <p className="text-xs text-gray-500">
                يرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى.
              </p>
            </div>
          )}

          {/* شبكة المنتجات */}
          {!loading && !error && (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-7">
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className="fade-in-up"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <Link href={`/products/${product.id}`} className="block group h-full">
                    <div className="glass-card rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden h-full flex flex-col">
                      {/* الصورة */}
                      <div className="relative overflow-hidden aspect-[4/5] sm:aspect-[3/4]">
                        <img
                          src={product.image || product.images?.[0] || "/placeholder.png"}
                          alt={product.title || product.name}
                          className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                          loading="lazy"
                        />
                        {/* Overlay - يظهر دائماً على الموبايل، عند الـ hover على ديسكتوب */}
                        <div className="product-hover-overlay absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-center pb-6 sm:items-center sm:pb-0">
                          <span className="product-hover-btn bg-white text-black px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full font-bold transform translate-y-4 group-hover:translate-y-0 transition duration-300 text-xs sm:text-sm whitespace-nowrap">
                            عرض التفاصيل
                          </span>
                        </div>

                        {/* خصم */}
                        {product.old_price && product.old_price > product.price && (
                          <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-red-500 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full z-10">
                            {Math.round(((product.old_price - product.price) / product.old_price) * 100)}% خصم
                          </div>
                        )}
                      </div>

                      {/* تفاصيل المنتج */}
                      <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col justify-between">
                        <h3 className="text-xs sm:text-sm lg:text-base font-bold text-white mb-1.5 sm:mb-2 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem]">
                          {product.title || product.name}
                        </h3>

                        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 mt-auto">
                          {product.old_price && product.old_price > product.price && (
                            <span className="text-gray-500 line-through text-[10px] sm:text-xs decoration-red-500/50">
                              {product.old_price} ج.م
                            </span>
                          )}
                          <span className="text-amber-400 font-bold text-sm sm:text-base lg:text-lg">
                            {product.price} ج.م
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          قسم المميزات
          ═══════════════════════════════════════ */}
      <section className="py-12 sm:py-16 bg-[#0f172a] border-y border-white/5">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl hover:bg-white/[0.02] transition">
              <div className="p-2.5 sm:p-3 bg-amber-500/10 rounded-xl sm:rounded-2xl text-amber-500 shrink-0">
                <Truck size={26} />
              </div>
              <div className="text-right">
                <h4 className="text-white font-bold text-sm sm:text-lg">شحن سريع</h4>
                <p className="text-gray-400 text-xs sm:text-sm">توصيل لجميع المحافظات</p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl hover:bg-white/[0.02] transition">
              <div className="p-2.5 sm:p-3 bg-amber-500/10 rounded-xl sm:rounded-2xl text-amber-500 shrink-0">
                <ShieldCheck size={26} />
              </div>
              <div className="text-right">
                <h4 className="text-white font-bold text-sm sm:text-lg">ضمان الجودة</h4>
                <p className="text-gray-400 text-xs sm:text-sm">منتجات أصلية 100%</p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl hover:bg-white/[0.02] transition">
              <div className="p-2.5 sm:p-3 bg-amber-500/10 rounded-xl sm:rounded-2xl text-amber-500 shrink-0">
                <Phone size={26} />
              </div>
              <div className="text-right">
                <h4 className="text-white font-bold text-sm sm:text-lg">دعم فني</h4>
                <p className="text-gray-400 text-xs sm:text-sm">خدمة عملاء متميزة</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          الفوتر
          ═══════════════════════════════════════ */}
      <footer className="bg-[#020617] pt-12 sm:pt-20 pb-8 sm:pb-10 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-amber-500/5 rounded-full blur-[100px]" />

        <div className="container mx-auto px-3 sm:px-4 lg:px-6 relative z-10">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-10 sm:mb-12">
            {/* العمود 1: عن المتجر */}
            <div className="col-span-2 sm:col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
                </div>
                <span className="text-lg sm:text-2xl font-black text-amber-400">بيت الجوري</span>
              </div>
              <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-xs">
                وجهتكم الأولى للذوق الرفيع والأناقة المصرية الأصيلة في مجال النجف والتحف المنزلية.
              </p>
            </div>

            {/* العمود 2: روابط سريعة */}
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base mb-4 sm:mb-6">روابط سريعة</h4>
              <ul className="space-y-2.5 sm:space-y-3">
                <li>
                  <Link href="/" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">
                    الرئيسية
                  </Link>
                </li>
                <li>
                  <Link href="/products" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">
                    المنتجات
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">
                    قصتنا
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">
                    اتصل بنا
                  </Link>
                </li>
              </ul>
            </div>

            {/* العمود 3: تواصل معنا */}
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base mb-4 sm:mb-6">تواصل معنا</h4>
              <ul className="space-y-2.5 sm:space-y-3">
                <li className="flex items-center gap-2 text-gray-400 text-xs sm:text-sm">
                  <Phone size={13} className="text-amber-500 shrink-0" />
                  <a href="tel:+201015183003" className="hover:text-amber-400 transition" dir="ltr">01015183003</a>
                </li>
                <li className="flex items-center gap-2 text-gray-400 text-xs sm:text-sm">
                  <Phone size={13} className="text-amber-500 shrink-0" />
                  <a href="tel:+201220139070" className="hover:text-amber-400 transition" dir="ltr">01220139070</a>
                </li>
                <li className="flex items-center gap-2 text-gray-400 text-xs sm:text-sm">
                  <Mail size={13} className="text-amber-500 shrink-0" />
                  <a href="mailto:Ams.logistics.co@gmail.com" className="hover:text-amber-400 transition break-all">
                    Ams.logistics.co@gmail.com
                  </a>
                </li>
                <li className="flex items-start gap-2 text-gray-400 text-xs sm:text-sm">
                  <MapPin size={13} className="text-amber-500 shrink-0 mt-0.5" />
                  <span>بشالوش - ميت غمر - دقعلية</span>
                </li>
              </ul>
            </div>

            {/* العمود 4: النشرة البريدية */}
            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-white font-bold text-sm sm:text-base mb-4 sm:mb-6">النشرة البريدية</h4>
              <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">
                اشترك ليصلك كل جديد وعروضنا الحصرية
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.querySelector("input");
                  if (input?.value) {
                    input.value = "";
                    alert("تم الاشتراك بنجاح!");
                  }
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="email"
                  required
                  placeholder="بريدك الإلكتروني"
                  className="bg-white/5 border border-white/10 rounded-xl sm:rounded-lg px-3 sm:px-4 py-2.5 sm:py-2 text-white text-xs sm:text-sm w-full focus:outline-none focus:border-amber-500 transition"
                />
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl sm:rounded-lg transition text-xs sm:text-sm font-bold shrink-0 touch-manipulation active:scale-95"
                >
                  اشترك
                </button>
              </form>
            </div>
          </div>

          {/* حقوق النشر */}
          <div className="border-t border-white/5 pt-6 sm:pt-8 text-center text-gray-600 text-[10px] sm:text-xs">
            © {new Date().getFullYear()} بيت الجوري. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </>
  );
}