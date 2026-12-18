import type { Metadata } from "next";
import { BASE_URL } from "@/lib/constant";

const og = `${BASE_URL}/api/og?title=Digital+Assets+Marketplace&subtitle=Browse+verified+websites%2C+YouTube+channels%2C+AdSense+sites+%26+SaaS+businesses.&badge=MARKETPLACE&meta=13%2B+Categories+%E2%80%A2+Verified+Revenue+%E2%80%A2+Escrow+Protected`;

export const metadata: Metadata = {
	title: "Digital Assets Marketplace — Buy & Sell Verified Websites, Channels & Apps",
	description:
		"Browse verified websites, YouTube channels, AdSense dashboards, SaaS businesses, and social accounts for sale on Deelzo.",
	alternates: { canonical: `${BASE_URL}/marketplace` },
	openGraph: {
		type: "website",
		siteName: "Deelzo",
		title: "Digital Assets Marketplace | Deelzo",
		description:
			"Browse verified websites, YouTube channels, AdSense dashboards, SaaS businesses, and social accounts.",
		url: `${BASE_URL}/marketplace`,
		images: [{ url: og, width: 1200, height: 630, alt: "Digital Assets Marketplace" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Digital Assets Marketplace | Deelzo",
		description:
			"Browse verified websites, YouTube channels, AdSense dashboards, SaaS businesses, and social accounts.",
		images: [og],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
