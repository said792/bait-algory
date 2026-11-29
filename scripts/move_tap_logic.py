#!/usr/bin/env python3
# move_tap_logic.py — نقل منطق النقرات السرية من المكون الخارجي إلى Header الداخلي
import re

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

files = ['app/page.tsx', 'app/about/page.tsx', 'app/contact/page.tsx']

for f in files:
    s = open(f, encoding='utf-8').read()

    # 1) أزل المنطق وسطر router من المكون الخارجي (الصفحة)
    s = s.replace('export default function', 'export default function')  # noop
    # احذف كتلة المنطق (كل الأشكال)
    s = re.sub(re.escape(TAP_LOGIC) + r'\n?', '', s)
    s = s.replace(TAP_LOGIC, '')
    # احذف سطر router المضاف إن كان في المكون الخارجي
    s = re.sub(r'(export default function \w+\(\) \{\n)  const router = useRouter\(\);\n', r'\1', s)

    # 2) أضف المنطق داخل Header الداخلي بعد سطر totalItems أو أول سطر states
    m = re.search(r'(function Header\(\) \{\n)', s)
    if not m:
        print(f, ': inner Header NOT FOUND')
        open(f, 'w', encoding='utf-8', newline='').write(s)
        continue

    insert_after = m.group(1)
    addition = '  const router = useRouter();\n' + TAP_LOGIC
    s = s.replace(insert_after, insert_after + addition, 1)

    open(f, 'w', encoding='utf-8', newline='').write(s)
    print(f, ': logic moved into inner Header')
print("DONE")
