import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Digital Shop — Scripts & Tools",
	description: "Download production-ready Next.js scripts, AdSense utilities, SEO tools, and automation software.",
	alternates: { canonical: "/shop" },
	openGraph: {
		title: "Digital Shop — Scripts & Tools | Deelzo",
		description: "Download production-ready Next.js scripts, AdSense utilities, SEO tools, and automation software.",
		url: "/shop",
		images: [{ url: "/api/og?title=Digital+Shop+%E2%80%94+Scripts+%26+Tools&subtitle=Download+production-ready+Next.js+scripts%2C+AdSense+utilities%2C+SEO+tools%2C+and+automation+software.&badge=DIGITAL+SHOP", width: 1200, height: 630, alt: "Digital Shop — Scripts & Tools" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Digital Shop — Scripts & Tools | Deelzo",
		description: "Download production-ready Next.js scripts, AdSense utilities, SEO tools, and automation software.",
		images: ["/api/og?title=Digital+Shop+%E2%80%94+Scripts+%26+Tools&subtitle=Download+production-ready+Next.js+scripts%2C+AdSense+utilities%2C+SEO+tools%2C+and+automation+software.&badge=DIGITAL+SHOP"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
