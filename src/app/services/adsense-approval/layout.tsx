import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Google AdSense Approval Service",
	description: "Expert technical, content, and policy optimization to get your website approved for Google AdSense.",
	alternates: { canonical: "/services/adsense-approval" },
	openGraph: {
		title: "Google AdSense Approval Service | Deelzo",
		description: "Expert technical, content, and policy optimization to get your website approved for Google AdSense.",
		url: "/services/adsense-approval",
		images: [{ url: "/api/og?title=Google+AdSense+Approval+Service&subtitle=Expert+technical%2C+content%2C+and+policy+optimization+to+get+your+website+approved+for+Google+AdSense.&badge=ADSENSE+SERVICE", width: 1200, height: 630, alt: "Google AdSense Approval Service" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Google AdSense Approval Service | Deelzo",
		description: "Expert technical, content, and policy optimization to get your website approved for Google AdSense.",
		images: ["/api/og?title=Google+AdSense+Approval+Service&subtitle=Expert+technical%2C+content%2C+and+policy+optimization+to+get+your+website+approved+for+Google+AdSense.&badge=ADSENSE+SERVICE"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
