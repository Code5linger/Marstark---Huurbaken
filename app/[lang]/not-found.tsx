import { NotFoundBody } from "@/components/NotFoundBody";
import { getDictionary, href, type Locale } from "@/lib/i18n";

export default function NotFound() {
  const copy = (lang: Locale) => {
    const d = getDictionary(lang);
    return { ...d.notFound, cta: d.nav.cta, homeHref: href(lang, "home"), ctaHref: href(lang, "request") };
  };
  return <NotFoundBody nl={copy("nl")} en={copy("en")} />;
}
