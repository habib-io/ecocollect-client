import "./globals.css";
import { Toaster } from "sonner";
import ChatWidget from "@/components/ChatWidget";

export const metadata = {
  title: "EcoCollect",
  description: "Smart Waste Collection & Recycling Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <ChatWidget />
        <Toaster richColors />
      </body>
    </html>
  );
}