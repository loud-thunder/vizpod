import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PAGES, getPageBySlug } from "@/config/pages";
import { SITE_NAME } from "@/config/site";
import { FullFramePageView } from "@/components/FullFramePageView";

export function generateStaticParams() {
  return PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);

  if (!page) {
    return {};
  }

  const fullTitle = `${page.title} — ${SITE_NAME}`;
  const description = `${page.subtitle}. ${page.description}`;

  return {
    title: page.title,
    description,
    keywords: [
      page.title,
      page.category,
      page.language,
      "Vizpod",
      "A/V creation",
    ],
    alternates: {
      canonical: `/pages/${page.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/pages/${page.slug}`,
      title: fullTitle,
      description,
      siteName: SITE_NAME,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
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
