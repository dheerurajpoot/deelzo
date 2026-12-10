import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Contact Deelzo Support",
	description: "Reach out to Deelzo for marketplace support, custom development inquiries, or escrow assistance.",
	alternates: { canonical: "/contact" },
	openGraph: {
		title: "Contact Deelzo Support | Deelzo",
		description: "Reach out to Deelzo for marketplace support, custom development inquiries, or escrow assistance.",
		url: "/contact",
		images: [{ url: "/api/og?title=Contact+Deelzo+Support&subtitle=Reach+out+to+Deelzo+for+marketplace+support%2C+custom+development+inquiries%2C+or+escrow+assistance.&badge=CONTACT+US", width: 1200, height: 630, alt: "Contact Deelzo Support" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Contact Deelzo Support | Deelzo",
		description: "Reach out to Deelzo for marketplace support, custom development inquiries, or escrow assistance.",
		images: ["/api/og?title=Contact+Deelzo+Support&subtitle=Reach+out+to+Deelzo+for+marketplace+support%2C+custom+development+inquiries%2C+or+escrow+assistance.&badge=CONTACT+US"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
