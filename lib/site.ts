// Sitenin canlı adresi. Özel alan adına geçerseniz Vercel'de NEXT_PUBLIC_SITE_URL tanımlayın.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.benlikuruyemis.com.tr").replace(/\/+$/, "");
