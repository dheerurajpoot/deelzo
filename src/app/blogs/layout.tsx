import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Blogs & Digital Growth Playbooks",
	description: "Read tutorials, AdSense approval guides, asset valuation strategies, and digital business insights.",
	alternates: { canonical: "/blogs" },
	openGraph: {
		title: "Blogs & Digital Growth Playbooks | Deelzo",
		description: "Read tutorials, AdSense approval guides, asset valuation strategies, and digital business insights.",
		url: "/blogs",
		images: [{ url: "/api/og?title=Blogs+%26+Digital+Growth+Playbooks&subtitle=Read+tutorials%2C+AdSense+approval+guides%2C+asset+valuation+strategies%2C+and+digital+business+insights.&badge=DEELZO+BLOG", width: 1200, height: 630, alt: "Blogs & Digital Growth Playbooks" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Blogs & Digital Growth Playbooks | Deelzo",
		description: "Read tutorials, AdSense approval guides, asset valuation strategies, and digital business insights.",
		images: ["/api/og?title=Blogs+%26+Digital+Growth+Playbooks&subtitle=Read+tutorials%2C+AdSense+approval+guides%2C+asset+valuation+strategies%2C+and+digital+business+insights.&badge=DEELZO+BLOG"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
