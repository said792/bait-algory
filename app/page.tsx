"use client";

import { supabase } from "@/lib/supabase/client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, Truck, ShieldCheck, Phone, Mail } from "lucide-react";
import Header from "@/components/Header";
import { useCart } from "@/store/cart";

interface Product {
  id: string;
  title: string;
  name: string;
  price: number;
  discount_price?: number | null;
  old_price?: number;
  image?: string;
  images?: string[];
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data: products, error } = await supabase
          .from("products")
          .select("*")
          .limit(6)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Supabase Error:", error);
          throw error;
        }
        if (products) {
          setProducts(products as Product[]);
        }
      } catch (error: any) {
        console.error("Error fetching products:", error);
        setError(error.message || "حدث خطأ غير معروف أثناء تحميل المنتجات.");
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  return (
    <>
      <style jsx global>{`
        body {
          background-color: var(--base);
          color: var(--body);
          overflow-x: hidden;
        }
        .hero-bg {
          background: radial-gradient(circle at 50% 50%, var(--hero-tint) 0%, var(--base) 100%);
          position: relative;
        }
        .fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
          transform: translateY(20px);
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
        .glass-card {
          background: var(--glass);
          backdrop-filter: blur(10px);
          border: 1px solid var(--glass-border);
          transition: all 0.4s ease;
        }
        .glass-card:hover {
          background: var(--glass-hover);
          border-color: var(--accent-500);
          transform: translateY(-10px);
          box-shadow: 0 20px 40px -5px var(--shadow-tint);
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-slow { animation: float 8s ease-in-out infinite; animation-delay: 2s; }
      `}</style>

      <Header />

      <section className="hero-bg min-h-screen flex items-center justify-center text-center relative overflow-hidden pt-20 px-4">
        <div className="absolute top-20 right-20 w-72 h-72 bg-amber-600/10 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-amber-900/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "2s" }}></div>

        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="hidden md:flex justify-end h-full min-h-100 relative animate-float">
              <img src="/logo.png" alt="شعار الامين لصناعة النجف" className="max-h-137.5 object-contain drop-shadow-[0_0_30px_rgba(251,191,36,0.3)] filter opacity-80 hover:opacity-100 transition-opacity duration-500" />
            </div>

            <div className="flex flex-col items-center text-center space-y-6 z-20">
              <span className="inline-block py-1 px-4 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm font-bold mb-4 fade-in-up">
                النجف الفاخر والتحف الأصيلة
              </span>

              <h1 className="text-5xl md:text-7xl font-black leading-tight text-body fade-in-up delay-100">
                جمال أصيل <br />
                <span className="bg-clip-text text-transparent bg-linear-to-r from-amber-300 via-amber-500 to-amber-700">في كل زاوية</span>
              </h1>

              <p className="text-lg md:text-xl text-dim leading-relaxed max-w-2xl fade-in-up delay-200">
                نقدم لكم تشكيلة مختارة من أرقى أنواع النجف، الثريات، والتحف التي تضفي فخامة وأناقة على منازلكم.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in-up delay-300 pt-4">
                <Link href="/products" className="group relative px-8 py-3 bg-linear-to-r from-amber-500 to-amber-700 text-white font-bold rounded-full text-lg transition hover:scale-105 shadow-[0_0_30px_rgba(245,158,11,0.4)]">
                  تسوق الآن
                  <ChevronLeft className="inline mr-2 group-hover:-translate-x-1 transition" />
                </Link>
                <Link href="/products" className="px-8 py-3 border-2 border-line text-body rounded-full text-lg font-bold hover:bg-hover-soft transition backdrop-blur-sm">
                  تصفح الكتالوج
                </Link>
              </div>
            </div>

            <div className="hidden md:flex justify-start h-full min-h-100 relative animate-float-slow">
              <img src="https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?q=80&w=1000&auto=format&fit=crop" alt="تحفة فنية" className="max-h-137.5 object-contain drop-shadow-[0_0_30px_rgba(251,191,36,0.3)] filter opacity-80 hover:opacity-100 transition-opacity duration-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-4xl mx-auto fade-in-up delay-300 relative z-20">
            <div className="glass-card p-6 rounded-2xl text-center">
              <div className="text-4xl font-black text-accent-400 mb-2">+500</div>
              <div className="text-sm text-dim">منتج حصري</div>
            </div>
            <div className="glass-card p-6 rounded-2xl text-center">
              <div className="text-4xl font-black text-accent-400 mb-2">24/7</div>
              <div className="text-sm text-dim">خدمة عملاء</div>
            </div>
            <div className="glass-card p-6 rounded-2xl text-center">
              <div className="text-4xl font-black text-accent-400 mb-2">EG</div>
              <div className="text-sm text-dim">صناعة محلية</div>
            </div>
          </div>
        </div>
      </section>

      {/* قسم المنتجات الحديثة */}
      <section className="py-24 relative overflow-hidden bg-deep">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-accent-900/10 via-transparent to-transparent"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
            <div>
              <span className="text-accent-400 font-bold tracking-wider text-sm uppercase fade-in-up">وصل حديثاً</span>
              <h2 className="text-4xl md:text-5xl font-black text-body mt-2 fade-in-up delay-100">تشكيلة مميزة</h2>
            </div>
            <Link href="/products" className="text-body hover:text-accent-400 font-bold flex items-center gap-2 transition">
              عرض كل المنتجات <ChevronLeft size={20} />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-32">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500 mx-auto mb-4"></div>
              <p className="text-dim">جاري تحميل الفخامة...</p>
            </div>
          ) : error ? (
            <div className="text-center py-32 bg-red-900/20 border border-red-500/50 rounded-2xl">
              <p className="text-red-400 font-bold text-lg mb-2">حدث خطأ أثناء تحميل المنتجات</p>
              <p className="text-dim text-sm mb-4 bg-black/30 inline-block px-4 py-1 rounded">{error}</p>
              <p className="text-xs text-faint mt-2">يرجى التحقق من الاتصال بالإنترنت وإعدادات قاعدة البيانات.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((product, index) => (
                <div key={product.id} className="fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="group">
                    <Link href={`/products/view?id=${product.id}`}>
                      <div className="glass-card rounded-3xl overflow-hidden h-full flex flex-col">
                        <div className="relative overflow-hidden aspect-4/5">
                          <img
                            src={product.image || product.images?.[0] || "/placeholder.png"}
                            alt={product.title || product.name}
                            className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                            <button className="bg-raised text-body px-6 py-2 rounded-full font-bold transform translate-y-4 group-hover:translate-y-0 transition duration-300">عرض التفاصيل</button>
                          </div>
                        </div>
                        <div className="p-6">
                          <h3 className="text-lg font-bold text-body mb-2 truncate">{product.title || product.name}</h3>

                          {/* منطق عرض السعر الموحد (سعر الخصم إن وجد) */}
                          <div className="flex items-center gap-2 mt-2">
                            {product.discount_price ? (
                              <>
                                <span className="text-dim-soft line-through text-sm decoration-red-500">
                                  {product.price} ج.م
                                </span>
                                <span className="text-accent-400 font-bold text-lg">
                                  {product.discount_price} ج.م
                                </span>
                              </>
                            ) : (
                              <span className="text-accent-400 font-bold text-lg">
                                {product.price} ج.م
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-base border-y border-line-soft">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent/10 rounded-xl text-accent-500"><Truck size={32} /></div>
            <div>
              <h4 className="text-body font-bold text-lg">شحن سريع</h4>
              <p className="text-dim text-sm">توصيل لجميع المحافظات</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent/10 rounded-xl text-accent-500"><ShieldCheck size={32} /></div>
            <div>
              <h4 className="text-body font-bold text-lg">ضمان الجودة</h4>
              <p className="text-dim text-sm">منتجات أصلية 100%</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent/10 rounded-xl text-accent-500"><Phone size={32} /></div>
            <div>
              <h4 className="text-body font-bold text-lg">دعم فني</h4>
              <p className="text-dim text-sm">خدمة عملاء متميزة</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-abyss pt-20 pb-10 border-t border-line-soft relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-500/5 rounded-full blur-[100px]"></div>

        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-1">
              <span className="text-2xl font-black text-accent-400 mb-6 block">الامين لصناعة النجف</span>
              <p className="text-dim text-sm leading-relaxed">
                وجهتكم الأولى للذوق الرفيع والأناقة المصرية الأصيلة في مجال النجف والتحف المنزلية.
              </p>
            </div>

            <div>
              <h4 className="text-body font-bold mb-6">روابط سريعة</h4>
              <ul className="space-y-3 text-dim">
                <li><Link href="/" className="hover:text-accent-400 transition">الرئيسية</Link></li>
                <li><Link href="/products" className="hover:text-accent-400 transition">المنتجات</Link></li>
                <li><Link href="/about" className="hover:text-accent-400 transition">قصتنا</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-body font-bold mb-6">تواصل معنا</h4>
              <ul className="space-y-3 text-dim">
                <li className="flex items-center gap-2"><Phone size={16} className="text-accent-500" /> +20 01015183003</li>
                <li className="flex items-center gap-2"><Phone size={16} className="text-accent-500" /> +20 01220139070</li>
                <li className="flex items-center gap-2">
                  <Mail size={16} className="text-accent-500 shrink-0" />
                  <a href="mailto:Ams.Logistics.co@gmail.com" className="hover:text-accent-400 transition break-all" dir="ltr">
                    Ams.Logistics.co@gmail.com
                  </a>
                </li>
                <li className="flex items-center gap-2">📍 بشالوش - ميت غمر - دقهلية </li>
              </ul>
            </div>

            <div>
              <h4 className="text-body font-bold mb-6">النشرة البريدية</h4>
              <div className="flex gap-2">
                <input type="email" placeholder="بريدك الإلكتروني" className="bg-hover-soft border border-line rounded-lg px-4 py-2 text-body w-full focus:outline-none focus:border-accent-500" />
                <button className="bg-accent-600 hover:bg-accent-700 text-white px-4 py-2 rounded-lg transition">اشترك</button>
              </div>
            </div>
          </div>

          <div className="border-t border-line-soft pt-8 text-center text-faint text-sm">
            © {new Date().getFullYear()} الامين لصناعة النجف. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </>
  );
}
