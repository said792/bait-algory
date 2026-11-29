#!/usr/bin/env python3
# add_theme_buttons.py — إضافة أزرار الثيمات للهيدرات المدمجة في الرئيسية/من نحن/اتصل بنا
import re

IMPORT_LINE = 'import { ThemeSwitcher, ModeToggleButton } from "@/components/theme";\n'

# شريط الثيمات لسطح المكتب (قبل أيقونة السلة)
DESKTOP_SNIPPET = '''<div className="relative">
              <ThemeSwitcher />
            </div>
            <ModeToggleButton />
            <Link href="/cart" className="relative p-2 rounded-full hover:bg-white/10 transition group">'''

# شريط الثيمات داخل قائمة الموبايل (قبل صف السلة)
MOBILE_SNIPPET = '''<div className="flex items-center justify-center gap-2 py-2 border-b border-gray-700">
              <span className="text-gray-400 text-sm">لون التطبيق:</span>
              <div className="relative">
                <ThemeSwitcher compact />
              </div>
              <ModeToggleButton />
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-700">'''

files = ['app/page.tsx', 'app/about/page.tsx', 'app/contact/page.tsx']
for f in files:
    s = open(f, encoding='utf-8').read()

    # الاستيراد
    if 'ThemeSwitcher' not in s:
        # بعد أول سطر import lucide-react
        m = re.search(r'import \{[^}]*\} from "lucide-react";\n', s)
        if m:
            s = s[:m.end()] + IMPORT_LINE + s[m.end():]
            print(f, ": import added")
        else:
            print(f, ": lucide import NOT FOUND")

    # سطح المكتب — قبل رابط السلة الأول (صيغة السلة في الديسكتوب)
    cart_desktop = '<Link href="/cart" className="relative p-2 rounded-full hover:bg-white/10 transition group">'
    if cart_desktop in s and '<ThemeSwitcher />' not in s.split(cart_desktop)[0].split('السلة')[0][-500:]:
        pass  # سيتم الاستبدال أدناه بالشكل الموحد
    if cart_desktop in s:
        s = s.replace(cart_desktop, DESKTOP_SNIPPET, 1)
        print(f, ": desktop nav PATCHED")

    # الموبايل — قبل صف السلة في القائمة
    mobile_row = '<div className="flex justify-between items-center pt-2 border-t border-gray-700">'
    if mobile_row in s:
        s = s.replace(mobile_row, MOBILE_SNIPPET, 1)
        print(f, ": mobile menu PATCHED")
    else:
        print(f, ": mobile row NOT FOUND")

    open(f, 'w', encoding='utf-8', newline='').write(s)
print("DONE")
