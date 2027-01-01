import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PAGES, getPageBySlug } from "@/config/pages";
import { FullFramePageView } from "@/components/FullFramePageView";

export function generateStaticParams() {
  return PAGES.map((page) => ({ slug: page.slug }));
}

async function PageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getPageBySlug(slug);

  if (!page) {
    notFound();
  }

  return <FullFramePageView page={page} />;
}

export default function DynamicShowcasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <PageContent params={params} />
    </Suspense>
  );
}
