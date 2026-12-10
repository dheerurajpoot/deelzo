import Link from "next/link";
import type { Metadata } from "next";
import { EMAIL, PHONE } from "@/lib/constant";
import {
	CheckCircle2,
	XCircle,
	Shield,
	Mail,
	MessageCircle,
	ChevronRight,
	Clock,
	FileText,
	AlertTriangle,
} from "lucide-react";

const ogImage =
	"/api/og?title=Terms+of+Service&subtitle=Marketplace+rules%2C+buyer+%26+seller+obligations%2C+and+platform+terms.&badge=LEGAL+TERMS";

export const metadata: Metadata = {
	title: "Terms of Service",
	description:
		"Terms of service for Deelzo, the trusted marketplace for buying and selling digital assets, scripts, and services.",
	alternates: { canonical: "/terms" },
	openGraph: {
		title: "Terms of Service | Deelzo",
		description:
			"Marketplace rules, buyer and seller obligations, and intellectual property terms on Deelzo.",
		url: "/terms",
		images: [{ url: ogImage, width: 1200, height: 630, alt: "Deelzo Terms of Service" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Terms of Service | Deelzo",
		description:
			"Marketplace rules, buyer and seller obligations, and intellectual property terms on Deelzo.",
		images: [ogImage],
	},
};

export default function Terms() {
	const sections = [
		{ id: "acceptance", label: "1. Acceptance of Terms" },
		{ id: "accounts", label: "2. Account Terms" },
		{ id: "marketplace", label: "3. Buyer & Seller Rules" },
		{ id: "prohibited", label: "4. Prohibited Items" },
		{ id: "payments", label: "5. Fees & Final Sale" },
		{ id: "ip", label: "6. Intellectual Property" },
		{ id: "liability", label: "7. Limitation of Liability" },
		{ id: "contact", label: "8. Legal Contact" },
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
						<span className='text-slate-200 font-medium'>Terms of Service</span>
					</nav>

					<span className='inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-300 mb-4'>
						<FileText size={12} /> Platform Agreement
					</span>
					<h1 className='text-3xl md:text-5xl font-bold tracking-tight mb-3'>
						Terms of Service
					</h1>
					<p className='text-slate-400 text-sm md:text-base max-w-2xl'>
						Please read these terms carefully before using Deelzo to buy, sell, or download
						digital assets, scripts, and services.
					</p>
					<p className='mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400'>
						<Clock size={13} className='text-orange-400' />
						Last updated: December 2026
					</p>
				</div>
			</section>

			{/* Main Content */}
			<div className='max-w-5xl mx-auto px-4 md:px-8 py-10 grid lg:grid-cols-12 gap-8 items-start'>
				<aside className='hidden lg:block lg:col-span-4 lg:sticky lg:top-24'>
					<div className='rounded-2xl border border-slate-200 bg-white p-5 shadow-xs'>
						<p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3'>
							Sections
						</p>
						<nav className='space-y-1'>
							{sections.map((s) => (
								<a
									key={s.id}
									href={`#${s.id}`}
									className='block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-orange-50 hover:text-orange-700 transition-colors'>
									{s.label}
								</a>
							))}
						</nav>
					</div>
				</aside>

				<div className='lg:col-span-8 space-y-6 text-slate-700'>
					{/* 1. Acceptance */}
					<section id='acceptance' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-3'>1. Acceptance of Terms</h2>
						<p className='text-sm text-slate-600 leading-relaxed mb-4'>
							By accessing or using Deelzo, you agree to be bound by these Terms of Service and
							all applicable laws. If you do not agree with any part of these terms, please
							discontinue use of the platform.
						</p>
						<div className='rounded-xl border-l-4 border-orange-500 bg-[#fdf8f1] p-4 text-xs text-slate-700 font-medium'>
							These terms apply to all visitors, buyers, sellers, and service clients across
							Deelzo Marketplace and Digital Shop.
						</div>
					</section>

					{/* 2. Account Terms */}
					<section id='accounts' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4'>2. Account Terms</h2>
						<div className='space-y-3 text-sm'>
							{[
								{
									title: "Account Registration",
									text: "You must provide accurate, complete, and up-to-date information when registering an account.",
								},
								{
									title: "Account Security",
									text: "You are responsible for safeguarding your login credentials and all activity under your account.",
								},
								{
									title: "Account Restrictions",
									text: "Accounts engaged in fraud, chargeback abuse, or false asset claims may be suspended or permanently terminated.",
								},
							].map((item) => (
								<div key={item.title} className='flex items-start gap-3'>
									<CheckCircle2 size={16} className='text-emerald-600 shrink-0 mt-0.5' />
									<div>
										<h3 className='font-semibold text-slate-900 text-sm'>{item.title}</h3>
										<p className='text-xs text-slate-600 mt-0.5'>{item.text}</p>
									</div>
								</div>
							))}
						</div>
					</section>

					{/* 3. Buyer & Seller Rules */}
					<section id='marketplace' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4'>3. Buyer &amp; Seller Obligations</h2>
						<div className='grid sm:grid-cols-2 gap-4 text-xs text-slate-600'>
							<div className='rounded-xl border border-slate-200 bg-[#fdf8f1]/60 p-4'>
								<h3 className='font-semibold text-slate-900 text-sm mb-2'>For Buyers</h3>
								<ul className='space-y-1.5'>
									<li>• Review asset metrics, demos &amp; requirements prior to purchase</li>
									<li>• Complete payment only through verified Deelzo channels</li>
									<li>• Cooperate promptly during domain/account handover</li>
								</ul>
							</div>
							<div className='rounded-xl border border-slate-200 bg-[#fdf8f1]/60 p-4'>
								<h3 className='font-semibold text-slate-900 text-sm mb-2'>For Sellers</h3>
								<ul className='space-y-1.5'>
									<li>• Provide truthful revenue, traffic &amp; ownership proof</li>
									<li>• Disclose any AdSense/policy issues upfront</li>
									<li>• Transfer all agreed domains, files &amp; credentials promptly</li>
								</ul>
							</div>
						</div>
					</section>

					{/* 4. Prohibited Items */}
					<section id='prohibited' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4'>4. Prohibited Listings &amp; Conduct</h2>
						<ul className='space-y-2 text-xs sm:text-sm text-slate-600'>
							{[
								"Stolen, cracked, or pirated software, nulled scripts, or unauthorized assets",
								"Fake traffic, manipulated revenue screenshots, or bot-inflated accounts",
								"Malware, phishing kits, or illegal content of any kind",
								"Circumventing platform verification or harassing other members",
							].map((item) => (
								<li key={item} className='flex items-start gap-2'>
									<XCircle size={15} className='text-rose-500 shrink-0 mt-0.5' />
									<span>{item}</span>
								</li>
							))}
						</ul>
					</section>

					{/* 5. Fees & Final Sale */}
					<section id='payments' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4'>5. Platform Fees &amp; Final Sale Policy</h2>
						<div className='space-y-3 text-sm text-slate-600'>
							<p className='leading-relaxed'>
								Deelzo charges a flat <strong>5% platform fee</strong> on completed marketplace
								asset sales. Digital shop products are sold on a one-time license basis.
							</p>
							<div className='rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3'>
								<AlertTriangle size={17} className='text-amber-600 shrink-0 mt-0.5' />
								<div className='text-xs text-amber-900'>
									<p className='font-semibold mb-1'>Final Sale Policy</p>
									<p>
										All digital product downloads are final and non-refundable once delivered.
										See our{" "}
										<Link href='/refund-policy' className='underline font-semibold'>
											Refund Policy
										</Link>{" "}
										for complete details.
									</p>
								</div>
							</div>
						</div>
					</section>

					{/* 6. Intellectual Property */}
					<section id='ip' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4'>6. Intellectual Property &amp; DMCA</h2>
						<div className='space-y-3 text-xs sm:text-sm text-slate-600'>
							<p>
								<strong>Ownership:</strong> Sellers warrant they hold full legal rights to sell
								their listed assets. Deelzo retains rights to its platform branding and UI.
							</p>
							<p>
								<strong>Infringement &amp; DMCA:</strong> If you believe content on Deelzo
								infringes your copyright, send a detailed DMCA notice to{" "}
								<strong className='text-slate-900'>{EMAIL}</strong> for prompt review and removal.
							</p>
						</div>
					</section>

					{/* 7. Liability */}
					<section id='liability' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-3 flex items-center gap-2'>
							<Shield size={18} className='text-orange-600' />
							7. Limitation of Liability
						</h2>
						<p className='text-sm text-slate-600 leading-relaxed'>
							Deelzo provides the marketplace and digital store on an &ldquo;as-is&rdquo; basis.
							To the maximum extent permitted by law, Deelzo is not liable for indirect,
							incidental, or consequential damages arising from third-party asset performance
							after handover.
						</p>
					</section>

					{/* 8. Contact */}
					<section id='contact' className='rounded-2xl bg-[#0b1220] text-white p-6 sm:p-8 shadow-lg'>
						<h2 className='text-xl font-bold mb-2'>8. Legal &amp; Compliance Contact</h2>
						<p className='text-sm text-slate-400 mb-5'>
							Questions about these Terms of Service? Reach our team anytime.
						</p>
						<div className='flex flex-wrap gap-3'>
							<a
								href={`mailto:${EMAIL}`}
								className='inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors'>
								<Mail size={14} /> {EMAIL}
							</a>
							<a
								href={`https://wa.me/${PHONE.replace(/\D/g, "")}`}
								target='_blank'
								rel='noopener noreferrer'
								className='inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors'>
								<MessageCircle size={14} className='text-emerald-400' /> WhatsApp Support
							</a>
						</div>
					</section>
				</div>
			</div>
		</div>
	);
}
