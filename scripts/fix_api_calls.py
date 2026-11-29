#!/usr/bin/env python3
# fix_api_calls.py — تحويل كل استدعاءات /api/ إلى Supabase المباشر (للنسخة الثابتة)
import io, re, sys

def load(p):
    return open(p, encoding='utf-8').read()

def save(p, s):
    open(p, 'w', encoding='utf-8', newline='').write(s)

# ============ 1) checkout/page.tsx ============
p = 'app/checkout/page.tsx'
s = load(p)

# استيراد supabase + sonner
s = s.replace(
    'import { useCart } from "@/store/cart";',
    'import { useCart } from "@/store/cart";\nimport { supabase } from "@/lib/supabase/client";\nimport { toast } from "sonner";'
)

# استبدال منطق الإرسال بالكامل (يعمل مع CRLF و LF)
old_block = re.search(
    r'const handleSubmit = async \(e: React\.FormEvent\) => \{.*?\n  \};',
    s, re.S)
new_block = '''const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1) إنشاء الطلب الأساسي مباشرة في قاعدة البيانات
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_name: shippingInfo.name,
          customer_phone: shippingInfo.phone,
          customer_address: shippingInfo.address,
          total: getTotalPrice(),
          status: "new",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2) إضافة بنود الطلب
      const orderItemsToInsert = items.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.discount_price ? Number(item.discount_price) : Number(item.price),
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      // 3) خصم الكميات من المخزون
      for (const item of items) {
        const { data: product } = await supabase
          .from("products")
          .select("quantity")
          .eq("id", item.id)
          .single();

        if (product) {
          const newQty = Math.max(0, (product.quantity || 0) - item.quantity);
          await supabase.from("products").update({ quantity: newQty }).eq("id", item.id);
        }
      }

      clearCart();
      toast.success("تم استلام طلبك بنجاح");
      router.push("/checkout/success");
    } catch (error: any) {
      console.error("Checkout Error:", error);
      toast.error("حدث خطأ أثناء تأكيد الطلب", {
        description: error?.message || "يرجى التأكد من الاتصال بالإنترنت والمحاولة مرة أخرى.",
      });
    }

    setLoading(false);
  };'''
if old_block:
    s = s[:old_block.start()] + new_block + s[old_block.end():]
    save(p, s)
    print("checkout: PATCHED")
else:
    print("checkout: handleSubmit NOT FOUND"); sys.exit(1)

# ============ 2) contact/page.tsx ============
p = 'app/contact/page.tsx'
s = load(p)
if 'from "@/lib/supabase/client"' not in s:
    # أضف الاستيراد بعد آخر import
    s = re.sub(r'(import \{[^}]*\} from "lucide-react";\n)', r'\1import { supabase } from "@/lib/supabase/client";\n', s, count=1)

old_block = re.search(r'const res = await fetch\("/api/contact", \{.*?\n  \}', s, re.S)
new_block = '''// حفظ الرسالة مباشرة في قاعدة البيانات
      const { error } = await supabase.from("messages").insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      });

      if (error) throw error;
      setSubmitted(true);'''
if old_block:
    s = s[:old_block.start()] + new_block + s[old_block.end():]
    save(p, s)
    print("contact: PATCHED")
else:
    print("contact: fetch block NOT FOUND — need manual check")

# ============ 3) OrderStatusUpdater.tsx ============
p = 'app/admin/orders/OrderStatusUpdater.tsx'
s = load(p)
if 'from "@/lib/supabase/client"' not in s:
    s = s.replace('"use client";', '"use client";\n\nimport { supabase } from "@/lib/supabase/client";', 1)
old_block = re.search(r'const res = await fetch\(`/api/orders/\$\{orderId\}`, \{.*?\}\);', s, re.S)
new_block = '''// تحديث الحالة مباشرة في قاعدة البيانات
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) throw error;
      setStatus(newStatus);'''
if old_block:
    s = s[:old_block.start()] + new_block + s[old_block.end():]
    save(p, s)
    print("OrderStatusUpdater: PATCHED")
else:
    print("OrderStatusUpdater: NOT FOUND")
