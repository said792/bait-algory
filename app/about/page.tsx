"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  Search,
  ShoppingCart,
  Menu,
  ChevronLeft,
  ShieldCheck,
  Star,
  Award,
  LockKeyhole,
  PackageSearch,
  X,
  Truck,
  Phone,
  Mail,
  MapPin,
  Gem,
  Eye,
  Target,
} from "lucide-react";
import { useCart } from "@/store/cart";

/* ═══════════════════════════════════════════
   الهيدر (نسخة مطابقة للصفحة الرئيسية)
   ═══════════════════════════════════════════ */
function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { items } = useCart();
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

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
    { href: "/about", label: "من نحن", highlight: true },
    { href: "/contact", label: "اتصل بنا" },
  ];

  return (
    <>
      <header className="fixed top-0 w-full z-50 transition-all duration-300">
        <div
          className={`absolute inset-0 transition-all duration-300 ${
            isScrolled
              ? "bg-[#0f172a]/90 backdrop-blur-xl border-b border-amber-500/20 shadow-lg shadow-black/20"
              : "bg-transparent"
          }`}
        />
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl relative">
          <nav className="flex justify-between items-center h-16 sm:h-20">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden text-amber-500 p-2 -mr-2 touch-manipulation"
              aria-label="فتح القائمة"
            >
              <Menu size={24} />
            </button>

            <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden group-hover:scale-110 transition shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
              </div>
              <span className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 hidden sm:block">
                بيت الجوري
              </span>
            </Link>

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

            <div className="flex items-center gap-1 sm:gap-2 lg:gap-4">
              <Link
                href="/orders"
                className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-amber-400 transition"
              >
                <PackageSearch size={15} />
                <span>تتبع الطلب</span>
              </Link>
              <Link
                href="/admin/login"
                className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-amber-400 transition"
              >
                <LockKeyhole size={15} />
                <span>الإدارة</span>
              </Link>

              <div className="relative">
                {isSearchOpen ? (
                  <form
                    onSubmit={handleSearch}
                    className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center bg-[#1e293b] border border-amber-500/30 rounded-full overflow-hidden"
                  >
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث..."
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

      {/* قائمة الموبايل */}
      {isMobileMenuOpen && (
        <>
          <div onClick={closeMenu} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] md:hidden" />
          <div className="fixed bottom-0 left-0 right-0 z-[70] md:hidden animate-[slideUp_0.3s_ease-out]">
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1e293b] rounded-t-3xl border-t border-amber-500/30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] max-h-[85vh] flex flex-col"
            >
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-600 rounded-full" />
              </div>
              <div className="flex items-center justify-between px-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                    <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
                  </div>
                  <span className="font-bold text-white">بيت الجوري</span>
                </div>
                <button onClick={closeMenu} className="p-2 text-gray-400 hover:text-white transition touch-manipulation" aria-label="إغلاق">
                  <X size={22} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-2 px-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`flex items-center gap-3 px-4 py-4 rounded-2xl text-base font-bold transition touch-manipulation ${
                      link.highlight ? "text-amber-400 bg-amber-500/10" : "text-white hover:bg-white/5"
                    }`}
                  >
                    <ChevronLeft size={18} className="opacity-50" />
                    {link.label}
                  </Link>
                ))}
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
    </>
  );
}

/* ═══════════════════════════════════════════
   صفحة من نحن
   ═══════════════════════════════════════════ */
export default function AboutPage() {
  const features = [
    {
      icon: Award,
      title: "خبرة طويلة",
      desc: "سنوات من الخبرة في اختيار أجمل القطع التي تناسب الذوق المصري الراقي.",
    },
    {
      icon: ShieldCheck,
      title: "ضمان حقيقي",
      desc: "نضمن لك جودة كل منتج تقتنيه من بيت الجوري، مع خدمة ما بعد البيع.",
    },
    {
      icon: Star,
      title: "تصاميم حصرية",
      desc: "تشكيلات متجددة دورية، لتظل دائماً في طليعة الأناقة والحداثة.",
    },
    {
      icon: Gem,
      title: "فخامة لا مثيل لها",
      desc: "نختار لك أروع القطع التي تعكس ذوقك الرفيع وتضفي بهاءً على منزلك.",
    },
    {
      icon: Eye,
      title: "اهتمام بالتفاصيل",
      desc: "كل قطعة تمر بفحص دقيق قبل التسليم لضمان وصولها بأفضل حالة.",
    },
    {
      icon: Target,
      title: "أسعار تنافسية",
      desc: "نوفر لك أفضل المنتجات بأسعار مناسبة دون التنازل عن الجودة.",
    },
  ];

  const values = [
    {
      emoji: "🏛️",
      title: "أصالة",
      desc: "تصاميم محلية خالصة",
    },
    {
      emoji: "✨",
      title: "جودة",
      desc: "مواد خام ممتازة",
    },
    {
      emoji: "🤝",
      title: "ثقة",
      desc: "آلاف العملاء الراضين",
    },
    {
      emoji: "🚚",
      title: "سرعة",
      desc: "توصيل سريع وآمن",
    },
  ];

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        .fade-in { animation: fadeInUp 0.6s ease-out forwards; opacity: 0; }
        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }
        .delay-3 { animation-delay: 0.3s; }
        .delay-4 { animation-delay: 0.4s; }
        .delay-5 { animation-delay: 0.5s; }
        .float { animation: float 6s ease-in-out infinite; }
      `}</style>

      <Header />

      {/* ═══════ هيرو ═══════ */}
      <section className="bg-[radial-gradient(ellipse_at_50%_30%,#1e1b4b_0%,#0f172a_70%)] pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-16 md:pb-20 relative overflow-hidden">
        <div className="absolute top-10 left-10 w-48 sm:w-72 h-48 sm:h-72 bg-amber-600/10 rounded-full blur-[80px] sm:blur-[100px] animate-pulse" />
        <div className="absolute bottom-10 right-10 w-64 sm:w-96 h-64 sm:h-96 bg-purple-900/15 rounded-full blur-[100px] sm:blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />

        <div className="container mx-auto px-3 sm:px-4 lg:px-6 text-center relative z-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white mb-3 sm:mb-4 md:mb-6 fade-in">
            قصة{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-500 to-amber-600">
              بيت الجوري
            </span>
          </h1>
          <p className="text-sm sm:text-base md:text-xl text-gray-400 max-w-2xl mx-auto fade-in delay-1">
            رحلة من الذوق الرفيع لنعكس فخامة المنازل المصرية والأصالة العربية.
          </p>
        </div>
      </section>

      {/* ═══════ رؤيتنا ورسالتنا ═══════ */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#0f172a]">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-center">
            {/* النص */}
            <div className="fade-in delay-1">
              <span className="inline-block text-amber-500 font-bold text-xs sm:text-sm tracking-wider uppercase mb-3 sm:mb-4">
                من نحن
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-5 sm:mb-6 leading-tight">
                رؤيتنا <span className="text-amber-400">ورسالتنا</span>
              </h2>
              <p className="text-gray-300 text-sm sm:text-base md:text-lg mb-4 sm:mb-5 leading-relaxed">
                تأسس &quot;بيت الجوري&quot; على فكرة بسيطة ولكن عظيمة: أن الإضاءة والديكور ليست مجرد وظائف، بل هي لغة تعبر عن هوية أصحاب المنزل ونظرتهم للجمال.
              </p>
              <p className="text-gray-400 text-sm sm:text-base md:text-lg mb-6 sm:mb-8 leading-relaxed">
                نسعى دائماً لتقديم أرقى قطع النجف والتحف التي تجمع بين الأصالة المصرية العريقة والتصاميم العصرية، ليصبح منزلك تحفة فنية تتحدث عنك.
              </p>

              {/* قيم صغيرة */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {values.map((v, i) => (
                  <div
                    key={i}
                    className="bg-white/[0.03] border border-white/[0.06] p-3 sm:p-4 rounded-xl sm:rounded-2xl text-center hover:border-amber-500/30 transition"
                  >
                    <div className="text-xl sm:text-2xl mb-1 sm:mb-2">{v.emoji}</div>
                    <h4 className="text-white font-bold text-xs sm:text-sm">{v.title}</h4>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">{v.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* الصورة */}
            <div className="relative fade-in delay-2">
              <div className="absolute -inset-3 sm:-inset-4 bg-amber-500/15 rounded-2xl sm:rounded-3xl blur-2xl" />
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-[4/3] sm:aspect-auto sm:h-[400px] md:h-[500px]">
                <img
                  src="https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?q=80&w=1000&auto=format&fit=crop"
                  alt="عن بيت الجوري"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {/* overlay خفيف */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/40 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ لماذا تختارنا ═══════ */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#0b1120] relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-amber-900/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto px-3 sm:px-4 lg:px-6 relative z-10">
          <div className="text-center mb-10 sm:mb-14 md:mb-16">
            <span className="text-amber-500 font-bold text-xs sm:text-sm tracking-wider uppercase fade-in">
              مميزاتنا
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mt-2 mb-3 sm:mb-4 fade-in delay-1">
              لماذا تختارنا؟
            </h2>
            <div className="w-16 sm:w-20 h-1 bg-gradient-to-l from-amber-500 to-amber-600 mx-auto rounded-full fade-in delay-2" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  className={`bg-white/[0.03] border border-white/[0.06] p-5 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl hover:border-amber-500/30 hover:bg-white/[0.06] transition-all duration-400 hover:-translate-y-1.5 hover:shadow-xl group fade-in delay-${Math.min(i + 1, 5)}`}
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-amber-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-amber-500 mb-4 sm:mb-6 group-hover:scale-110 transition">
                    <Icon size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" />
                  </div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-2 sm:mb-3">
                    {feat.title}
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm md:text-base leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════ أرقامنا ═══════ */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#0f172a]">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6">
          <div className="bg-gradient-to-l from-amber-600/10 via-[#1e293b]/50 to-purple-900/10 border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
              <div className="fade-in">
                <div className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-400 mb-1 sm:mb-2">+500</div>
                <div className="text-xs sm:text-sm text-gray-400">منتج حصري</div>
              </div>
              <div className="fade-in delay-1">
                <div className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-400 mb-1 sm:mb-2">+1000</div>
                <div className="text-xs sm:text-sm text-gray-400">عميل سعيد</div>
              </div>
              <div className="fade-in delay-2">
                <div className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-400 mb-1 sm:mb-2">24/7</div>
                <div className="text-xs sm:text-sm text-gray-400">خدمة عملاء</div>
              </div>
              <div className="fade-in delay-3">
                <div className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-400 mb-1 sm:mb-2">EG</div>
                <div className="text-xs sm:text-sm text-gray-400">صناعة محلية</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ دعوة للتواصل ═══════ */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#0b1120]">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6">
          <div className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3 sm:mb-4">
                جاهز لتجربة <span className="text-amber-400">الفخامة؟</span>
              </h2>
              <p className="text-gray-400 text-sm sm:text-base md:text-lg mb-6 sm:mb-8 max-w-lg mx-auto">
                تواصل معنا الآن أو تصفح تشكيلتنا واكتشف كيف يمكن لبيت الجوري أن يضيف لمسة من الأناقة لمنزلك.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] text-sm sm:text-base touch-manipulation active:scale-95"
                >
                  تصفح المنتجات
                  <ChevronLeft size={18} />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 border-2 border-white/10 text-white rounded-xl sm:rounded-2xl font-bold hover:bg-white/5 transition text-sm sm:text-base touch-manipulation"
                >
                  <Phone size={18} />
                  تواصل معنا
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ الفوتر ═══════ */}
      <footer className="bg-[#020617] pt-12 sm:pt-20 pb-8 sm:pb-10 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-amber-500/5 rounded-full blur-[100px]" />
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 relative z-10">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-10 sm:mb-12">
            <div className="col-span-2 sm:col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  <img src="/logo.png" alt="بيت الجوري" className="w-full h-full object-contain" />
                </div>
                <span className="text-lg sm:text-2xl font-black text-amber-400">بيت الجوري</span>
              </div>
              <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-xs">
                وجهتكم الأولى للذوق الرفيع والأناقة المصرية الأصيلة في مجال النجف والتحف والمستلزمات المنزلية.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm sm:text-base mb-4 sm:mb-6">روابط سريعة</h4>
              <ul className="space-y-2.5 sm:space-y-3">
                <li><Link href="/" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">الرئيسية</Link></li>
                <li><Link href="/products" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">المنتجات</Link></li>
                <li><Link href="/about" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">قصتنا</Link></li>
                <li><Link href="/contact" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition">اتصل بنا</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm sm:text-base mb-4 sm:mb-6">تواصل معنا</h4>
              <ul className="space-y-2.5 sm:space-y-3">
                <li>
                  <a href="tel:+201015183003" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition flex items-center gap-1.5" dir="ltr">
                    <Phone size={12} className="text-amber-500 shrink-0" />
                    01015183003
                  </a>
                </li>
                <li>
                  <a href="tel:+201220139070" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition flex items-center gap-1.5" dir="ltr">
                    <Phone size={12} className="text-amber-500 shrink-0" />
                    01220139070
                  </a>
                </li>
                <li>
                  <a href="mailto:Ams.logistics.co@gmail.com" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition flex items-center gap-1.5">
                    <Mail size={12} className="text-amber-500 shrink-0" />
                    Ams.logistics.co@gmail.com
                  </a>
                </li>
                <li className="flex items-start gap-1.5 text-gray-400 text-xs sm:text-sm">
                  <MapPin size={12} className="text-amber-500 shrink-0 mt-0.5" />
                  <span>بشالوش - ميت غمر - دقهلية</span>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-white font-bold text-sm sm:text-base mb-4 sm:mb-6">النشرة البريدية</h4>
              <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">اشترك ليصلك كل جديد وعروضنا الحصرية</p>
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

          <div className="border-t border-white/5 pt-6 sm:pt-8 text-center text-gray-600 text-[10px] sm:text-xs">
            © {new Date().getFullYear()} بيت الجوري. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </>
  );
}