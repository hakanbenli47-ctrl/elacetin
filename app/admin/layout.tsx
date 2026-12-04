import type { Metadata } from "next";

// Yönetim paneli arama motorlarında görünmesin.
export const metadata: Metadata = {
  title: "Yönetim | Benli Kuruyemiş",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
