import { Onest, Space_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import LayoutShell from "@/components/LayoutShell";
import AuthSessionProvider from "@/components/auth/SessionProvider";
import QueryProvider from "@/components/QueryProvider";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://profitnex.com"),
  title: {
    default: "Profitnex",
    template: "%s | Profitnex",
  },
  description:
    "Profitnex is a fast and secure digital exchange platform for local payments, reserve updates, and trusted transfer handling which is also a platform of icash.one.",
  icons: {
    icon: "/web-logo.jpg",
    shortcut: "/web-logo.jpg",
    apple: "/web-logo.jpg",
  },
  openGraph: {
    title: "Profitnex",
    description:
      "Profitnex is a fast and secure digital exchange platform for local payments, reserve updates, and trusted transfer handling.",
    url: "https://profitnex.com",
    siteName: "Profitnex",
    type: "website",
    images: [ {
      url: "https://profitnex.com/og-image.jpg",
      width: 1200,
      height: 630,
    } ],
    },
  twitter: {
    card: "summary_large_image",
    title: "Profitnex",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${onest.variable} ${spaceGrotesk.variable} ${geistMono.variable} antialiased`}
      >
        <AuthSessionProvider>
          <QueryProvider>
            <LayoutShell>{children}</LayoutShell>
          </QueryProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
