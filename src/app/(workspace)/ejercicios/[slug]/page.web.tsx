import { lessons } from "@/lib/browser-route";
import { BrowserWorkspace } from "@/components/practice/browser-workspace";

export function generateStaticParams() {
  return lessons.map(({ slug }) => ({ slug }));
}

export default async function Exercise({ params }: { params: Promise<{ slug: string }> }) {
  return <BrowserWorkspace slug={(await params).slug} />;
}
