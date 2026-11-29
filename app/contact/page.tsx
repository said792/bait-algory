"use client";

import Link from "next/link";
import { useState } from "react";
import { Phone, Mail, MapPin, Send, CheckCircle, AlertCircle } from "lucide-react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase/client";
import { OFFICIAL_EMAIL } from "@/lib/constants";

export default function ContactPage() {
  // حالة الإرسال
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error" | "fallback">("idle");
  const [lastSubmission, setLastSubmission] = useState({ name: "", email: "", phone: "", message: "" });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // بناء رابط mailto كبديل احتياطي
  const buildMailto = (data: { name: string; email: string; phone: string; message: string }) => {
    const subject = encodeURIComponent(`رسالة من ${data.name} — موقع الامين لصناعة النجف`);
    const body = encodeURIComponent(
      `الاسم: ${data.name}\nالبريد: ${data.email}\nالهاتف: ${data.phone}\n\nالرسالة:\n${data.message}`
    );
    return `mailto:${OFFICIAL_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("loading");
    setLastSubmission(formData);

    try {
      // حفظ الرسالة في جدول messages بقاعدة البيانات
      const { error } = await supabase.from("messages").insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      });

      if (error) {
        console.error("Supabase insert error:", error);
        setFormStatus("fallback");
      } else {
        setFormStatus("success");
        setFormData({ name: "", email: "", phone: "", message: "" });
      }
    } catch (error) {
      console.error("Error:", error);
      setFormStatus("fallback");
    }
  };

  return (
    <>
      <Header />

      <section className="pt-32 pb-20 bg-[radial-gradient(ellipse_at_top,var(--hero-tint)_0%,var(--base)_100%)]">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-black text-body mb-6">
            تواصل <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-300 to-amber-600">معنا</span>
          </h1>
          <p className="text-xl text-dim max-w-2xl mx-auto">
            نحن هنا لخدمتك والإجابة على استفساراتك. لا تتردد في التواصل معنا في أي وقت.
          </p>
        </div>
      </section>

      <section className="py-20 bg-base">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid lg:grid-cols-3 gap-12">

            {/* نموذج الاتصال (يسار) */}
            <div className="lg:col-span-2">
              <div className="bg-raised/50 backdrop-blur-md border border-line p-8 md:p-12 rounded-3xl shadow-2xl">
                <h2 className="text-3xl font-black text-body mb-8">أرسل رسالة</h2>

                {/* رسالة النجاح */}
                {formStatus === "success" && (
                  <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 flex items-center gap-3">
                    <CheckCircle size={20} />
                    <div>
                      <p className="font-bold">تم إرسال الرسالة بنجاح!</p>
                      <p className="text-sm text-green-300">سنقوم بالرد عليك في أقرب وقت.</p>
                    </div>
                  </div>
                )}

                {/* رسالة الخطأ */}
                {formStatus === "error" && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 flex items-center gap-3">
                    <AlertCircle size={20} />
                    <div>
                      <p className="font-bold">حدث خطأ</p>
                      <p className="text-sm text-red-300">يرجى المحاولة مرة أخرى لاحقاً.</p>
                    </div>
                  </div>
                )}

                {/* حالة البديل: إرسال بالبريد مباشرة */}
                {formStatus === "fallback" && (
                  <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
                    <p className="font-bold flex items-center gap-2 mb-2">
                      <AlertCircle size={18} />
                      تعذر الحفظ التلقائي للرسالة
                    </p>
                    <p className="text-sm text-amber-300 mb-3">
                      يمكنك مراسلتنا مباشرة على بريدنا الرسمي عبر زر الإرسال بالبريد أدناه، وسيتم فتح تطبيق البريد برسالتك جاهزة.
                    </p>
                    <a
                      href={buildMailto(lastSubmission)}
                      className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl transition text-sm"
                    >
                      <Mail size={16} />
                      الإرسال بالبريد الرسمي
                    </a>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-dim text-sm mb-2 ml-1">الاسم</label>
                      <input
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        disabled={formStatus === "loading" || formStatus === "success"}
                        className="w-full bg-deep border border-line rounded-xl px-4 py-3.5 text-body placeholder-faint focus:border-accent/50 focus:outline-none transition"
                        placeholder="الاسم الكامل"
                      />
                    </div>
                    <div>
                      <label className="block text-dim text-sm mb-2 ml-1">البريد الإلكتروني</label>
                      <input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={formStatus === "loading" || formStatus === "success"}
                        className="w-full bg-deep border border-line rounded-xl px-4 py-3.5 text-body placeholder-faint focus:border-accent/50 focus:outline-none transition"
                        placeholder="email@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-dim text-sm mb-2 ml-1">رقم الهاتف</label>
                    <input
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={formStatus === "loading" || formStatus === "success"}
                      className="w-full bg-deep border border-line rounded-xl px-4 py-3.5 text-body placeholder-faint focus:border-accent/50 focus:outline-none transition"
                      placeholder="01xxxxxxxxx"
                    />
                  </div>

                  <div>
                    <label className="block text-dim text-sm mb-2 ml-1">الرسالة</label>
                    <textarea
                      name="message"
                      rows={5}
                      required
                      value={formData.message}
                      onChange={handleChange}
                      disabled={formStatus === "loading" || formStatus === "success"}
                      className="w-full bg-deep border border-line rounded-xl px-4 py-3.5 text-body placeholder-faint focus:border-accent/50 focus:outline-none transition resize-none"
                      placeholder="اكتب رسالتك هنا..."></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={formStatus === "loading" || formStatus === "success"}
                    className="group w-full flex items-center justify-center gap-2 px-8 py-4 bg-linear-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_-5px_rgba(245,158,11,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {formStatus === "loading" ? (
                      <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full"></span>
                    ) : (
                      <>
                        <Send size={20} />
                        {formStatus === "success" ? "تم الإرسال" : "إرسال الرسالة"}
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* معلومات الاتصال (يمين) */}
            <div className="space-y-6">
              <div className="bg-raised/50 backdrop-blur-md border border-line p-6 rounded-3xl hover:border-accent/30 transition">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-accent/10 rounded-xl text-accent-500">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 className="text-body font-bold text-lg">رقم الهاتف</h4>
                    <p className="text-dim" dir="ltr">+20 01015183003</p>
                    <p className="text-dim" dir="ltr">+20 01220139070</p>
                    <p className="text-dim-soft text-sm">متاح من 9 ص - 10 م</p>
                  </div>
                </div>
              </div>

              <div className="bg-raised/50 backdrop-blur-md border border-line p-6 rounded-3xl hover:border-accent/30 transition">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-accent/10 rounded-xl text-accent-500">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h4 className="text-body font-bold text-lg">البريد الإلكتروني الرسمي</h4>
                    <a href={`mailto:${OFFICIAL_EMAIL}`} className="text-accent-400 hover:text-accent-300 transition break-all" dir="ltr">
                      Ams.Logistics.co@gmail.com
                    </a>
                    <p className="text-dim-soft text-sm">نرد خلال 24 ساعة</p>
                  </div>
                </div>
              </div>

              <div className="bg-raised/50 backdrop-blur-md border border-line p-6 rounded-3xl hover:border-accent/30 transition">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-accent/10 rounded-xl text-accent-500">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="text-body font-bold text-lg">العنوان</h4>
                    <p className="text-dim">الدقهلية ,ميت غمر, بشالوش</p>
                    <p className="text-dim-soft text-sm">امام صيدلية المسلمانى طريق ميت غمر ديرب نجم</p>
                  </div>
                </div>
              </div>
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
                وجهتكم الأولى للذوق الرفيع والأناقة المصرية الأصيلة في مجال النجف والتحف المنزلية.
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
                <li>
                  <a href={`mailto:${OFFICIAL_EMAIL}`} className="hover:text-accent-400 transition break-all" dir="ltr">
                    Ams.Logistics.co@gmail.com
                  </a>
                </li>
                <li>📍 بشالوش - ميت غمر - الدقهلية</li>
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
