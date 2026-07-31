"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  Search,
  ShoppingCart,
  Menu,
  ChevronLeft,
  Phone,
  Mail,
  MapPin,
  Send,
  LockKeyhole,
  PackageSearch,
  CheckCircle,
  AlertCircle,
  X,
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
    { href: "/about", label: "من نحن" },
    { href: "/contact", label: "اتصل بنا", highlight: true },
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
          <div
            onClick={closeMenu}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] md:hidden"
          />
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
   صفحة اتصل بنا
   ═══════════════════════════════════════════ */
export default function ContactPage() {
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("loading");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormStatus("success");
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        setFormStatus("error");
      }
    } catch {
      setFormStatus("error");
    }
  };

  const contactCards = [
    {
      icon: Phone,
      title: "رقم الهاتف",
      lines: ["01015183003", "01220139070"],
      note: "متاح من 9 صباحاً - 10 مساءً",
      links: ["tel:+201015183003", "tel:+201220139070"],
    },
    {
      icon: Mail,
      title: "البريد الإلكتروني",
      // ✅ تم تغيير الإيميل هنا
      lines: ["Ams.logistics.co@gmail.com"], 
      note: "نرد خلال 24 ساعة",
      // ✅ تم تغيير الرابط هنا
      links: ["mailto:Ams.logistics.co@gmail.com"], 
    },
    {
      icon: MapPin,
      title: "العنوان",
      lines: ["الدقهلية، ميت غمر، بشالوش"],
      note: "أمام صيدلية المسلماني طريق ميت غمر ديرب نجم",
      links: [],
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
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }
        .delay-3 { animation-delay: 0.3s; }
      `}</style>

      <Header />

      {/* ═══════ هيرو ═══════ */}
      <section className="bg-[radial-gradient(ellipse_at_50%_30%,#1e1b4b_0%,#0f172a_70%)] pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-16 md:pb-20 relative overflow-hidden">
        <div className="absolute top-10 right-10 w-48 sm:w-72 h-48 sm:h-72 bg-amber-600/10 rounded-full blur-[80px] sm:blur-[100px] animate-pulse" />

        <div className="container mx-auto px-3 sm:px-4 lg:px-6 text-center relative z-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white mb-3 sm:mb-4 md:mb-6 fade-in-up">
            تواصل{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-500 to-amber-600">
              معنا
            </span>
          </h1>
          <p className="text-sm sm:text-base md:text-xl text-gray-400 max-w-2xl mx-auto fade-in-up delay-1">
            نحن هنا لخدمتك والإجابة على استفساراتك. لا تتردد في التواصل
            معنا في أي وقت.
          </p>
        </div>
      </section>

      {/* ═══════ المحتوى الرئيسي ═══════ */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#0f172a]">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-12">
            {/* ═══ نموذج الاتصال ═══ */}
            <div className="lg:col-span-2 fade-in-up delay-1">
              <div className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl shadow-2xl">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-6 sm:mb-8">
                  أرسل رسالة
                </h2>

                {/* نجاح */}
                {formStatus === "success" && (
                  <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl sm:rounded-2xl text-emerald-400 flex items-start gap-3 fade-in-up">
                    <CheckCircle size={22} className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-sm sm:text-base">تم إرسال الرسالة بنجاح!</p>
                      <p className="text-xs sm:text-sm text-emerald-300/80 mt-0.5">
                        سنقوم بالرد عليك في أقرب وقت ممكن.
                      </p>
                    </div>
                  </div>
                )}

                {/* خطأ */}
                {formStatus === "error" && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl sm:rounded-2xl text-red-400 flex items-start gap-3 fade-in-up">
                    <AlertCircle size={22} className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-sm sm:text-base">حدث خطأ أثناء الإرسال</p>
                      <p className="text-xs sm:text-sm text-red-300/80 mt-0.5">
                        يرجى المحاولة مرة أخرى أو التواصل عبر الواتساب.
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label className="block text-gray-400 text-xs sm:text-sm mb-2 font-medium">
                        الاسم <span className="text-red-400">*</span>
                      </label>
                      <input
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        disabled={formStatus === "loading" || formStatus === "success"}
                        className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 focus:outline-none transition disabled:opacity-50"
                        placeholder="الاسم الكامل"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-xs sm:text-sm mb-2 font-medium">
                        البريد الإلكتروني
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={formStatus === "loading" || formStatus === "success"}
                        className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 focus:outline-none transition disabled:opacity-50"
                        placeholder="email@example.com"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-xs sm:text-sm mb-2 font-medium">
                      رقم الهاتف <span className="text-red-400">*</span>
                    </label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={formStatus === "loading" || formStatus === "success"}
                      className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 focus:outline-none transition disabled:opacity-50"
                      placeholder="مثال: 01015183003"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 text-xs sm:text-sm mb-2 font-medium">
                      الرسالة <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      disabled={formStatus === "loading" || formStatus === "success"}
                      className="w-full bg-[#0b1120] border border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:py-3.5 text-white text-sm sm:text-base placeholder-gray-600 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 focus:outline-none transition resize-none disabled:opacity-50"
                      placeholder="اكتب رسالتك هنا بالتفصيل..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={formStatus === "loading" || formStatus === "success"}
                    className="group w-full flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-l from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none text-sm sm:text-base touch-manipulation active:scale-[0.98]"
                  >
                    {formStatus === "loading" ? (
                      <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full" />
                    ) : (
                      <>
                        <Send size={18} />
                        {formStatus === "success" ? "تم الإرسال ✓" : "إرسال الرسالة"}
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* ═══ معلومات الاتصال ═══ */}
            <div className="space-y-4 sm:space-y-6 fade-in-up delay-2">
              {contactCards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <div
                    key={index}
                    className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 p-5 sm:p-6 rounded-2xl sm:rounded-3xl hover:border-amber-500/30 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="p-2.5 sm:p-3 bg-amber-500/10 rounded-xl sm:rounded-2xl text-amber-500 shrink-0">
                        <Icon size={22} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-white font-bold text-sm sm:text-lg mb-1.5 sm:mb-2">
                          {card.title}
                        </h4>
                        {card.lines.map((line, li) =>
                          card.links[li] ? (
                            <a
                              key={li}
                              href={card.links[li]}
                              className="text-gray-400 text-xs sm:text-sm block hover:text-amber-400 transition break-all"
                              dir={li < 2 && index === 0 ? "ltr" : "ltr"}
                            >
                              {line}
                            </a>
                          ) : (
                            <p key={li} className="text-gray-400 text-xs sm:text-sm">
                              {line}
                            </p>
                          )
                        )}
                        <p className="text-gray-500 text-[10px] sm:text-xs mt-1.5 sm:mt-2">
                          {card.note}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* واتساب سريع */}
              <a
                href="https://wa.me/201015183003"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-5 sm:px-6 py-3.5 sm:py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl sm:rounded-3xl transition text-sm sm:text-base touch-manipulation active:scale-[0.98] shadow-lg shadow-green-500/20"
              >
                <svg
                  className="w-5 h-5 sm:w-6 sm:h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                تواصل عبر الواتساب
              </a>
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
                وجهتكم الأولى للذوق الرفيع والأناقة المصرية الأصيلة في مجال النجف والتحف المنزلية.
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
                  <a href="tel:+201015183003" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition" dir="ltr">01015183003</a>
                </li>
                <li>
                  <a href="tel:+201220139070" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition" dir="ltr">01220139070</a>
                </li>
                <li>
                  {/* ✅ تم تغيير الإيميل في الفوتر أيضاً */}
                  <a href="mailto:Ams.logistics.co@gmail.com" className="text-gray-400 text-xs sm:text-sm hover:text-amber-400 transition break-all" dir="ltr">Ams.logistics.co@gmail.com</a>
                </li>
                <li className="flex items-start gap-1.5 text-gray-400 text-xs sm:text-sm">
                  <MapPin size={12} className="text-amber-500 shrink-0 mt-0.5" />
                  <span>بشالوش - ميت غمر - دقعلية</span>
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