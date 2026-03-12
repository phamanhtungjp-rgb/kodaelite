import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";

export const metadata: Metadata = {
  title: "KodaElite — Nền Tảng Tự Động Hóa Doanh Nghiệp Bằng AI",
  description: "Nền tảng AI giúp chủ doanh nghiệp, CTO & kế toán tự động hóa CSKH, báo cáo, vận hành. Không cần lập trình, hoạt động 24/7.",
  keywords: "tự động hóa doanh nghiệp, AI, chatbot, CSKH, báo cáo tự động, workflow, Zalo, Telegram",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
