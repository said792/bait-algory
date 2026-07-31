// app/admin/orders/OrderStatusUpdater.tsx
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import {
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  Package,
  Loader2,
  RefreshCw,
} from "lucide-react";

const statuses = [
  { value: "new", label: "جديد", color: "text-blue-400 bg-blue-500/10 border-blue-500/20", icon: Clock },
  { value: "pending", label: "قيد المراجعة", color: "text-blue-400 bg-blue-500/10 border-blue-500/20", icon: Clock },
  { value: "processing", label: "جاري التجهيز", color: "text-amber-400 bg-amber-500/10 border-amber-500/20", icon: Package },
  { value: "shipped", label: "تم الشحن", color: "text-purple-400 bg-purple-500/10 border-purple-500/20", icon: Truck },
  { value: "completed", label: "تم التوصيل", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle },
  { value: "cancelled", label: "ملغي", color: "text-red-400 bg-red-500/10 border-red-500/20", icon: XCircle },
];

export function OrderStatusUpdater({ orderId, currentStatus }: { orderId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === status) return;

    const confirmMsg =
      newStatus === "completed"
        ? "سيتم تحديث الحالة إلى 'تم التوصيل' وخصم الكميات من المخزون. متأكد؟"
        : newStatus === "cancelled" && status === "completed"
          ? "سيتم إلغاء الطلب ورد المخزون مرة أخرى. متأكد؟"
          : "هل تريد تغيير حالة الطلب؟";

    if (!confirm(confirmMsg)) return;

    setLoading(true);

    try {
      // ═══════════════════════════════════════
      //  خصم المخزون عند التوصيل لأول مرة
      // ═══════════════════════════════════════
      if (newStatus === "completed" && status !== "completed") {
        
        // ✅ استخدام products(*) بدل تحديد أعمدة مش موجودة
        const { data: items, error: itemsError } = await supabase
          .from("order_items")
          .select("product_id, quantity, products(*)")
          .eq("order_id", orderId);

        if (itemsError) throw itemsError;

        if (items && items.length > 0) {
          for (const item of items) {
            if (!item.product_id || !item.products) continue;

            const product = item.products as any;
            const currentQty = product.quantity ?? product.stock ?? product.in_stock ?? 0;
            const newQty = Math.max(0, currentQty - item.quantity);

            const updateField: Record<string, number> = {};
            if (product.quantity !== undefined) updateField.quantity = newQty;
            else if (product.stock !== undefined) updateField.stock = newQty;
            else if (product.in_stock !== undefined) updateField.in_stock = newQty;
            else updateField.quantity = newQty;

            const { error: updateErr } = await supabase
              .from("products")
              .update(updateField)
              .eq("id", item.product_id);

            if (updateErr) {
              console.error(`فشل خصم المنتج ${item.product_id}:`, updateErr);
            }
          }
        }
      }

      // ═══════════════════════════════════════
      //  رد المخزون عند إلغاء طلب تم توصيله
      // ═══════════════════════════════════════
      if (newStatus === "cancelled" && status === "completed") {
        
        // ✅ استخدام products(*) بدل تحديد أعمدة مش موجودة
        const { data: items, error: itemsError } = await supabase
          .from("order_items")
          .select("product_id, quantity, products(*)")
          .eq("order_id", orderId);

        if (itemsError) throw itemsError;

        if (items && items.length > 0) {
          for (const item of items) {
            if (!item.product_id || !item.products) continue;

            const product = item.products as any;
            const currentQty = product.quantity ?? product.stock ?? product.in_stock ?? 0;
            const newQty = currentQty + item.quantity;

            const updateField: Record<string, number> = {};
            if (product.quantity !== undefined) updateField.quantity = newQty;
            else if (product.stock !== undefined) updateField.stock = newQty;
            else if (product.in_stock !== undefined) updateField.in_stock = newQty;
            else updateField.quantity = newQty;

            const { error: updateErr } = await supabase
              .from("products")
              .update(updateField)
              .eq("id", item.product_id);

            if (updateErr) {
              console.error(`فشل رد مخزون المنتج ${item.product_id}:`, updateErr);
            }
          }
        }
      }

      // ═══════════════════════════════════════
      //  تحديث حالة الطلب في الداتابيز
      // ═══════════════════════════════════════
      const { error: updateError } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (updateError) throw updateError;

      setStatus(newStatus);

      const successMsg =
        newStatus === "completed"
          ? "تم تحديث الحالة وخصم المخزون بنجاح ✅"
          : newStatus === "cancelled" && currentStatus === "completed"
            ? "تم إلغاء الطلب ورد المخزون ✅"
            : "تم تحديث حالة الطلب ✅";

      alert(successMsg);
      window.location.reload();
    } catch (error: any) {
      console.error("خطأ:", error);
      alert("فشل التحديث: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const currentConfig = statuses.find((s) => s.value === status) || statuses[0];
  const CurrentIcon = currentConfig.icon;

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
      {/* رأس الكارت */}
      <div className="p-5 border-b border-white/[0.04] bg-white/[0.02] flex items-center gap-2">
        <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
          <RefreshCw size={18} />
        </div>
        <h2 className="font-bold text-white">حالة الطلب</h2>
      </div>

      <div className="p-5">
        {/* الحالة الحالية */}
        <div className="flex items-center gap-3 mb-5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <CurrentIcon size={20} className={currentConfig.color.split(" ")[0]} />
          <div>
            <p className="text-xs text-gray-500">الحالة الحالية</p>
            <p className={`font-bold text-sm ${currentConfig.color.split(" ")[0]}`}>
              {currentConfig.label}
            </p>
          </div>
        </div>

        {/* أزرار الحالات */}
        <div className="grid grid-cols-2 gap-2">
          {statuses.map((s) => {
            const Icon = s.icon;
            const isActive = s.value === status;

            return (
              <button
                key={s.value}
                onClick={() => handleStatusChange(s.value)}
                disabled={loading || isActive}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  isActive
                    ? `${s.color} cursor-default`
                    : "border-white/[0.06] text-gray-500 hover:text-white hover:bg-white/5 hover:border-white/[0.1]"
                } disabled:opacity-50`}
              >
                <Icon size={14} />
                {s.label}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 mt-4 text-amber-400 text-xs">
            <Loader2 size={14} className="animate-spin" />
            جاري التحديث...
          </div>
        )}
      </div>
    </div>
  );
}