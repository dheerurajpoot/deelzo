import Link from "next/link";
import type { Metadata } from "next";
import { EMAIL, PHONE } from "@/lib/constant";
import {
	Shield,
	AlertTriangle,
	FileText,
	Mail,
	MessageCircle,
	Zap,
	XCircle,
	CheckCircle2,
	ChevronRight,
	Clock,
} from "lucide-react";

const ogImage =
	"/api/og?title=Refund+Policy&subtitle=Digital+delivery+guidelines%2C+no-refund+terms%2C+and+access+protection.&badge=REFUND+POLICY";

export const metadata: Metadata = {
	title: "Refund Policy",
	description:
		"Learn about Deelzo's digital product refund policy, access protection guarantee, and buyer pre-purchase checklist.",
	alternates: { canonical: "/refund-policy" },
	openGraph: {
		title: "Refund Policy | Deelzo",
		description:
			"Digital product refund policy, access protection guarantee, and support resolution on Deelzo.",
		url: "/refund-policy",
		images: [{ url: ogImage, width: 1200, height: 630, alt: "Deelzo Refund Policy" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Refund Policy | Deelzo",
		description:
			"Digital product refund policy, access protection guarantee, and support resolution on Deelzo.",
		images: [ogImage],
	},
};

export default function RefundPolicy() {
	const policySections = [
		{
			title: "Digital Nature of Products",
			icon: Zap,
			content:
				"All products sold in the Deelzo Shop are digital (code scripts, software tools, templates). Once unlocked or downloaded, digital goods cannot be physically returned.",
		},
		{
			title: "Strict No-Refund Policy",
			icon: XCircle,
			content:
				"Because digital files are immediately accessible after checkout, Deelzo maintains a strict no-refund policy once an order is completed and access is granted.",
		},
		{
			title: "24–48h Access Protection",
			icon: Shield,
			content:
				"If a technical issue on our end prevents you from downloading or accessing your purchased files, our support team will fix it or provide direct delivery within 24–48 hours.",
		},
		{
			title: "Pre-Purchase Responsibility",
			icon: FileText,
			content:
				"Buyers are responsible for reviewing product descriptions, live demos, screenshots, and technical requirements prior to checkout. Change of mind does not qualify for a refund.",
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-20'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='relative max-w-5xl mx-auto px-4 md:px-8 py-10 md:py-14'>
					<nav className='flex items-center gap-1.5 text-xs text-slate-400 mb-5'>
						<Link href='/' className='hover:text-white transition-colors'>
							Home
						</Link>
						<ChevronRight size={13} className='text-slate-600' />
						<span className='text-slate-200 font-medium'>Refund Policy</span>
					</nav>

					<span className='inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-300 mb-4'>
						<Shield size={12} /> Terms of Purchase
					</span>
					<h1 className='text-3xl md:text-5xl font-bold tracking-tight mb-3'>
						Refund Policy
					</h1>
					<p className='text-slate-400 text-sm md:text-base max-w-2xl'>
						Transparency is key to our marketplace. Please review our digital product return
						and access-protection guidelines carefully before purchasing.
					</p>
					<p className='mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400'>
						<Clock size={13} className='text-orange-400' />
						Last updated: December 2026
					</p>
				</div>
			</section>

			{/* Main Content */}
			<div className='max-w-5xl mx-auto px-4 md:px-8 py-10 space-y-8'>
				{/* Core Notice */}
				<div className='rounded-2xl border border-rose-200 bg-white p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-5'>
					<div className='w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0'>
						<AlertTriangle size={26} className='text-rose-600' />
					</div>
					<div>
						<h2 className='text-xl font-bold text-[#0b1220] mb-1.5'>
							Strict No-Refund Policy on Digital Downloads
						</h2>
						<p className='text-sm text-slate-600 leading-relaxed'>
							Since Deelzo delivers non-tangible, irrevocable digital assets, we{" "}
							<strong className='text-slate-900'>do not issue refunds</strong> once an order is
							completed and the product is unlocked or downloaded. By completing checkout, you
							acknowledge and agree to this policy.
						</p>
					</div>
				</div>

				{/* 4 Policy Cards */}
				<div className='grid md:grid-cols-2 gap-5'>
					{policySections.map((sec) => {
						const Icon = sec.icon;
						return (
							<div
								key={sec.title}
								className='rounded-2xl border border-slate-200 bg-white p-6 shadow-xs'>
								<div className='w-10 h-10 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center mb-4'>
									<Icon size={18} />
								</div>
								<h3 className='text-base font-bold text-[#0b1220] mb-2'>{sec.title}</h3>
								<p className='text-sm text-slate-600 leading-relaxed'>{sec.content}</p>
							</div>
						);
					})}
				</div>

				{/* Marketplace Escrow Exception & Pre-Purchase Checklist */}
				<div className='grid md:grid-cols-2 gap-5'>
					<div className='rounded-2xl border border-slate-200 bg-white p-6 shadow-xs'>
						<h3 className='text-base font-bold text-[#0b1220] mb-3'>
							Marketplace Asset Handovers
						</h3>
						<p className='text-sm text-slate-600 leading-relaxed'>
							For high-value marketplace acquisitions (websites, YouTube channels, SaaS),
							admin-assisted escrow protects both parties until the agreed domain, codebase, and
							account credentials are verified and transferred.
						</p>
					</div>

					<div className='rounded-2xl border border-slate-200 bg-white p-6 shadow-xs'>
						<h3 className='text-base font-bold text-[#0b1220] mb-3'>
							Before You Buy Checklist
						</h3>
						<ul className='space-y-2 text-xs text-slate-600'>
							{[
								"Check live demo links and screenshots on the product page",
								"Confirm tech stack & server/hosting requirements",
								"Contact support first if you have any pre-sale questions",
							].map((item) => (
								<li key={item} className='flex items-start gap-2'>
									<CheckCircle2 size={14} className='text-emerald-600 shrink-0 mt-0.5' />
									<span>{item}</span>
								</li>
							))}
						</ul>
					</div>
				</div>

				{/* Support CTA */}
				<div className='rounded-2xl bg-[#0b1220] text-white p-6 sm:p-8 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-5'>
					<div>
						<h2 className='text-xl font-bold mb-1'>Need Help With a Download or Order?</h2>
						<p className='text-sm text-slate-400'>
							Share your Order ID with our support team and we&apos;ll resolve any access issue quickly.
						</p>
					</div>
					<div className='flex flex-wrap gap-3 shrink-0'>
						<a
							href={`mailto:${EMAIL}`}
							className='inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors'>
							<Mail size={14} /> Email Support
						</a>
						<a
							href={`https://wa.me/${PHONE.replace(/\D/g, "")}`}
							target='_blank'
							rel='noopener noreferrer'
							className='inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors'>
							<MessageCircle size={14} className='text-emerald-400' /> WhatsApp
						</a>
					</div>
				</div>
			</div>
		</div>
	);
}
