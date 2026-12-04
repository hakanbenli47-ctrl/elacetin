import type { Metadata } from "next";
import "./globals.css";
import ConsentAnalytics from "@/components/ConsentAnalytics";
import CustomerLayer from "@/components/CustomerLayer";
import { SITE_URL } from "@/lib/site";

const description = "Antalya merkezli Benli Kuruyemiş'te Antep fıstığı, kaju, fındık, badem, leblebi, çekirdek, kuru meyve ve karışık çerez çeşitleri. 250 g, 500 g, 1 kg ve 5 kg paket seçin; siparişinizi WhatsApp ile kolayca verin. Antalya içi kendi servisimizle 24 saatte teslim, diğer illere PTT Kargo.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Benli Kuruyemiş | Antalya Kuruyemiş, Kuru Meyve ve Çerez",
  description,
  applicationName: "Benli Kuruyemiş",
  keywords: [
    "Antalya kuruyemiş",
    "Antalya kuruyemişçi",
    "kuruyemiş Antalya",
    "online kuruyemiş",
    "kuruyemiş siparişi",
    "Antep fıstığı",
    "kaju",
    "fındık",
    "badem",
    "leblebi",
    "çekirdek",
    "kuru meyve",
    "karışık çerez",
    "toptan kuruyemiş Antalya",
    "Benli Kuruyemiş",
  ],
  authors: [{ name: "Benli Kuruyemiş" }],
  creator: "Benli Kuruyemiş",
  publisher: "Benli Kuruyemiş",
  category: "shopping",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  verification: { google: "29MV6ZW9eXMLAvR9GxVFG6Bi50ms6QKJ0ysmRMUEk0k" },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "/",
    siteName: "Benli Kuruyemiş",
    title: "Benli Kuruyemiş | Antalya Kuruyemiş, Kuru Meyve ve Çerez",
    description: "Antalya merkezli Benli Kuruyemiş: Antep fıstığı, kaju, fındık, kuru meyve ve karışık çerez. Antalya içi 24 saatte teslim, WhatsApp ile kolay sipariş.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Benli Kuruyemiş – Antalya kuruyemiş, kuru meyve ve çerez" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Benli Kuruyemiş | Antalya Kuruyemiş",
    description: "Antalya merkezli Benli Kuruyemiş: fıstık, kaju, fındık, kuru meyve ve karışık çerez. Antalya içi 24 saatte teslim.",
    images: ["/og-image.png"],
  },
  formatDetection: { telephone: true },
  other: {
    "geo.region": "TR-07",
    "geo.placename": "Antalya",
  },
  icons: { icon: "/favicon.svg" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Store",
      "@id": `${SITE_URL}/#store`,
      name: "Benli Kuruyemiş",
      description,
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.svg`,
      image: `${SITE_URL}/og-image.png`,
      telephone: "+90 551 555 03 02",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Antalya",
        addressRegion: "Antalya",
        addressCountry: "TR",
      },
      areaServed: [
        { "@type": "City", name: "Antalya" },
        { "@type": "Country", name: "Türkiye" },
      ],
      currenciesAccepted: "TRY",
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+90 551 555 03 02",
        contactType: "customer service",
        areaServed: "TR",
        availableLanguage: ["Turkish"],
      },
      sameAs: ["https://wa.me/905515550302"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Benli Kuruyemiş",
      inLanguage: "tr-TR",
      publisher: { "@id": `${SITE_URL}/#store` },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="tr"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    {children}<ConsentAnalytics/><CustomerLayer/>
  </body></html>;
}
