import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Digital Assets Marketplace",
	description: "Browse verified websites, YouTube channels, AdSense dashboards, SaaS businesses, and social accounts.",
	alternates: { canonical: "/marketplace" },
	openGraph: {
		title: "Digital Assets Marketplace | Deelzo",
		description: "Browse verified websites, YouTube channels, AdSense dashboards, SaaS businesses, and social accounts.",
		url: "/marketplace",
		images: [{ url: "/api/og?title=Digital+Assets+Marketplace&subtitle=Browse+verified+websites%2C+YouTube+channels%2C+AdSense+dashboards%2C+SaaS+businesses%2C+and+social+accounts.&badge=MARKETPLACE", width: 1200, height: 630, alt: "Digital Assets Marketplace" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Digital Assets Marketplace | Deelzo",
		description: "Browse verified websites, YouTube channels, AdSense dashboards, SaaS businesses, and social accounts.",
		images: ["/api/og?title=Digital+Assets+Marketplace&subtitle=Browse+verified+websites%2C+YouTube+channels%2C+AdSense+dashboards%2C+SaaS+businesses%2C+and+social+accounts.&badge=MARKETPLACE"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
