/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Cho phép mở bản dev từ điện thoại trong mạng nhà (npm run dev:https).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  // node:sqlite là module có sẵn của Node 22, không cần gói ngoài
};
export default nextConfig;
