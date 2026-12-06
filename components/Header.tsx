import { getDictionary, href, type Locale } from "@/lib/i18n";
import { HeaderBar, type MenuLink } from "./HeaderBar";

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.nav;
  const f = dict.footer;
  const links: MenuLink[] = [
    { href: href(locale, "home"), label: t.homeShort, image: "/media/canal.jpg" },
    { href: href(locale, "howItWorks"), label: t.howItWorks, image: "/media/stairwell.jpg" },
    { href: href(locale, "propertyTypes"), label: t.propertyTypes, image: "/media/facade-rows.jpg" },
    { href: href(locale, "about"), label: t.about, image: "/media/block.jpg" },
    { href: href(locale, "request"), label: t.cta, image: "/media/front-door.jpg" },
  ];
  return (
    <HeaderBar
      locale={locale}
      links={links}
      inline={links.slice(1, 4)}
      t={{
        skip: t.skip,
        home: t.home,
        main: t.main,
        menu: t.menu,
        close: t.close,
        cta: t.cta,
        switchTo: t.switchTo,
        switchToShort: t.switchToShort,
        language: t.language,
        contact: f.contact,
        privacy: t.privacy,
        privacyHref: href(locale, "privacy"),
        ctaHref: href(locale, "request"),
        homeHref: href(locale, "home"),
        phone: f.phone,
        email: f.email,
        address: f.address,
      }}
    />
  );
}
