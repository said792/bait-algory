// test_db.mjs — اختبار اتصال قاعدة البيانات وفحص الجداول
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";

const env = readFileSync("/home/z/my-project/app/.env", "utf8");
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/)[1].trim();

const sb = createClient(url, key);

// 1) orders table
const { data: orders, error: e1 } = await sb.from("orders").select("*").limit(3);
console.log("ORDERS:", e1 ? "ERROR: " + e1.message : `OK — ${orders.length} rows sample`);
if (!e1 && orders.length) {
  console.log("  columns:", Object.keys(orders[0]).join(", "));
  console.log("  sample phone:", orders[0].customer_phone, "| status:", orders[0].status);
}

// 2) order_items table
const { data: items, error: e2 } = await sb.from("order_items").select("*, products(name, image)").limit(3);
console.log("ORDER_ITEMS:", e2 ? "ERROR: " + e2.message : `OK — ${items.length} rows sample`);
if (!e2 && items.length) {
  console.log("  columns:", Object.keys(items[0]).join(", "));
  console.log("  product join:", items[0].products ? "WORKS" : "NULL");
}

// 3) products table
const { data: prods, error: e3 } = await sb.from("products").select("id, name, price").limit(3);
console.log("PRODUCTS:", e3 ? "ERROR: " + e3.message : `OK — ${prods.length} rows`);

// 4) phone variant matching test
if (!e1) {
  const { data: all, error: e4 } = await sb.from("orders").select("customer_phone").limit(50);
  if (!e4 && all.length) {
    const ph = all[0].customer_phone;
    console.log("PHONE FORMAT IN DB:", JSON.stringify(ph));
  } else if (e4) {
    console.log("PHONE FETCH:", e4.message);
  } else {
    console.log("ORDERS TABLE IS EMPTY — لا توجد طلبات بعد");
  }
}
