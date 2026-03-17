import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conversational AI BI Dashboard",
  description: "Generate interactive dashboards with natural language queries."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
