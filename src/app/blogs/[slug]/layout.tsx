import type { Metadata } from "next";
import { blogService } from "@/services/blogService";
import { BASE_URL } from "@/lib/constant";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	try {
		const blog = await blogService.getBlog(slug);
		if (!blog || blog.status !== "published") {
			return { title: "Article" };
		}
		const title = blog.seo?.metaTitle || blog.title || "Deelzo Blog";
		const description =
			blog.seo?.metaDescription ||
			(blog.content || "").replace(/<[^>]*>?/gm, "").slice(0, 160) ||
			"Read this article on Deelzo.";
		const canonical = `${BASE_URL}/blogs/${blog.slug || blog._id}`;
		const ogParams = new URLSearchParams({
			title,
			subtitle: description.slice(0, 130),
			badge: blog.category || "Deelzo Blog",
			meta: "Deelzo Editorial • Read Full Article",
		});
		const ogImage = `/api/og?${ogParams.toString()}`;

		return {
			title,
			description,
			keywords: blog.seo?.keywords || blog.tags,
			alternates: { canonical },
			openGraph: {
				title,
				description,
				url: canonical,
				type: "article",
				publishedTime: blog.createdAt,
				modifiedTime: blog.updatedAt,
				images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
			},
			twitter: {
				card: "summary_large_image",
				title,
				description,
				images: [ogImage],
			},
		};
	} catch {
		return { title: "Deelzo Blog" };
	}
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
	return children;
}
