import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Digital Services & Brokerage",
	description: "Google AdSense approval audits, custom Next.js web development, and assisted asset buy/sell services.",
	alternates: { canonical: "/services" },
	openGraph: {
		title: "Digital Services & Brokerage | Deelzo",
		description: "Google AdSense approval audits, custom Next.js web development, and assisted asset buy/sell services.",
		url: "/services",
		images: [{ url: "/api/og?title=Digital+Services+%26+Brokerage&subtitle=Google+AdSense+approval+audits%2C+custom+Next.js+web+development%2C+and+assisted+asset+buy%2Fsell+services.&badge=SERVICES", width: 1200, height: 630, alt: "Digital Services & Brokerage" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Digital Services & Brokerage | Deelzo",
		description: "Google AdSense approval audits, custom Next.js web development, and assisted asset buy/sell services.",
		images: ["/api/og?title=Digital+Services+%26+Brokerage&subtitle=Google+AdSense+approval+audits%2C+custom+Next.js+web+development%2C+and+assisted+asset+buy%2Fsell+services.&badge=SERVICES"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
