import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Buy & Sell Digital Assets Brokerage",
	description: "Assisted due diligence, valuation, and escrow-safe handover for websites, YouTube channels, and SaaS.",
	alternates: { canonical: "/services/buy-sale" },
	openGraph: {
		title: "Buy & Sell Digital Assets Brokerage | Deelzo",
		description: "Assisted due diligence, valuation, and escrow-safe handover for websites, YouTube channels, and SaaS.",
		url: "/services/buy-sale",
		images: [{ url: "/api/og?title=Buy+%26+Sell+Digital+Assets+Brokerage&subtitle=Assisted+due+diligence%2C+valuation%2C+and+escrow-safe+handover+for+websites%2C+YouTube+channels%2C+and+SaaS.&badge=BROKERAGE", width: 1200, height: 630, alt: "Buy & Sell Digital Assets Brokerage" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Buy & Sell Digital Assets Brokerage | Deelzo",
		description: "Assisted due diligence, valuation, and escrow-safe handover for websites, YouTube channels, and SaaS.",
		images: ["/api/og?title=Buy+%26+Sell+Digital+Assets+Brokerage&subtitle=Assisted+due+diligence%2C+valuation%2C+and+escrow-safe+handover+for+websites%2C+YouTube+channels%2C+and+SaaS.&badge=BROKERAGE"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
