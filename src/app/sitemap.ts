import type { MetadataRoute } from "next";
import { listingService } from "@/services/listingService";
import { blogService } from "@/services/blogService";
import { productService } from "@/services/productService";
import { BASE_URL as baseUrl } from "@/lib/constant";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const now = new Date();

	const staticPages: MetadataRoute.Sitemap = [
		{ url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1.0 },
		{ url: `${baseUrl}/marketplace`, lastModified: now, changeFrequency: "hourly", priority: 0.95 },
		{ url: `${baseUrl}/shop`, lastModified: now, changeFrequency: "hourly", priority: 0.95 },
		{ url: `${baseUrl}/blogs`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
		{ url: `${baseUrl}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
		{ url: `${baseUrl}/services/adsense-approval`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
		{ url: `${baseUrl}/services/buy-sale`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
		{ url: `${baseUrl}/services/web-development`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
		{ url: `${baseUrl}/guide`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
		{ url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
		{ url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
		{ url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
		{ url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
		{ url: `${baseUrl}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
	];

	let listingPages: MetadataRoute.Sitemap = [];
	try {
		const { listings } = await listingService.getListings({ status: "active", limit: 1000 });
		listingPages = (listings || []).map((listing: any) => ({
			url: `${baseUrl}/marketplace/${listing.slug || listing._id}`,
			lastModified: listing.updatedAt ? new Date(listing.updatedAt) : now,
			changeFrequency: "daily" as const,
			priority: 0.85,
		}));
	} catch (error) {
		console.error("Error generating listing sitemap:", error);
	}

	let blogPages: MetadataRoute.Sitemap = [];
	try {
		const blogs = await blogService.getBlogs();
		const publishedBlogs = (blogs || []).filter((b: any) => b.status === "published");
		blogPages = publishedBlogs.map((blog: any) => ({
			url: `${baseUrl}/blogs/${blog.slug || blog._id}`,
			lastModified: blog.updatedAt ? new Date(blog.updatedAt) : now,
			changeFrequency: "weekly" as const,
			priority: 0.8,
		}));
	} catch (error) {
		console.error("Error generating blog sitemap:", error);
	}

	let productPages: MetadataRoute.Sitemap = [];
	try {
		const { products } = await productService.getProducts({ status: "active", limit: 1000 });
		productPages = (products || []).map((product: any) => ({
			url: `${baseUrl}/shop/${product.slug || product._id}`,
			lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
			changeFrequency: "daily" as const,
			priority: 0.9,
		}));
	} catch (error) {
		console.error("Error generating product sitemap:", error);
	}

	return [...staticPages, ...listingPages, ...blogPages, ...productPages];
}
