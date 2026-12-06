import Link from "next/link";
import { getDictionary } from "@/lib/i18n";

export default function NotFound() {
  const t = getDictionary("nl").notFound;
  const e = getDictionary("en").notFound;
  return (
    <div className="shell py-24">
      <h1 className="text-4xl">{t.title}</h1>
      <p className="mt-4 text-tinte-soft">{t.body}</p>
      <p className="mt-6">
        <Link href="/nl" className="link">
          {t.link}
        </Link>
      </p>
      <div lang="en" className="mt-12 border-t border-rule pt-8">
        <h2 className="text-2xl">{e.title}</h2>
        <p className="mt-2">
          <Link href="/en" className="link">
            {e.link}
          </Link>
        </p>
      </div>
    </div>
  );
}
