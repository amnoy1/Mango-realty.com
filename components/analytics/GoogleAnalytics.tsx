"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GA_ID, CONSENT_EVENT, readConsent, track } from "@/lib/analytics";

// Loads GA4 once the visitor has accepted cookies, and reports the actions
// that matter (leads), not just page views:
//   whatsapp_click / phone_click / email_click - any such link on the site
// Forms and the Nir search report their own events (see lib/analytics track()).
export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    setGranted(readConsent() === "granted");
    const onConsent = (e: Event) => setGranted((e as CustomEvent).detail === "granted");
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  useEffect(() => {
    if (!granted) return;
    function onClick(e: MouseEvent) {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      const where = window.location.pathname;
      if (/wa\.me|whatsapp\.com/i.test(href)) track("whatsapp_click", { page: where });
      else if (href.startsWith("tel:")) track("phone_click", { page: where });
      else if (href.startsWith("mailto:")) track("email_click", { page: where });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [granted]);

  if (!GA_ID || !granted || pathname.startsWith("/admin")) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
