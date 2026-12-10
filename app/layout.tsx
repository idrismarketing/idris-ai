import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iDris — Africa Connected",
  description: "Discover businesses, products and opportunities across Africa. Powered by iDris.",
  applicationName: "iDris",
  manifest: "/manifest.webmanifest",
  themeColor: "#6f1837",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}