import type { Metadata } from "next";
import { productService } from "@/services/productService";
import { BASE_URL } from "@/lib/constant";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	try {
		const product = await productService.getProduct(slug);
		if (!product) {
			return { title: "Product Not Found" };
		}
		const title = product.title || "Digital Product";
		const description =
			product.shortDescription ||
			(product.description || "").replace(/<[^>]*>?/gm, "").slice(0, 160) ||
			"Instant digital download on Deelzo Shop.";
		const canonical = `${BASE_URL}/shop/${product.slug || product._id}`;
		const ogParams = new URLSearchParams({
			title,
			subtitle: description.slice(0, 130),
			badge: product.category || "Digital Shop",
			price: product.price != null ? `${product.currency || "USD"} ${Number(product.price).toLocaleString()}` : "",
			meta: "Instant Download • Lifetime Access",
		});
		const ogImage = `/api/og?${ogParams.toString()}`;

		return {
			title,
			description,
			keywords: Array.isArray(product.tags) ? product.tags : undefined,
			alternates: { canonical },
			openGraph: {
				title,
				description,
				url: canonical,
				type: "website",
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
		return { title: "Digital Product" };
	}
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
	return children;
}
