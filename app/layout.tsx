import type { Metadata } from "next";
import "./globals.css";
import "./radar.css";
import "./appearance.css";
import "./corbel-dashboard.css";
import Navbar from "@/components/Navbar";
import {CorbelAppFrame} from "@/components/ui/corbel-sales-dashboard";
import { Analytics } from "@vercel/analytics/react";
import { PreferencesProvider } from "@/components/radar/PreferencesProvider";

export const metadata: Metadata = {
  title: "TechPulse",
  description: "Discover what's growing. Understand what's needed. Build what's next.",
  icons:{icon:"/pulse.svg"},
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CorbelAppFrame>
          <Navbar />
          <PreferencesProvider>
            <main>{children}</main>
          </PreferencesProvider>
        </CorbelAppFrame>
        <Analytics />
      </body>
    </html>
  );
}
