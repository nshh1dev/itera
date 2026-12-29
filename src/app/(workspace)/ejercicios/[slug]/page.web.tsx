import { lessons } from "@/lib/browser-route";
import { BrowserWorkspace } from "@/components/practice/browser-workspace";
import { webTrials } from "@/app/web-trials";

export function generateStaticParams() {
  return [...lessons, ...webTrials()].map(({ slug }) => ({ slug }));
}

export default async function Exercise({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BrowserWorkspace slug={slug} trial={webTrials().find(item => item.slug === slug)} />;
}
