import type { Metadata, Viewport } from "next";
import { Tajawal } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme";

// خط Tajawal يدعم اللغة العربية
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "800", "900"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "الامين لصناعة النجف | نجف وتحف وأدوات منزلية",
  description: "الامين لصناعة النجف - متجر النجف والتحف والأدوات المنزلية",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

// سكربت يشتغل قبل رسم الصفحة لاسترجاع الثيم المحفوظ ومنع الوميض
const themeInitScript = `
try {
  var m = localStorage.getItem('amn-mode') || 'dark';
  var p = localStorage.getItem('amn-palette') || 'gold';
  document.documentElement.dataset.mode = m;
  document.documentElement.dataset.palette = p;
} catch (e) {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" data-mode="dark" data-palette="gold" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${tajawal.variable} ${tajawal.className} bg-base text-body antialiased`}>
        <ThemeProvider>
          {children}
          {/* التنبيهات */}
          <Toaster position="top-center" richColors dir="rtl" />
        </ThemeProvider>
      </body>
    </html>
  );
}
