import Link from "next/link";
import { CheckCircle, PackageSearch, Home, Sparkles } from "lucide-react";

export default function CheckoutSuccessPage() {
  return (
    <>
      <style>{`
        @keyframes scaleIn {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .icon-scale { animation: scaleIn 0.6s ease-out forwards; }
        .fade-1 { animation: fadeInUp 0.5s ease-out 0.3s forwards; opacity: 0; }
        .fade-2 { animation: fadeInUp 0.5s ease-out 0.5s forwards; opacity: 0; }
        .fade-3 { animation: fadeInUp 0.5s ease-out 0.7s forwards; opacity: 0; }
        .float { animation: float 3s ease-in-out infinite; }
      `}</style>

      <main className="min-h-screen bg-[#0f172a] flex items-center justify-center pt-20 sm:pt-24 md:pt-28 pb-16 sm:pb-20 px-3 sm:px-4 relative overflow-hidden">
        {/* توهج خلفي */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[600px] sm:h-[600px] bg-green-500/5 rounded-full blur-[80px] sm:blur-[120px] pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-48 h-48 sm:w-72 sm:h-72 bg-amber-500/5 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-2xl text-center">
          {/* الكارت الزجاجي */}
          <div className="bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 lg:p-16 shadow-2xl mx-auto relative overflow-hidden">
            {/* خطوط زخرفية */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-l from-green-500 via-emerald-400 to-amber-500" />

            {/* أيقونة النجاح */}
            <div className="relative inline-flex justify-center items-center w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 mb-6 sm:mb-8 icon-scale">
              <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse" />
              <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 bg-[#0b1120] rounded-full border-2 border-green-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.2)] float">
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 text-green-500" />
              </div>
            </div>

            {/* نجوم صغيرة زخرفية */}
            <div className="flex justify-center gap-2 mb-4 sm:mb-6 fade-1">
              {[...Array(3)].map((_, i) => (
                <Sparkles
                  key={i}
                  size={14}
                  className="text-amber-400/60 float"
                  style={{ animationDelay: `${i * 0.3}s` }}
                />
              ))}
            </div>

            {/* النصوص */}
            <div className="fade-1">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white mb-3 sm:mb-4 leading-tight">
                تم استلام طلبك{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
                  بنجاح!
                </span>
              </h1>
            </div>

            <p className="text-gray-400 mb-8 sm:mb-10 text-sm sm:text-base md:text-lg max-w-lg mx-auto leading-relaxed fade-2">
              شكراً لك على تفضيلك متجر{" "}
              <span className="text-amber-400 font-bold">بيت الجوري</span>.
              <br className="hidden sm:block" />
              {" "}سنقوم بمراجعة طلبك والتواصل معك فوراً لتأكيد التوصيل.
            </p>

            {/* الأزرار */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center fade-3">
              <Link
                href="/orders"
                className="group flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-l from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-5px_rgba(34,197,94,0.4)] w-full sm:w-auto text-sm sm:text-base touch-manipulation active:scale-95"
              >
                <PackageSearch className="w-4 h-4 sm:w-5 sm:h-5" />
                تتبع الطلب
              </Link>

              <Link
                href="/"
                className="group flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-transparent border border-white/10 hover:bg-white/5 text-gray-300 hover:text-white font-bold rounded-xl sm:rounded-2xl transition-all duration-300 w-full sm:w-auto text-sm sm:text-base touch-manipulation active:scale-95"
              >
                <Home className="w-4 h-4 sm:w-5 sm:h-5" />
                العودة للرئيسية
              </Link>
            </div>

            {/* ملاحظة صغيرة */}
            <p className="text-[10px] sm:text-xs text-gray-600 mt-6 sm:mt-8 fade-3">
              يمكنك أيضاً تتبع طلبك من أي وقت عبر صفحة &quot;تتبع الطلب&quot; باستخدام رقم هاتفك
            </p>
          </div>
        </div>
      </main>
    </>
  );
}