import type { Metadata } from "next";
import { Vazirmatn, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ArkaProvider } from "@/lib/store";
import { CommandPalette } from "@/components/CommandPalette";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "آرکا (ARKA) — خزانه امن معاملات رمزارز و طلای دیجیتال",
  description:
    "پلتفرم نهادی معامله رمزارز، طلای دیجیتال و معاملات تعهدی با معماری کیف پول سرد سه‌لایه، اثبات ذخایر زنده، احراز هویت جیبیت، کاستدی بایتیکل و تحلیل هوشمند بازار.",
  metadataBase: new URL("https://arka-exchange.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-[#00B87C]/25 selection:text-[var(--text-main)]">
        <ArkaProvider>
          {children}
          <CommandPalette />
        </ArkaProvider>
      </body>
    </html>
  );
}
