/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["pg", "@electric-sql/pglite", "mammoth"],
};
export default nextConfig;
