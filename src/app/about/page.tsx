import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
	Facebook,
	Mail,
	Phone,
	MessageCircle,
	CheckCircle,
	Shield,
	Zap,
	TrendingUp,
	Users,
	Globe,
	Star,
	ArrowRight,
	Store,
	ShoppingBag,
	Wrench,
} from "lucide-react";
import { EMAIL, PHONE } from "@/lib/constant";

export const metadata: Metadata = {
	title: "About Us",
	description:
		"About Deelzo, the trusted marketplace for buying and selling digital assets.",
};

export default function About() {
	const metrics = [
		{
			value: "100%",
			label: "Verified Listings",
			detail: "Manual traffic & revenue vetting",
		},
		{
			value: "Escrow",
			label: "Protected Transfers",
			detail: "Safe handover for every deal",
		},
		{
			value: "< 12h",
			label: "Support Response",
			detail: "Direct guidance from specialists",
		},
		{
			value: "Global",
			label: "Buyer & Seller Network",
			detail: "Connecting digital operators worldwide",
		},
	];

	const features = [
		{
			icon: Shield,
			title: "Verified Sellers",
			description: "Transparent pricing and verified sellers",
		},
		{
			icon: CheckCircle,
			title: "Asset Verification",
			description: "Comprehensive asset verification process",
		},
		{
			icon: Zap,
			title: "Secure Transactions",
			description: "Secure transactions with escrow protection",
		},
		{
			icon: TrendingUp,
			title: "Performance Metrics",
			description: "Detailed performance metrics and analytics",
		},
		{
			icon: Users,
			title: "Expert Support",
			description: "Expert support and guidance",
		},
		{
			icon: Globe,
			title: "Global Reach",
			description: "Connect with buyers and sellers worldwide",
		},
	];

	const assetTypes = [
		"Websites & Blogs",
		"YouTube Channels",
		"Social Media Accounts",
		"E-commerce Stores",
		"SaaS Businesses",
		"Mobile Applications",
	];

	const offerings = [
		{
			icon: Store,
			title: "Marketplace",
			description:
				"Buy and sell vetted websites, YouTube channels, SaaS products, e-commerce stores, and social properties with escrow-backed handovers.",
			href: "/marketplace",
			cta: "Explore Marketplace",
		},
		{
			icon: ShoppingBag,
			title: "Digital Shop",
			description:
				"Access ready-to-deploy digital products, themes, scripts, and growth resources built to accelerate your online business.",
			href: "/shop",
			cta: "Browse Digital Shop",
		},
		{
			icon: Wrench,
			title: "Services",
			description:
				"Work directly with our team for AdSense approval, monetization setup, web development, and tailored digital growth solutions.",
			href: "/contact",
			cta: "Request a Service",
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900 pb-20'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-orange-500/10 blur-3xl' />
				<div className='relative max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20'>
					<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-3'>
						About Deelzo
					</p>
					<h1 className='text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight max-w-3xl leading-[1.15]'>
						The trusted marketplace for buying &amp; selling digital assets
					</h1>
					<p className='mt-4 text-slate-300 max-w-2xl text-base md:text-lg leading-relaxed'>
						Empowering entrepreneurs and digital investors worldwide to
						discover, evaluate, and acquire verified digital properties with
						confidence.
					</p>
				</div>
			</section>

			<div className='max-w-6xl mx-auto px-4 md:px-8 pt-12 space-y-14'>
				{/* 4-Card Platform Metrics */}
				<section className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
					{metrics.map((item) => (
						<div
							key={item.label}
							className='bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-xs'>
							<p className='text-2xl md:text-3xl font-bold text-[#0b1220] tracking-tight'>
								{item.value}
							</p>
							<p className='mt-1 text-sm font-semibold text-orange-600'>
								{item.label}
							</p>
							<p className='mt-1 text-xs text-slate-500 leading-relaxed'>
								{item.detail}
							</p>
						</div>
					))}
				</section>

				{/* Mission & Story */}
				<section className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch'>
					<div className='lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 md:p-8 flex flex-col justify-between shadow-xs'>
						<div>
							<div className='inline-flex items-center gap-2 rounded-lg bg-orange-50 border border-orange-200/70 px-3 py-1 text-xs font-semibold text-orange-700 mb-4'>
								<Star size={14} className='text-orange-500' />
								Our Mission &amp; Commitment
							</div>
							<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220] mb-4'>
								Built for transparent, high-trust digital acquisitions
							</h2>
							<p className='text-slate-600 leading-relaxed text-base mb-4'>
								Deelzo is a trusted marketplace for buying and selling digital
								assets. We empower entrepreneurs and digital investors to
								discover, evaluate, and acquire high-quality digital properties
								with confidence.
							</p>
							<p className='text-slate-600 leading-relaxed text-base'>
								We are committed to maintaining the highest standards of
								integrity, transparency, and customer service. Every transaction
								on Deelzo is protected by our comprehensive verification process
								and secure payment system.
							</p>
						</div>

						<div className='mt-6 pt-6 border-t border-slate-100 flex flex-wrap gap-2'>
							{assetTypes.map((item) => (
								<span
									key={item}
									className='inline-flex items-center gap-1.5 rounded-lg bg-[#fdf8f1] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0b1220]'>
									<CheckCircle size={13} className='text-orange-500' />
									{item}
								</span>
							))}
						</div>
					</div>

					{/* Founder Story Card */}
					<div className='lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col shadow-xs'>
						<div className='bg-[#0b1220] text-white p-6 md:p-7 relative overflow-hidden'>
							<div className='pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-orange-500/20 blur-2xl' />
							<div className='relative flex items-center gap-4'>
								<div className='w-16 h-16 rounded-2xl bg-orange-500 text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-md'>
									DR
								</div>
								<div>
									<p className='text-xs font-semibold uppercase tracking-widest text-orange-400'>
										Founder Story
									</p>
									<h3 className='text-xl font-bold text-white mt-0.5'>
										AdSense Guru (Amit Kumar)
									</h3>
								</div>
							</div>
						</div>
						<div className='p-6 md:p-7 flex-1 flex flex-col justify-between'>
							<p className='text-slate-600 text-sm md:text-base leading-relaxed'>
								Hi, I&apos;m <strong className='text-[#0b1220]'>AdSense Guru (Amit Kumar)</strong>,
								the founder and creator of Deelzo. With extensive experience in
								web development and digital solutions, I built this platform to
								connect buyers and sellers of premium digital assets in a secure
								and trustworthy environment.
							</p>
							<div className='mt-6 flex flex-wrap gap-2.5'>
								<Link
									href='https://www.facebook.com/adsenseguruteam'
									target='_blank'
									rel='noopener noreferrer'
									className='inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-[#fdf8f1] text-xs font-semibold text-[#0b1220] hover:border-orange-300 hover:text-orange-600 transition-colors'>
									<Facebook size={15} />
									Facebook
								</Link>
								<a
									href={`mailto:${EMAIL}`}
									className='inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-[#fdf8f1] text-xs font-semibold text-[#0b1220] hover:border-orange-300 hover:text-orange-600 transition-colors'>
									<Mail size={15} />
									Email
								</a>
								<a
									href={`https://wa.me/${PHONE}`}
									target='_blank'
									rel='noopener noreferrer'
									className='inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-[#fdf8f1] text-xs font-semibold text-[#0b1220] hover:border-orange-300 hover:text-orange-600 transition-colors'>
									<Phone size={15} />
									WhatsApp
								</a>
							</div>
						</div>
					</div>
				</section>

				{/* Core Values Grid */}
				<section>
					<div className='max-w-2xl mb-8'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							Core Values
						</p>
						<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220]'>
							Why operators &amp; investors choose Deelzo
						</h2>
					</div>
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
						{features.map((feature) => {
							const Icon = feature.icon;
							return (
								<div
									key={feature.title}
									className='bg-white rounded-2xl border border-slate-200 p-6 hover:border-orange-300 hover:shadow-md transition-all'>
									<div className='w-11 h-11 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center mb-4'>
										<Icon size={20} />
									</div>
									<h3 className='text-lg font-bold text-[#0b1220] mb-1.5'>
										{feature.title}
									</h3>
									<p className='text-slate-600 text-sm leading-relaxed'>
										{feature.description}
									</p>
								</div>
							);
						})}
					</div>
				</section>

				{/* What We Offer Cards */}
				<section>
					<div className='max-w-2xl mb-8'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							What We Offer
						</p>
						<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220]'>
							Three pillars to buy, build &amp; scale online
						</h2>
					</div>
					<div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
						{offerings.map((item) => {
							const Icon = item.icon;
							return (
								<div
									key={item.title}
									className='bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-orange-300 hover:shadow-md transition-all'>
									<div>
										<div className='w-11 h-11 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center mb-4'>
											<Icon size={20} />
										</div>
										<h3 className='text-xl font-bold text-[#0b1220] mb-2'>
											{item.title}
										</h3>
										<p className='text-slate-600 text-sm leading-relaxed mb-6'>
											{item.description}
										</p>
									</div>
									<Link
										href={item.href}
										className='inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 group'>
										{item.cta}
										<ArrowRight
											size={15}
											className='group-hover:translate-x-1 transition-transform'
										/>
									</Link>
								</div>
							);
						})}
					</div>
				</section>

				{/* Platform Visuals */}
				<section className='grid grid-cols-1 md:grid-cols-2 gap-6'>
					<div className='bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs group'>
						<div className='overflow-hidden'>
							<Image
								src='/ipad-logo.png'
								alt='Deelzo Platform Overview'
								width={500}
								height={300}
								className='w-full h-auto group-hover:scale-105 transition-transform duration-300'
							/>
						</div>
						<p className='text-center text-sm text-slate-600 p-3.5 border-t border-slate-100 font-semibold'>
							Platform Overview
						</p>
					</div>
					<div className='bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs group'>
						<div className='overflow-hidden'>
							<Image
								src='/isimage.png'
								alt='Deelzo Brand Identity'
								width={500}
								height={300}
								className='w-full h-auto group-hover:scale-105 transition-transform duration-300'
							/>
						</div>
						<p className='text-center text-sm text-slate-600 p-3.5 border-t border-slate-100 font-semibold'>
							Brand Identity
						</p>
					</div>
				</section>

				{/* Dark Navy CTA Banner */}
				<section className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-8 md:p-12 shadow-xl'>
					<div className='pointer-events-none absolute -top-20 right-0 w-80 h-80 rounded-full bg-orange-500/20 blur-3xl' />
					<div className='relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6'>
						<div className='max-w-2xl'>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
								Get Started Today
							</p>
							<h2 className='text-2xl md:text-3xl font-bold tracking-tight'>
								Ready to acquire your next digital asset or list yours?
							</h2>
							<p className='mt-2.5 text-slate-300 text-sm md:text-base'>
								Explore verified listings, browse our digital shop, or talk
								directly with our team for guidance.
							</p>
						</div>
						<div className='flex flex-wrap gap-3 shrink-0'>
							<Link
								href='/marketplace'
								className='inline-flex items-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 text-sm font-semibold transition-colors'>
								Explore Marketplace
								<ArrowRight size={16} />
							</Link>
							<Link
								href='/contact'
								className='inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 text-sm font-semibold transition-colors'>
								<MessageCircle size={16} />
								Contact Support
							</Link>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
