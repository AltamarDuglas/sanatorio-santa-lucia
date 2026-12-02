/** @type {import('next').NextConfig} */
const nextConfig = {
  // Las páginas originales enlazan a index.html y editor.html: se conservan esas URLs.
  async rewrites() {
    return [
      { source: "/index.html", destination: "/" },
      { source: "/editor.html", destination: "/editor" },
    ];
  },
  // Igual que el servidor original: los assets se revalidan siempre (el editor reescribe historia-datos.js).
  async headers() {
    return [{ source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "no-cache" }] }];
  },
};

export default nextConfig;
