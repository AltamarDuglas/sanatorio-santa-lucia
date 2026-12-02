export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0d0e0d" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
