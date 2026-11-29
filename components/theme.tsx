"use client";

// components/theme.tsx — نظام الثيمات: تبديل الألوان + الوضع الفاتح/الغامق
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Palette, Sun, Moon, Check } from "lucide-react";

export type Mode = "dark" | "light";
export type Palette = "gold" | "emerald" | "copper" | "mono";

export const PALETTES: { id: Palette; name: string; swatch: string; swatch2: string }[] = [
  { id: "gold",    name: "ذهبي كلاسيك", swatch: "#f59e0b", swatch2: "#0f172a" },
  { id: "emerald", name: "زمردي فاخر",  swatch: "#10b981", swatch2: "#0c2b26" },
  { id: "copper",  name: "نحاسي دافئ",  swatch: "#cd6f2b", swatch2: "#2b190d" },
  { id: "mono",    name: "فضي أنيق",    swatch: "#a1a1aa", swatch2: "#1d1d24" },
];

interface ThemeCtx {
  mode: Mode;
  palette: Palette;
  setMode: (m: Mode) => void;
  setPalette: (p: Palette) => void;
}

const ThemeContext = createContext<ThemeCtx>({
  mode: "dark",
  palette: "gold",
  setMode: () => {},
  setPalette: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>("dark");
  const [palette, setPaletteState] = useState<Palette>("gold");

  // قراءة الوضع المطبق من سكربت ما قبل التحميل (يمنع الوميض)
  useEffect(() => {
    const el = document.documentElement;
    setModeState((el.dataset.mode as Mode) || "dark");
    setPaletteState((el.dataset.palette as Palette) || "gold");
  }, []);

  const apply = (m: Mode, p: Palette) => {
    const el = document.documentElement;
    el.dataset.mode = m;
    el.dataset.palette = p;
    try {
      localStorage.setItem("amn-mode", m);
      localStorage.setItem("amn-palette", p);
    } catch {}
  };

  const setMode = (m: Mode) => {
    setModeState(m);
    apply(m, palette);
  };

  const setPalette = (p: Palette) => {
    setPaletteState(p);
    apply(mode, p);
  };

  return (
    <ThemeContext.Provider value={{ mode, palette, setMode, setPalette }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

/* ============================================================
   مبدل الثيمات — لوحة ألوان + وضع فاتح/غامق
   ============================================================ */
export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { mode, palette, setMode, setPalette } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label="تغيير الثيم"
        title="تغيير الثيم"
        className="p-2 rounded-full hover:bg-hover text-dim hover:text-accent transition"
      >
        <Palette size={20} />
      </button>

      {open && (
        <>
          {/* طبقة إغلاق عند الضغط خارج اللوحة */}
          <div className="fixed inset-0 z-[70]" onClick={() => setOpen(false)} />

          <div
            className={`absolute z-[80] bg-raised/95 backdrop-blur-xl border border-line rounded-2xl shadow-2xl w-56 p-4 ${
              compact ? "bottom-14 right-0" : "top-12 left-0"
            }`}
          >
            <p className="text-xs font-bold text-dim mb-3 flex items-center gap-1.5">
              <Palette size={13} />
              لون التطبيق
            </p>
            <div className="space-y-2 mb-4">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPalette(p.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition ${
                    palette === p.id
                      ? "bg-hover-soft text-body"
                      : "text-dim hover:bg-hover-soft hover:text-body"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="w-5 h-5 rounded-full border border-line shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${p.swatch} 50%, ${p.swatch2} 50%)`,
                      }}
                    />
                    <span className="text-sm font-medium">{p.name}</span>
                  </span>
                  {palette === p.id && <Check size={15} className="text-accent" />}
                </button>
              ))}
            </div>

            <p className="text-xs font-bold text-dim mb-2 flex items-center gap-1.5">
              {mode === "dark" ? <Moon size={13} /> : <Sun size={13} />}
              وضع العرض
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode("light")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition border ${
                  mode === "light"
                    ? "bg-accent/15 text-accent border-accent/40"
                    : "text-dim border-line hover:bg-hover-soft"
                }`}
              >
                <Sun size={15} />
                فاتح
              </button>
              <button
                onClick={() => setMode("dark")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition border ${
                  mode === "dark"
                    ? "bg-accent/15 text-accent border-accent/40"
                    : "text-dim border-line hover:bg-hover-soft"
                }`}
              >
                <Moon size={15} />
                غامق
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* زر تبديل سريع فاتح/غامق (بجانب مبدل الثيمات في الهيدر) */
export function ModeToggleButton() {
  const { mode, setMode } = useTheme();
  return (
    <button
      onClick={() => setMode(mode === "dark" ? "light" : "dark")}
      aria-label={mode === "dark" ? "التبديل للوضع الفاتح" : "التبديل للوضع الغامق"}
      title={mode === "dark" ? "الوضع الفاتح" : "الوضع الغامق"}
      className="p-2 rounded-full hover:bg-hover text-dim hover:text-accent transition"
    >
      {mode === "dark" ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
