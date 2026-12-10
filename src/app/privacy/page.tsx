import Link from "next/link";
import type { Metadata } from "next";
import { EMAIL, PHONE } from "@/lib/constant";
import {
	Shield,
	Lock,
	Eye,
	User,
	Database,
	Cookie,
	CheckCircle2,
	XCircle,
	Globe,
	Mail,
	MessageCircle,
	ChevronRight,
	Clock,
} from "lucide-react";

const ogImage =
	"/api/og?title=Privacy+Policy&subtitle=How+Deelzo+collects%2C+protects%2C+and+respects+your+personal+data.&badge=LEGAL+%26+PRIVACY";

export const metadata: Metadata = {
	title: "Privacy Policy",
	description:
		"Privacy policy for Deelzo, the trusted marketplace for buying and selling digital assets and products.",
	alternates: { canonical: "/privacy" },
	openGraph: {
		title: "Privacy Policy | Deelzo",
		description:
			"How Deelzo collects, uses, secures, and protects your personal information.",
		url: "/privacy",
		images: [{ url: ogImage, width: 1200, height: 630, alt: "Deelzo Privacy Policy" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Privacy Policy | Deelzo",
		description:
			"How Deelzo collects, uses, secures, and protects your personal information.",
		images: [ogImage],
	},
};

export default function Privacy() {
	const sections = [
		{ id: "collect", label: "1. Information We Collect" },
		{ id: "use", label: "2. How We Use Data" },
		{ id: "security", label: "3. Data Security" },
		{ id: "sharing", label: "4. Third-Party Sharing" },
		{ id: "rights", label: "5. Your Rights" },
		{ id: "transfers", label: "6. International Transfers" },
		{ id: "contact", label: "7. Privacy Contact" },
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
						<span className='text-slate-200 font-medium'>Privacy Policy</span>
					</nav>

					<span className='inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-300 mb-4'>
						<Shield size={12} /> Legal &amp; Data Protection
					</span>
					<h1 className='text-3xl md:text-5xl font-bold tracking-tight mb-3'>
						Privacy Policy
					</h1>
					<p className='text-slate-400 text-sm md:text-base max-w-2xl'>
						Your privacy matters. This policy explains what data Deelzo collects, how it is
						protected, and the rights you have over your account information.
					</p>
					<p className='mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400'>
						<Clock size={13} className='text-orange-400' />
						Last updated: December 2026
					</p>
				</div>
			</section>

			{/* Main Content */}
			<div className='max-w-5xl mx-auto px-4 md:px-8 py-10 grid lg:grid-cols-12 gap-8 items-start'>
				{/* Sticky Table of Contents */}
				<aside className='hidden lg:block lg:col-span-4 lg:sticky lg:top-24'>
					<div className='rounded-2xl border border-slate-200 bg-white p-5 shadow-xs'>
						<p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3'>
							On This Page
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

				{/* Policy Sections */}
				<div className='lg:col-span-8 space-y-6 text-slate-700'>
					{/* 1. Information We Collect */}
					<section id='collect' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-5 flex items-center gap-3'>
							<span className='w-8 h-8 rounded-lg bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
								<Shield size={16} />
							</span>
							1. Information We Collect
						</h2>

						<div className='grid sm:grid-cols-2 gap-4 mb-4'>
							<div className='rounded-xl border border-slate-200 bg-[#fdf8f1]/60 p-4'>
								<div className='flex items-center gap-2 mb-3'>
									<User size={16} className='text-orange-600' />
									<h3 className='font-semibold text-slate-900 text-sm'>Personal Information</h3>
								</div>
								<ul className='space-y-1.5 text-xs text-slate-600'>
									<li>• Name and contact information</li>
									<li>• Email address and phone number</li>
									<li>• Payment and billing references</li>
									<li>• Account credentials and preferences</li>
								</ul>
							</div>

							<div className='rounded-xl border border-slate-200 bg-[#fdf8f1]/60 p-4'>
								<div className='flex items-center gap-2 mb-3'>
									<Database size={16} className='text-orange-600' />
									<h3 className='font-semibold text-slate-900 text-sm'>Usage Data</h3>
								</div>
								<ul className='space-y-1.5 text-xs text-slate-600'>
									<li>• Browsing and search history on Deelzo</li>
									<li>• Listing, product views &amp; interactions</li>
									<li>• IP address, browser &amp; device metadata</li>
									<li>• Session diagnostics &amp; error logs</li>
								</ul>
							</div>
						</div>

						<div className='rounded-xl border border-slate-200 bg-slate-50 p-4'>
							<div className='flex items-center gap-2 mb-2'>
								<Cookie size={16} className='text-orange-600' />
								<h3 className='font-semibold text-slate-900 text-sm'>Cookies &amp; Tracking</h3>
							</div>
							<p className='text-xs text-slate-600 leading-relaxed'>
								We use essential cookies for authentication and cart state, plus analytics
								cookies to understand site performance. You can control cookies via your
								browser settings.
							</p>
						</div>
					</section>

					{/* 2. How We Use Information */}
					<section id='use' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-5 flex items-center gap-3'>
							<span className='w-8 h-8 rounded-lg bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
								<Eye size={16} />
							</span>
							2. How We Use Your Information
						</h2>
						<div className='grid sm:grid-cols-2 gap-4 text-xs text-slate-600'>
							{[
								{
									title: "Service Provision",
									items: [
										"Process orders, digital downloads & invoices",
										"Facilitate marketplace listings, bids & escrow",
										"Provide buyer and seller customer support",
									],
								},
								{
									title: "Communication",
									items: [
										"Send order receipts & listing status updates",
										"Respond to contact & service inquiries",
										"Deliver critical security & policy notices",
									],
								},
								{
									title: "Improvement & Analytics",
									items: [
										"Analyze platform performance and reliability",
										"Improve search, filtering, and user experience",
										"Prevent spam, fraud, and abusive listings",
									],
								},
								{
									title: "Legal Compliance",
									items: [
										"Comply with applicable financial & tax laws",
										"Enforce Terms of Service & dispute resolution",
										"Protect user and platform security",
									],
								},
							].map((block) => (
								<div key={block.title} className='rounded-xl border border-slate-200 p-4'>
									<h3 className='font-semibold text-slate-900 text-sm mb-2'>{block.title}</h3>
									<ul className='space-y-1.5'>
										{block.items.map((item) => (
											<li key={item} className='flex items-start gap-2'>
												<CheckCircle2 size={13} className='text-emerald-600 shrink-0 mt-0.5' />
												<span>{item}</span>
											</li>
										))}
									</ul>
								</div>
							))}
						</div>
					</section>

					{/* 3. Data Security */}
					<section id='security' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4 flex items-center gap-3'>
							<span className='w-8 h-8 rounded-lg bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
								<Lock size={16} />
							</span>
							3. Data Security &amp; Protection
						</h2>
						<p className='text-sm text-slate-600 mb-4 leading-relaxed'>
							We implement industry-standard technical safeguards to protect your account and
							transaction data:
						</p>
						<div className='grid sm:grid-cols-2 gap-3 text-xs text-slate-700'>
							{[
								"256-bit HTTPS / TLS encryption in transit",
								"Role-based access control & Firebase security rules",
								"Third-party payment gateways (PayU & Binance) — we never store raw card numbers",
								"Regular security monitoring & audit checks",
							].map((m) => (
								<div key={m} className='flex items-start gap-2 rounded-lg bg-[#fdf8f1] border border-slate-200 p-3'>
									<CheckCircle2 size={14} className='text-emerald-600 shrink-0 mt-0.5' />
									<span>{m}</span>
								</div>
							))}
						</div>
					</section>

					{/* 4. Third-Party Sharing */}
					<section id='sharing' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4 flex items-center gap-3'>
							<span className='w-8 h-8 rounded-lg bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
								<Globe size={16} />
							</span>
							4. Third-Party Sharing
						</h2>
						<div className='rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 mb-4'>
							<p className='text-sm font-semibold text-emerald-900'>
								We do NOT sell or rent your personal data to third parties.
							</p>
						</div>
						<ul className='space-y-2 text-sm text-slate-600'>
							<li className='flex items-start gap-2'>
								<CheckCircle2 size={15} className='text-emerald-600 shrink-0 mt-0.5' />
								<span>
									<strong>Payment Processors:</strong> PayU India and Binance Pay receive only
									the details required to process your payment.
								</span>
							</li>
							<li className='flex items-start gap-2'>
								<CheckCircle2 size={15} className='text-emerald-600 shrink-0 mt-0.5' />
								<span>
									<strong>Infrastructure Providers:</strong> Cloud hosting, database, and email
									delivery partners bound by confidentiality obligations.
								</span>
							</li>
							<li className='flex items-start gap-2'>
								<XCircle size={15} className='text-rose-500 shrink-0 mt-0.5' />
								<span>
									<strong>Never Shared:</strong> Private account credentials, personal phone
									numbers (unless displayed on your public seller profile), or raw payment data.
								</span>
							</li>
						</ul>
					</section>

					{/* 5. Your Rights */}
					<section id='rights' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-4'>5. Your Privacy Rights</h2>
						<div className='grid sm:grid-cols-2 gap-4 text-sm text-slate-600'>
							<div className='rounded-xl bg-[#fdf8f1]/60 border border-slate-200 p-4'>
								<h3 className='font-semibold text-slate-900 mb-2'>Access &amp; Control</h3>
								<ul className='space-y-1.5 text-xs'>
									<li>• View and update your profile anytime in Dashboard → Profile</li>
									<li>• Request a copy or deletion of your account data</li>
									<li>• Opt out of non-essential promotional emails</li>
								</ul>
							</div>
							<div className='rounded-xl bg-[#fdf8f1]/60 border border-slate-200 p-4'>
								<h3 className='font-semibold text-slate-900 mb-2'>How to Exercise Rights</h3>
								<p className='text-xs leading-relaxed'>
									Email us at <strong className='text-slate-900'>{EMAIL}</strong> from your
									registered email address. We process verified privacy requests within 7
									business days.
								</p>
							</div>
						</div>
					</section>

					{/* 6. International Transfers */}
					<section id='transfers' className='rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs'>
						<h2 className='text-xl font-bold text-[#0b1220] mb-3'>
							6. International Data Transfers
						</h2>
						<p className='text-sm text-slate-600 leading-relaxed'>
							Deelzo operates globally and uses secure cloud infrastructure. Where data is
							processed outside your country of residence, we ensure appropriate safeguards and
							encryption standards are maintained.
						</p>
					</section>

					{/* 7. Contact */}
					<section id='contact' className='rounded-2xl bg-[#0b1220] text-white p-6 sm:p-8 shadow-lg'>
						<h2 className='text-xl font-bold mb-2'>7. Questions About Your Privacy?</h2>
						<p className='text-sm text-slate-400 mb-5'>
							Contact our support team directly for any privacy, data access, or deletion requests.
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
