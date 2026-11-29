#!/usr/bin/env python3
# patch_admin_themes.py — تحويل كل صفحات الإدارة إلى ألوان الثيمات المتغيرة
# بدل الألوان الثابتة (stone/gray/white/amber) → متغيرات الثيم (base/raised/body/dim/accent)
import re, glob

FILES = glob.glob('/home/z/my-project/app/app/admin/**/*.tsx', recursive=True)

# ── إصلاحات خاصة (تُنفذ أولاً — قبل الخريطة العامة) ──────────────────
SPECIAL = [
    # categories — الحقول والنصوص داخل الكروت
    ('text-3xl md:text-4xl font-black text-white tracking-wide', 'text-3xl md:text-4xl font-black text-body tracking-wide'),
    ('flex items-center gap-2 mb-4 text-white', 'flex items-center gap-2 mb-4 text-body'),
    ('bg-[#0b1120] border border-white/10 rounded-xl px-4 py-3 text-white', 'bg-raised border border-line rounded-xl px-4 py-3 text-body'),
    ('font-bold text-lg text-white">سجل الفئات', 'font-bold text-lg text-body">سجل الفئات'),
    ('bg-[#0f172a] border border-white/20 rounded-lg px-2 py-1 text-white', 'bg-raised border border-line rounded-lg px-2 py-1 text-body'),
    ('font-bold text-lg text-white font-serif', 'font-bold text-lg text-body font-serif'),
    # inventory — الحقول والنصوص
    ('text-3xl md:text-4xl font-black text-white">', 'text-3xl md:text-4xl font-black text-body">'),
    ('bg-[#1e293b]/50 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-4 pr-12 text-white placeholder-gray-600',
     'bg-raised backdrop-blur-md border border-line rounded-2xl px-4 py-4 pr-12 text-body placeholder-dim'),
    ('text-xl font-bold text-white">لا توجد منتجات', 'text-xl font-bold text-body">لا توجد منتجات'),
    ('text-lg font-bold text-white truncate', 'text-lg font-bold text-body truncate'),
    ('bg-[#0b1120] border border-white/10 rounded-xl px-4 py-3 text-white w-full md:w-32', 'bg-raised border border-line rounded-xl px-4 py-3 text-body w-full md:w-32'),
    # login — شاشة الدخول متوافقة مع الثيمات
    ('text-gray-400 hover:text-white mb-6 transition', 'text-dim hover:text-accent mb-6 transition'),
    ('bg-[#1e293b]/50 backdrop-blur-md border border-white/10 p-8', 'bg-raised backdrop-blur-md border border-line p-8'),
    ('text-3xl font-black text-center text-white mb-2', 'text-3xl font-black text-center text-body mb-2'),
    ('bg-[#0b1120] border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50',
     'bg-raised border border-line rounded-xl px-4 py-3.5 text-body placeholder-dim outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50'),
    # products — زر داكن → زر بلون الثيم
    ('bg-stone-900 text-white rounded-xl hover:bg-stone-800 shadow-lg shadow-stone-900/20', 'bg-accent-600 text-white rounded-xl hover:bg-accent-700 shadow-lg shadow-accent-600/25'),
    ('bg-stone-900 hover:bg-stone-800 text-white', 'bg-accent-600 hover:bg-accent-700 text-white'),
]

# ── الخريطة العامة (regex → بديل) بالترتيب ───────────────────────────
MAP = [
    # خلفيات الصفحات الثابتة
    (r'bg-\[#fdfbf7\]', 'bg-base'),
    (r'bg-\[#0f172a\]', 'bg-base'),
    (r'bg-\[#0b1120\]', 'bg-raised'),
    (r'bg-\[#1e293b\]/50', 'bg-raised'),
    (r'bg-\[#1e293b\]', 'bg-raised'),
    # stone
    (r'bg-stone-50/50', 'bg-hover-soft'),
    (r'bg-stone-50', 'bg-hover-soft'),
    (r'bg-stone-100', 'bg-hover-soft'),
    (r'bg-stone-200', 'bg-hover'),
    (r'border-stone-200', 'border-line'),
    (r'border-stone-300', 'border-line'),
    (r'border-stone-100', 'border-line-soft'),
    (r'divide-stone-100', 'divide-line-soft'),
    (r'text-stone-900', 'text-body'),
    (r'text-stone-800', 'text-body'),
    (r'text-stone-700', 'text-body'),
    (r'text-stone-600', 'text-dim'),
    (r'text-stone-500', 'text-dim'),
    (r'text-stone-400', 'text-dim'),
    (r'text-stone-300', 'text-dim'),
    # gray
    (r'placeholder-gray-600', 'placeholder-dim'),
    (r'text-gray-100', 'text-body'),
    (r'text-gray-200', 'text-body'),
    (r'text-gray-300', 'text-dim'),
    (r'text-gray-400', 'text-dim'),
    (r'text-gray-500', 'text-dim'),
    (r'text-gray-600', 'text-dim'),
    (r'text-gray-700', 'text-dim'),
    # bg-white (بدون نسبة) → raised ، و bg-white/5 → hover-soft
    (r'bg-white/5(?![0-9])', 'bg-hover-soft'),
    (r'bg-white(?![/\w-])', 'bg-raised'),
    # amber → accent (النِسَب أولاً)
    (r'bg-amber-500/10', 'bg-accent/10'),
    (r'bg-amber-500/20', 'bg-accent/20'),
    (r'bg-amber-500/5', 'bg-accent/5'),
    (r'bg-amber-50', 'bg-accent/10'),
    (r'bg-amber-100', 'bg-accent/15'),
    (r'border-amber-500/20', 'border-accent/20'),
    (r'border-amber-500/30', 'border-accent/30'),
    (r'border-amber-500/50', 'border-accent/50'),
    (r'border-amber-500', 'border-accent'),
    (r'border-amber-200', 'border-accent/30'),
    (r'border-amber-300', 'border-accent/40'),
    (r'border-amber-400', 'border-accent/60'),
    (r'focus:ring-amber-500/50', 'focus:ring-accent/50'),
    (r'focus:ring-amber-500', 'focus:ring-accent'),
    (r'focus:border-amber-500/50', 'focus:border-accent/50'),
    (r'focus:border-amber-500', 'focus:border-accent'),
    (r'text-amber-300', 'text-accent-400'),
    (r'text-amber-400', 'text-accent-400'),
    (r'text-amber-500', 'text-accent-500'),
    (r'text-amber-600', 'text-accent-600'),
    (r'text-amber-700', 'text-accent-700'),
    (r'text-amber-800', 'text-accent-700'),
    (r'text-amber-900', 'text-accent-700'),
    (r'bg-amber-400', 'bg-accent-400'),
    (r'bg-amber-500', 'bg-accent-500'),
    (r'bg-amber-600', 'bg-accent-600'),
    (r'shadow-amber-200', 'shadow-accent-500/25'),
    (r'from-amber-400', 'from-accent-400'),
    (r'from-amber-500', 'from-accent-500'),
    (r'from-amber-600', 'from-accent-600'),
    (r'to-amber-600', 'to-accent-600'),
    (r'to-amber-700', 'to-accent-700'),
    (r'to-amber-800', 'to-accent-700'),
]

for f in sorted(FILES):
    s = open(f, encoding='utf-8').read()
    orig = s
    for a, b in SPECIAL:
        s = s.replace(a, b)
    for pat, rep in MAP:
        s = re.sub(pat, rep, s)
    if s != orig:
        open(f, 'w', encoding='utf-8', newline='').write(s)
        print('PATCHED:', f.split('/admin/')[-1])

# ── تقرير المتبقي للمراجعة اليدوية ──────────────────────────────────
print('\n=== المتبقي (مراجعة) ===')
LEFT = re.compile(r'(text-white|border-white/\d+|bg-white/\d+|stone-\d+|gray-\d+|amber-\d+|#[0-9a-f]{6})')
for f in sorted(FILES):
    for i, line in enumerate(open(f, encoding='utf-8'), 1):
        for m in LEFT.finditer(line):
            print(f"{f.split('/admin/')[-1]}:{i}: {m.group()}")
            break
