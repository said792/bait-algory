/** @type {import("next").NextConfig} */
// APK_BUILD=1 → بناء نسخة ثابتة (Static Export) للتغليف داخل تطبيق أندرويد
const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  ...(process.env.APK_BUILD === "1"
    ? { output: "export", images: { unoptimized: true } }
    : {}),
};
export default nextConfig;
