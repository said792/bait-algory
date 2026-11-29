"use client";

import Link from "next/link";
import { ShieldCheck, Star, Award, Mail } from "lucide-react";
import Header from "@/components/Header";
import { OFFICIAL_EMAIL } from "@/lib/constants";

export default function AboutPage() {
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
      `}</style>

      <Header />

      <section className="hero-bg pt-32 pb-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-black text-body mb-6">
            قصة <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-300 to-amber-600">الامين لصناعة النجف</span>
          </h1>
          <p className="text-xl text-dim max-w-2xl mx-auto">
            رحلة من الذوق الرفيع لنعكس فخامة المنازل المصرية والأصالة العربية.
          </p>
        </div>
      </section>

      <section className="py-20 bg-base">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-body mb-6">رؤيتنا ورسالتنا</h2>
              <p className="text-dim-strong mb-6 leading-relaxed text-lg">
                تأسس "الامين لصناعة النجف" على فكرة بسيطة ولكنه عظيمة: أن الإضاءة والديكور ليست مجرد وظائف، بل هي لغة تعبر عن هوية أصحاب المنزل ونظرتهم للجمال.
              </p>
              <p className="text-dim-strong mb-6 leading-relaxed text-lg">
                نسعى دائماً لتقديم أرقى قطع النجف والتحف التي تجمع بين الأصالة المصرية العريقة والتصاميم العصرية، ليصبح منزلك تحفة فنية تتحدث عنك.
              </p>

              <div className="grid grid-cols-2 gap-6 mt-8">
                <div className="bg-raised/50 p-6 rounded-2xl border border-line text-center">
                  <div className="text-accent-500 text-3xl mb-2">🏛️</div>
                  <h4 className="text-body font-bold">أصالة</h4>
                  <p className="text-xs text-dim-soft">تصاميم محلية خالصة</p>
                </div>
                <div className="bg-raised/50 p-6 rounded-2xl border border-line text-center">
                  <div className="text-accent-500 text-3xl mb-2">✨</div>
                  <h4 className="text-body font-bold">جودة</h4>
                  <p className="text-xs text-dim-soft">مواد خام ممتازة</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 bg-accent-500/20 rounded-3xl blur-2xl"></div>
              <img
                src="/hero.jpg"
                alt="عن الامين لصناعة النجف"
                className="relative rounded-3xl shadow-2xl w-full object-cover h-[500px] border border-line"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-deep">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-body mb-4">لماذا تختارنا؟</h2>
            <div className="w-20 h-1 bg-accent-500 mx-auto rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-raised/50 p-8 rounded-3xl border border-line hover:border-accent/30 transition group">
              <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent-500 mb-6 group-hover:scale-110 transition">
                <Award size={32} />
              </div>
              <h3 className="text-2xl font-bold text-body mb-3">خبرة طويلة</h3>
              <p className="text-dim">
                سنوات من الخبرة في اختيار أجمل القطع التي تناسب الذوق المصري الراقي.
              </p>
            </div>

            <div className="bg-raised/50 p-8 rounded-3xl border border-line hover:border-accent/30 transition group">
              <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent-500 mb-6 group-hover:scale-110 transition">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-2xl font-bold text-body mb-3">ضمان حقيقي</h3>
              <p className="text-dim">
                نضمن لك جودة كل منتج تقتنيه من الامين لصناعة النجف، مع خدمة ما بعد البيع.
              </p>
            </div>

            <div className="bg-raised/50 p-8 rounded-3xl border border-line hover:border-accent/30 transition group">
              <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent-500 mb-6 group-hover:scale-110 transition">
                <Star size={32} />
              </div>
              <h3 className="text-2xl font-bold text-body mb-3">تصاميم حصرية</h3>
              <p className="text-dim">
                تشكيلات متجددة دورية، لتظل دائماً في طليعة الأناقة والحداثة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* الفوتر */}
      <footer className="bg-abyss pt-20 pb-10 border-t border-line-soft">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-1">
              <span className="text-2xl font-black text-accent-400 mb-6 block">الامين لصناعة النجف</span>
              <p className="text-dim text-sm leading-relaxed">
                وجهتكم الأولى للذوق الرفيع والأناقة المصرية الأصيلة في مجال النجف والتحف و الادوات و المستلزمات المنزلية.
              </p>
            </div>
            <div>
              <h4 className="text-body font-bold mb-6">روابط سريعة</h4>
              <ul className="space-y-3 text-dim">
                <li><Link href="/" className="hover:text-accent-400 transition">الرئيسية</Link></li>
                <li><Link href="/products" className="hover:text-accent-400 transition">المنتجات</Link></li>
                <li><Link href="/about" className="hover:text-accent-400 transition">من نحن</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-body font-bold mb-6">تواصل معنا</h4>
              <ul className="space-y-3 text-dim">
                <li dir="ltr" className="text-right">+20 01015183003</li>
                <li dir="ltr" className="text-right">+20 01220139070</li>
                <li className="flex items-center gap-2">
                  <Mail size={15} className="text-accent-500 shrink-0" />
                  <a href={`mailto:${OFFICIAL_EMAIL}`} className="hover:text-accent-400 transition break-all" dir="ltr">
                    Ams.Logistics.co@gmail.com
                  </a>
                </li>
                <li>📍 بشالوش - ميت غمر - دقهلية</li>
              </ul>
            </div>
            <div>
              <h4 className="text-body font-bold mb-6">ساعات العمل</h4>
              <ul className="space-y-3 text-dim">
                <li>السبت - الخميس: 9 ص - 10 م</li>
                <li>الجمعة: من بعد الصلاة</li>
              </ul>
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
