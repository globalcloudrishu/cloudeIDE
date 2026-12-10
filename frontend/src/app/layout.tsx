import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "CODEFORGE — Cloud-Based Online Compiler & Developer Workspace",
  description:
    "Write. Run. Build. Repeat. Compile and execute Python, C, C++, Java, and JavaScript in isolated cloud sandboxes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full bg-[#090B10] text-[#F3F4F8] flex flex-col selection:bg-[#8B7CFF]/30 selection:text-[#F3F4F8]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
