#!/usr/bin/env python3
# add_secret_tap.py — إضافة منطق 5 نقرات السري على شعار الهيدرات الخاصة
import re
# (الرئيسية/من نحن/اتصل بنا) لتطابق الهيدر المشترك

TAP_LOGIC = '''
  // ===== الدخول السري للإدارة: 5 نقرات متتالية على الشعار خلال 3 ثوان =====
  const secretTapCount = useRef(0);
  const secretTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleLogoTap = (e: React.MouseEvent) => {
    secretTapCount.current += 1;
    if (secretTapTimer.current) clearTimeout(secretTapTimer.current);
    secretTapTimer.current = setTimeout(() => (secretTapCount.current = 0), 3000);

    if (secretTapCount.current >= 5) {
      e.preventDefault();
      secretTapCount.current = 0;
      toast.success("تم فتح بوابة الإدارة", { description: "جاري تحويلك لصفحة تسجيل الدخول" });
      router.push("/admin/login");
    }
  };
'''

files = {
    'app/page.tsx': '<Link href="/" className="flex items-center gap-3 group">',
    'app/about/page.tsx': '<Link href="/" className="flex items-center gap-3 group">',
    'app/contact/page.tsx': '<Link href="/" className="flex items-center gap-3 group">',
}

for f, logo in files.items():
    s = open(f, encoding='utf-8').read()

    # 1) استيراد useRef و toast و router إن لم يوجد
    needs = []
    if 'useRef' not in s.split('const')[0]:
        needs.append('useRef')
    if 'toast' not in s:
        needs.append('toast')
    if 'useRouter' not in s:
        needs.append('router')

    # إصلاح import react
    m = re.search(r'import \{([^}]*)\} from "react";', s)
    if m and 'useRef' in needs:
        names = m.group(1)
        s = s.replace(m.group(0), 'import {' + names.rstrip() + ', useRef } from "react";'.replace(' ,', ' ,').replace('{ ', '{ ').replace('  ', ' '), 1)

    # استيراد toast
    if 'from "sonner"' not in s:
        s = s.replace(IMPORT := 'import { ThemeSwitcher, ModeToggleButton } from "@/components/theme";\n',
                      IMPORT + 'import { toast } from "sonner";\n', 1)

    # تعريف router
    if 'useRouter()' not in s:
        # بعد أول سطر state
        m2 = re.search(r'("use client";.*?\n)(\n?)const ', s, re.S)
        s = s.replace('import { useRouter } from "next/navigation";\n', '')  # تجنب التكرار
        m3 = re.search(r'(import \{ ThemeSwitcher[^\n]*\n)', s)
        if m3:
            s = s.replace(m3.group(1), m3.group(1) + 'import { useRouter } from "next/navigation";\n', 1)

    # 2) إضافة منطق النقرات بعد تعريف المكون مباشرة (قبل أول return أو بعد const router)
    anchor = 'const router = useRouter();'
    if anchor not in s:
        # أضف السطر داخل الدالة: بعد 'export default function X() {' + سطر
        m4 = re.search(r'(export default function \w+\(\) \{\n)', s)
        if m4:
            s = s.replace(m4.group(1), m4.group(1) + '  const router = useRouter();\n', 1)

    if TAP_LOGIC.strip() not in s:
        # أضف بعد تعريف router (أول ظهور)
        idx = s.find('const router = useRouter();')
        if idx == -1:
            print(f, ': router anchor NOT FOUND')
            open(f, 'w', encoding='utf-8', newline='').write(s)
            continue
        insert_at = s.find('\n', idx) + 1
        s = s[:insert_at] + TAP_LOGIC + s[insert_at:]

    # 3) ربط onClick بالشعار
    if logo + '\n' in s and 'onClick={handleLogoTap}' not in s.split(logo)[1][:200]:
        s = s.replace(logo, '<Link href="/" onClick={handleLogoTap} className="flex items-center gap-3 group">', 1)
        print(f, ': logo onClick attached')

    open(f, 'w', encoding='utf-8', newline='').write(s)

print("DONE")
