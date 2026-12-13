import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeMotion Academy",
  description: "Learn Python by watching it work."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to main content</a><div id="main-content" tabIndex={-1}>{children}</div></body></html>;
}
