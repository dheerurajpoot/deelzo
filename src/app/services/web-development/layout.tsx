import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Custom Web & App Development",
	description: "Full-stack Next.js, React, and scalable web application development tailored to your business goals.",
	alternates: { canonical: "/services/web-development" },
	openGraph: {
		title: "Custom Web & App Development | Deelzo",
		description: "Full-stack Next.js, React, and scalable web application development tailored to your business goals.",
		url: "/services/web-development",
		images: [{ url: "/api/og?title=Custom+Web+%26+App+Development&subtitle=Full-stack+Next.js%2C+React%2C+and+scalable+web+application+development+tailored+to+your+business+goals.&badge=WEB+DEVELOPMENT", width: 1200, height: 630, alt: "Custom Web & App Development" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Custom Web & App Development | Deelzo",
		description: "Full-stack Next.js, React, and scalable web application development tailored to your business goals.",
		images: ["/api/og?title=Custom+Web+%26+App+Development&subtitle=Full-stack+Next.js%2C+React%2C+and+scalable+web+application+development+tailored+to+your+business+goals.&badge=WEB+DEVELOPMENT"],
	},
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
