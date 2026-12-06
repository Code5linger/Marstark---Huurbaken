import { notFound } from "next/navigation";

/**
 * Any unknown path under /nl or /en lands here, so it renders [lang]/not-found.tsx
 * inside the site layout (header, footer, fonts) instead of the bare framework 404.
 */
export default function CatchAll() {
  notFound();
}
