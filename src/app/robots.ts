import { BASE_URL } from "@/lib/constant";
import type { MetadataRoute } from "next";

const DISALLOW_PRIVATE = [
	"/api/",
	"/admin/",
	"/dashboard/",
	"/login",
	"/signup",
	"/forgot-password",
	"/reset-password",
	"/verify-otp",
	"/shop/cart",
	"/shop/checkout",
];

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				userAgent: "*",
				allow: "/",
				disallow: DISALLOW_PRIVATE,
			},
			// Explicitly welcome AI search & assistant crawlers on public pages
			{
				userAgent: [
					"GPTBot",
					"OAI-SearchBot",
					"ChatGPT-User",
					"ClaudeBot",
					"anthropic-ai",
					"PerplexityBot",
					"Google-Extended",
					"Applebot-Extended",
				],
				allow: ["/", "/llms.txt"],
				disallow: DISALLOW_PRIVATE,
			},
		],
		sitemap: `${BASE_URL}/sitemap.xml`,
		host: BASE_URL,
	};
}
