"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	TrendingUp,
	Shield,
	Zap,
	Users,
	ShoppingCart,
	ArrowRight,
	DollarSign,
	Star,
	Sparkles,
	ArrowUpRight,
	Code,
	Package,
	Wrench,
	Monitor,
	Search,
	Rocket,
	CheckCircle2,
	Store,
	Eye,
	MapPin,
	MessageCircle,
	Globe,
	Youtube,
	Smartphone,
	Calculator,
	ChevronDown,
	Quote,
	Lock,
} from "lucide-react";
import { listingService } from "@/services/listingService";
import { productService } from "@/services/productService";
import { PHONE } from "@/lib/constant";

const PIPELINE_NODES = [
	{
		id: "01",
		tag: "NODE 01 · MARKETPLACE",
		title: "Verified Digital Assets",
		short: "Websites, Channels & SaaS",
		subtitle: "Browse revenue-generating online businesses with transparent analytics.",
		href: "/marketplace",
		cta: "Explore Marketplace",
		icon: Store,
		metrics: [
			{ label: "Active Categories", value: "13+ Niches" },
			{ label: "Due Diligence", value: "Verified Metrics" },
			{ label: "Platform Fee", value: "Only 5%" },
		],
		bullets: [
			"AdSense websites, YouTube channels & SaaS apps",
			"Monthly revenue, traffic & age verified upfront",
			"Direct bidding & seller WhatsApp negotiation",
		],
	},
	{
		id: "02",
		tag: "NODE 02 · DIGITAL SHOP",
		title: "Production Scripts & Tools",
		short: "Instant Code Delivery",
		subtitle: "Launch faster with tested Next.js scripts, SEO tools & automation bots.",
		href: "/shop",
		cta: "Browse Digital Shop",
		icon: Code,
		metrics: [
			{ label: "Delivery", value: "Instant Download" },
			{ label: "License", value: "Lifetime Access" },
			{ label: "Payments", value: "PayU & Binance" },
		],
		bullets: [
			"Clean, documented source code ready to deploy",
			"AdSense tools, SEO utilities & automation scripts",
			"Instant invoice & download in your dashboard",
		],
	},
	{
		id: "03",
		tag: "NODE 03 · SERVICES",
		title: "AdSense & Custom Dev",
		short: "Done-For-You Growth",
		subtitle: "Work with our engineering team for custom web apps & AdSense readiness.",
		href: "/services",
		cta: "View Services",
		icon: Wrench,
		metrics: [
			{ label: "Turnaround", value: "Fast Delivery" },
			{ label: "Support", value: "1-on-1 Guidance" },
			{ label: "Stack", value: "Next.js & Modern Web" },
		],
		bullets: [
			"Google AdSense approval optimization & audits",
			"Full-stack web development & UI/UX redesigns",
			"Safe asset migration & handover assistance",
		],
	},
	{
		id: "04",
		tag: "NODE 04 · ESCROW",
		title: "Secure Asset Handover",
		short: "Protected Transfers",
		subtitle: "Every acquisition is backed by structured verification and admin support.",
		href: "/guide",
		cta: "How It Works",
		icon: Shield,
		metrics: [
			{ label: "Escrow Desk", value: "Admin Assisted" },
			{ label: "Security", value: "256-bit SSL" },
			{ label: "Community", value: "10,000+ Members" },
		],
		bullets: [
			"Guided domain, code & account ownership transfer",
			"Direct admin mediation on WhatsApp & email",
			"Zero hidden charges — transparent 5% fee",
		],
	},
];

export default function Home() {
	const [activeNode, setActiveNode] = useState(0);
	const [featuredListings, setFeaturedListings] = useState<any[]>([]);
	const [popularProducts, setPopularProducts] = useState<any[]>([]);
	const [calcMonthlyRev, setCalcMonthlyRev] = useState(500);
	const [openFaq, setOpenFaq] = useState<number | null>(0);

	useEffect(() => {
		const loadPreview = async () => {
			try {
				const [lRes, pRes] = await Promise.all([
					listingService.getListings({ status: "active", limit: 4 }),
					productService.getProducts({ status: "active", limit: 4 }),
				]);
				setFeaturedListings((lRes.listings || []).slice(0, 4));
				setPopularProducts((pRes.products || []).slice(0, 4));
			} catch (e) {
				console.error("Home preview fetch error:", e);
			}
		};
		loadPreview();
	}, []);

	const currentNode = PIPELINE_NODES[activeNode];

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900'>
			{/* Hero Section with Grid Background */}
			<section
				className='relative overflow-hidden border-b border-slate-200/70'
				style={{
					backgroundImage:
						"linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px)",
					backgroundSize: "44px 44px",
				}}>
				{/* Soft Warm Radial Glow */}
				<div className='pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-orange-400/15 blur-3xl' />

				<div className='relative max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-10 pb-14 md:pt-16 md:pb-20'>
					{/* Top Pill Badge */}
					<div className='flex justify-center mb-6'>
						<div className='inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 backdrop-blur-xs px-4 py-1.5 text-xs font-medium text-slate-700 shadow-xs'>
							<Sparkles size={13} className='text-orange-500' />
							<span>Verified Digital Assets</span>
							<span className='text-slate-300'>•</span>
							<span className='text-orange-600 font-semibold'>5% Low Fee</span>
							<span className='text-slate-300'>•</span>
							<span>Instant Delivery</span>
						</div>
					</div>

					{/* Centered Hero Headline */}
					<div className='text-center max-w-4xl mx-auto'>
						<h1 className='text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#0b1220] leading-[1.1]'>
							Buy &amp; Sell Verified
							<br className='hidden sm:block' /> Digital Assets on{" "}
							<span className='text-orange-500 underline decoration-orange-400/60 underline-offset-8'>
								Deelzo
							</span>
						</h1>

						<p className='mt-5 text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed'>
							Discover revenue-generating websites, YouTube channels, SaaS apps, and
							production-ready code scripts — backed by transparent metrics and escrow-safe handover.
						</p>

						{/* CTA Buttons */}
						<div className='mt-7 flex flex-wrap items-center justify-center gap-3'>
							<Link href='/marketplace'>
								<Button className='bg-blue-600 hover:bg-blue-700 text-white rounded-full px-7 h-11 text-sm font-semibold shadow-md shadow-blue-600/20 gap-2 cursor-pointer'>
									Explore Marketplace
									<ArrowRight size={16} />
								</Button>
							</Link>
							<Link href='/shop'>
								<Button
									variant='outline'
									className='bg-white hover:bg-slate-50 border-slate-200 text-slate-800 rounded-full px-6 h-11 text-sm font-semibold gap-2 shadow-xs cursor-pointer'>
									<ShoppingCart size={15} className='text-orange-600' />
									Browse Digital Shop
								</Button>
							</Link>
						</div>

						{/* Checkmark Trust Strip */}
						<div className='mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-600 font-medium'>
							{[
								"Verified Revenue & Traffic",
								"Escrow Assisted Handover",
								"Instant Script Downloads",
								"PayU & Binance Pay",
							].map((item) => (
								<span key={item} className='inline-flex items-center gap-1.5'>
									<CheckCircle2 size={14} className='text-emerald-600' />
									{item}
								</span>
							))}
						</div>

						{/* Live Engine / Platform Ticker */}
						<div className='mt-7 flex justify-center'>
							<div className='inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs shadow-xs'>
								<span className='inline-flex items-center gap-1.5 font-bold text-emerald-700 uppercase tracking-wider text-[10px]'>
									<span className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse' />
									Live Platform
								</span>
								<span className='text-slate-600'>
									10,000+ entrepreneurs trading verified digital assets &amp; tools
								</span>
								<span className='rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700'>
									Verified
								</span>
								<span className='rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-700'>
									Escrow Safe
								</span>
							</div>
						</div>
					</div>

					{/* Interactive 4-Node Pipeline Strip (Matches Reference Screenshot) */}
					<div className='mt-10 max-w-5xl mx-auto'>
						<div className='grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3'>
							{PIPELINE_NODES.map((node, idx) => {
								const Icon = node.icon;
								const active = activeNode === idx;
								return (
									<button
										key={node.id}
										type='button'
										onClick={() => setActiveNode(idx)}
										className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
											active
												? "bg-white border-orange-500 ring-2 ring-orange-500/15 shadow-md"
												: "bg-white/80 border-slate-200 hover:bg-white hover:border-slate-300"
										}`}>
										<div className='flex items-center justify-between mb-2'>
											<span className='text-[10px] font-bold uppercase tracking-wider text-slate-400'>
												NODE {node.id}
											</span>
											<span
												className={`w-2 h-2 rounded-full ${
													active ? "bg-orange-500" : "bg-slate-300"
												}`}
											/>
										</div>
										<div className='flex items-center gap-2.5'>
											<div
												className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
													active
														? "bg-orange-50 text-orange-600"
														: "bg-slate-100 text-slate-500"
												}`}>
												<Icon size={16} />
											</div>
											<div className='min-w-0'>
												<p className='text-xs sm:text-sm font-semibold text-slate-900 truncate'>
													{node.title}
												</p>
												<p className='text-[11px] text-slate-500 truncate'>
													{node.short}
												</p>
											</div>
										</div>
									</button>
								);
							})}
						</div>

						{/* Interactive Preview Console */}
						<div className='mt-4 rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden'>
							<div className='flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50/70'>
								<div className='flex items-center gap-2 text-xs'>
									<span className='w-2 h-2 rounded-full bg-emerald-500' />
									<span className='font-semibold text-slate-800'>
										Deelzo Ecosystem
									</span>
									<span className='text-slate-400 hidden sm:inline'>
										{currentNode.tag}
									</span>
								</div>
								<Link
									href={currentNode.href}
									className='inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700'>
									{currentNode.cta} <ArrowUpRight size={13} />
								</Link>
							</div>

							<div className='grid md:grid-cols-12 gap-6 p-5 sm:p-7 items-center'>
								<div className='md:col-span-6 space-y-4'>
									<span className='inline-block rounded-md bg-orange-50 border border-orange-200/70 px-2.5 py-1 text-[11px] font-semibold text-orange-700'>
										{currentNode.tag}
									</span>
									<h2 className='text-xl sm:text-2xl font-bold text-[#0b1220]'>
										{currentNode.title}
									</h2>
									<p className='text-sm text-slate-600 leading-relaxed'>
										{currentNode.subtitle}
									</p>
									<ul className='space-y-2'>
										{currentNode.bullets.map((b) => (
											<li
												key={b}
												className='flex items-start gap-2 text-xs sm:text-sm text-slate-700'>
												<CheckCircle2
													size={15}
													className='text-emerald-600 shrink-0 mt-0.5'
												/>
												<span>{b}</span>
											</li>
										))}
									</ul>
								</div>

								{/* Right Dark Telemetry Card */}
								<div className='md:col-span-6 rounded-xl bg-[#0b1220] text-white p-5 border border-white/10 shadow-inner'>
									<div className='flex items-center justify-between pb-3 mb-4 border-b border-white/10'>
										<div className='flex items-center gap-1.5'>
											<span className='w-2.5 h-2.5 rounded-full bg-rose-500' />
											<span className='w-2.5 h-2.5 rounded-full bg-amber-400' />
											<span className='w-2.5 h-2.5 rounded-full bg-emerald-500' />
											<span className='ml-2 font-mono text-[11px] text-slate-400'>
												deelzo://node-{currentNode.id}
											</span>
										</div>
										<span className='rounded bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300'>
											VERIFIED
										</span>
									</div>

									<div className='grid grid-cols-3 gap-2.5 mb-4'>
										{currentNode.metrics.map((m) => (
											<div
												key={m.label}
												className='rounded-lg bg-white/5 border border-white/10 p-2.5'>
												<p className='text-[10px] text-slate-400 truncate'>
													{m.label}
												</p>
												<p className='text-xs sm:text-sm font-semibold text-white mt-0.5 truncate'>
													{m.value}
												</p>
											</div>
										))}
									</div>

									<div className='flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs'>
										<span className='text-slate-300'>Ready to get started?</span>
										<Link
											href={currentNode.href}
											className='inline-flex items-center gap-1 font-semibold text-orange-400 hover:text-orange-300'>
											Open {currentNode.cta.split(" ")[1] || "Now"}{" "}
											<ArrowRight size={13} />
										</Link>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Infinite Marquee Strip */}
			<div className='bg-[#0b1220] text-slate-300 border-b border-white/10 overflow-hidden py-3.5'>
				<style jsx>{`
					@keyframes deelzo-marquee {
						0% { transform: translateX(0%); }
						100% { transform: translateX(-50%); }
					}
					.marquee-track {
						display: flex;
						width: max-content;
						animation: deelzo-marquee 28s linear infinite;
					}
					.marquee-track:hover {
						animation-play-state: paused;
					}
				`}</style>
				<div className='marquee-track'>
					{[
						"Verified Websites",
						"YouTube Channels",
						"AdSense Dashboards",
						"SaaS Businesses",
						"Shopify Stores",
						"Play Console Accounts",
						"Next.js Code Scripts",
						"SEO & Automation Tools",
						"Escrow Protected Handover",
						"Flat 5% Platform Fee",
					]
						.concat([
							"Verified Websites",
							"YouTube Channels",
							"AdSense Dashboards",
							"SaaS Businesses",
							"Shopify Stores",
							"Play Console Accounts",
							"Next.js Code Scripts",
							"SEO & Automation Tools",
							"Escrow Protected Handover",
							"Flat 5% Platform Fee",
						])
						.map((label, idx) => (
							<span
								key={`${label}-${idx}`}
								className='inline-flex items-center gap-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-300 whitespace-nowrap'>
								<span className='w-1.5 h-1.5 rounded-full bg-orange-400' />
								{label}
							</span>
						))}
				</div>
			</div>

			{/* Platform Metrics Highlight Strip */}
			<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-10'>
				<div className='grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'>
					{[
						{ value: "10,000+", label: "Active Entrepreneurs", sub: "Buyers, sellers & builders" },
						{ value: "5%", label: "Flat Platform Fee", sub: "No hidden commissions" },
						{ value: "13+", label: "Asset Categories", sub: "Websites, apps & social" },
						{ value: "24/7", label: "Escrow Support", sub: "Guided safe handovers" },
					].map((stat) => (
						<div
							key={stat.label}
							className='group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-orange-300 hover:shadow-md'>
							<div className='pointer-events-none absolute -top-8 -right-8 w-20 h-20 rounded-full bg-orange-500/5 group-hover:bg-orange-500/10 transition-colors' />
							<p className='text-2xl sm:text-3xl font-bold tracking-tight text-[#0b1220]'>
								{stat.value}
							</p>
							<p className='text-xs sm:text-sm font-semibold text-orange-600 mt-1'>
								{stat.label}
							</p>
							<p className='text-[11px] text-slate-500 mt-0.5'>{stat.sub}</p>
						</div>
					))}
				</div>
			</section>

			{/* Live Marketplace Listings Preview */}
			{featuredListings.length > 0 && (
				<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-14'>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1'>
								Verified Marketplace
							</p>
							<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220]'>
								Latest Digital Assets
							</h2>
						</div>
						<Link
							href='/marketplace'
							className='inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700'>
							View all listings <ArrowRight size={15} />
						</Link>
					</div>

					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
						{featuredListings.map((item: any) => {
							const img = item.thumbnail || item.images?.[0];
							const m = item.metrics || {};
							return (
								<Link
									key={item._id}
									href={`/marketplace/${item.slug || item._id}`}
									className='group'>
									<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
										<div className='relative h-40 bg-slate-100 overflow-hidden'>
											{img ? (
												<img
													src={img}
													alt={item.title}
													className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
												/>
											) : (
												<div className='w-full h-full flex items-center justify-center'>
													<TrendingUp className='text-slate-300' size={32} />
												</div>
											)}
											<span className='absolute top-2.5 right-2.5 rounded-full bg-emerald-500 text-white text-[10px] font-semibold px-2 py-0.5'>
												Available
											</span>
										</div>
										<div className='p-4 flex-1 flex flex-col'>
											<p className='text-[11px] font-semibold uppercase tracking-wide text-orange-600'>
												{item.category}
											</p>
											<h3 className='mt-1 font-semibold text-slate-900 text-sm line-clamp-2 group-hover:text-orange-600 transition-colors'>
												{item.title}
											</h3>
											<div className='mt-auto pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between'>
												<div>
													<p className='text-[10px] text-slate-500'>Asking</p>
													<p className='text-base font-bold text-slate-900'>
														${Number(item.price || 0).toLocaleString()}
													</p>
												</div>
												<div className='text-right text-[11px] text-slate-500 space-y-0.5'>
													{m.country && (
														<p className='inline-flex items-center gap-1'>
															<MapPin size={10} /> {m.country}
														</p>
													)}
													<p className='flex items-center justify-end gap-1'>
														<Eye size={10} /> {item.views || 0}
													</p>
												</div>
											</div>
										</div>
									</article>
								</Link>
							);
						})}
					</div>
				</section>
			)}

			{/* Popular Digital Products Preview */}
			{popularProducts.length > 0 && (
				<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-14'>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1'>
								Digital Store
							</p>
							<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220]'>
								Popular Scripts &amp; Tools
							</h2>
						</div>
						<Link
							href='/shop'
							className='inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700'>
							Explore shop <ArrowRight size={15} />
						</Link>
					</div>

					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
						{popularProducts.map((product: any) => (
							<Link key={product._id} href={`/shop/${product.slug}`} className='group'>
								<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
									<div className='relative h-40 bg-slate-100 overflow-hidden'>
										{product.thumbnail ? (
											<img
												src={product.thumbnail}
												alt={product.title}
												className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
											/>
										) : (
											<div className='w-full h-full flex items-center justify-center'>
												<Package className='text-slate-300' size={32} />
											</div>
										)}
									</div>
									<div className='p-4 flex-1 flex flex-col'>
										<p className='text-[11px] font-semibold uppercase tracking-wide text-orange-600'>
											{product.category}
										</p>
										<h3 className='mt-1 font-semibold text-slate-900 text-sm line-clamp-2 group-hover:text-orange-600 transition-colors'>
											{product.title}
										</h3>
										<div className='mt-auto pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between'>
											<span className='text-base font-bold text-slate-900'>
												{product.currency} {Number(product.price || 0).toLocaleString()}
											</span>
											<span className='inline-flex items-center gap-1 text-xs text-slate-500'>
												<Star size={12} className='text-amber-400 fill-amber-400' />
												{product.rating?.average?.toFixed(1) || "0.0"}
											</span>
										</div>
									</div>
								</article>
							</Link>
						))}
					</div>
				</section>
			)}

			{/* Bento Grid: Categories & Services */}
			<section className='bg-white border-y border-slate-200/80 py-14'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8'>
					<div className='text-center max-w-2xl mx-auto mb-10'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							Everything You Need
						</p>
						<h2 className='text-2xl md:text-4xl font-bold text-[#0b1220]'>
							Built for Digital Creators &amp; Investors
						</h2>
					</div>

					<div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-5'>
						{[
							{
								icon: Monitor,
								title: "Asset Marketplace",
								desc: "Buy & sell AdSense websites, YouTube channels, SaaS & apps with verified metrics.",
								href: "/marketplace",
							},
							{
								icon: Code,
								title: "Code Scripts",
								desc: "Production-ready Next.js, React, PHP & automation scripts with instant download.",
								href: "/shop?category=script",
							},
							{
								icon: Search,
								title: "AdSense & SEO",
								desc: "Professional AdSense approval audits, SEO tools, and monetization guidance.",
								href: "/services/adsense-approval",
							},
							{
								icon: Rocket,
								title: "Custom Development",
								desc: "Bespoke web applications, landing pages, and full-stack engineering.",
								href: "/services/web-development",
							},
						].map((card) => {
							const Icon = card.icon;
							return (
								<Link
									key={card.title}
									href={card.href}
									className='group rounded-2xl border border-slate-200 bg-[#fdf8f1]/50 p-6 transition-all hover:bg-white hover:border-orange-300 hover:shadow-md'>
									<div className='w-10 h-10 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center mb-4'>
										<Icon size={18} />
									</div>
									<h3 className='font-bold text-slate-900 mb-2 group-hover:text-orange-600 transition-colors'>
										{card.title}
									</h3>
									<p className='text-sm text-slate-600 leading-relaxed mb-4'>
										{card.desc}
									</p>
									<span className='inline-flex items-center gap-1 text-xs font-semibold text-orange-600'>
										Explore <ArrowRight size={13} />
									</span>
								</Link>
							);
						})}
					</div>
				</div>
			</section>

			{/* Why Deelzo Trust Grid */}
			<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-14'>
				<div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-5'>
					{[
						{
							icon: Shield,
							title: "Escrow Protection",
							desc: "Admin-assisted handovers keep both buyers and sellers safe.",
						},
						{
							icon: Zap,
							title: "Instant Delivery",
							desc: "Digital products & invoices unlock immediately after checkout.",
						},
						{
							icon: DollarSign,
							title: "Low 5% Fee",
							desc: "Keep 95% of your asset sale value with transparent pricing.",
						},
						{
							icon: Users,
							title: "10,000+ Members",
							desc: "Active community of founders, developers, and digital buyers.",
						},
					].map((f) => {
						const Icon = f.icon;
						return (
							<div
								key={f.title}
								className='rounded-xl border border-slate-200 bg-white p-5 shadow-xs'>
								<div className='w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center mb-3'>
									<Icon size={17} />
								</div>
								<h3 className='font-semibold text-slate-900 text-sm mb-1'>
									{f.title}
								</h3>
								<p className='text-xs text-slate-500 leading-relaxed'>{f.desc}</p>
							</div>
						);
					})}
				</div>
			</section>

			{/* Asset Categories Directory */}
			<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-14'>
				<div className='rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-xs'>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1'>
								Browse by Asset Type
							</p>
							<h2 className='text-xl md:text-2xl font-bold text-[#0b1220]'>
								Popular Categories on Deelzo
							</h2>
						</div>
						<Link
							href='/marketplace'
							className='text-xs font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1'>
							All 13+ categories <ArrowRight size={13} />
						</Link>
					</div>

					<div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3'>
						{[
							{ label: "Websites", icon: Globe, href: "/marketplace" },
							{ label: "YouTube Channels", icon: Youtube, href: "/marketplace" },
							{ label: "AdSense Sites", icon: DollarSign, href: "/marketplace" },
							{ label: "SaaS & Apps", icon: Smartphone, href: "/marketplace" },
							{ label: "Code Scripts", icon: Code, href: "/shop" },
							{ label: "SEO & Tools", icon: Wrench, href: "/shop" },
						].map((cat) => {
							const Icon = cat.icon;
							return (
								<Link
									key={cat.label}
									href={cat.href}
									className='group flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#fdf8f1]/50 p-4 text-center transition hover:bg-white hover:border-orange-300 hover:shadow-sm'>
									<div className='w-9 h-9 rounded-lg bg-[#0b1220] text-orange-400 flex items-center justify-center group-hover:scale-105 transition-transform'>
										<Icon size={16} />
									</div>
									<span className='text-xs font-semibold text-slate-800 group-hover:text-orange-600 transition-colors'>
										{cat.label}
									</span>
								</Link>
							);
						})}
					</div>
				</div>
			</section>

			{/* How Deelzo Works (3-Step Process) */}
			<section className='bg-white border-y border-slate-200/80 py-14'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8'>
					<div className='text-center max-w-2xl mx-auto mb-10'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							Simple &amp; Transparent
						</p>
						<h2 className='text-2xl md:text-4xl font-bold text-[#0b1220]'>
							How Buying &amp; Selling Works
						</h2>
						<p className='text-sm text-slate-600 mt-2'>
							Go from listing discovery to verified asset ownership in three structured steps.
						</p>
					</div>

					<div className='grid md:grid-cols-3 gap-6'>
						{[
							{
								step: "01",
								title: "List or Discover",
								desc: "Sellers submit revenue, traffic & asset proof. Buyers filter verified websites, channels, SaaS, and scripts.",
							},
							{
								step: "02",
								title: "Inspect & Negotiate",
								desc: "Review live analytics, place an offer directly on the listing, or message the seller & admin team.",
							},
							{
								step: "03",
								title: "Escrow & Handover",
								desc: "Complete payment via PayU or Binance Pay. Our team assists with safe domain, account, and code transfer.",
							},
						].map((item) => (
							<div
								key={item.step}
								className='relative rounded-2xl border border-slate-200 bg-[#fdf8f1]/50 p-6'>
								<span className='inline-flex items-center justify-center rounded-lg bg-[#0b1220] text-orange-400 text-xs font-bold px-2.5 py-1 mb-4'>
									STEP {item.step}
								</span>
								<h3 className='text-lg font-bold text-[#0b1220] mb-2'>
									{item.title}
								</h3>
								<p className='text-sm text-slate-600 leading-relaxed'>
									{item.desc}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Interactive Asset Valuation & Fee Savings Calculator */}
			<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-14'>
				<div className='rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden grid lg:grid-cols-12'>
					<div className='lg:col-span-6 p-6 md:p-9 space-y-6'>
						<div>
							<span className='inline-flex items-center gap-1.5 rounded-md bg-orange-50 border border-orange-200/70 px-2.5 py-1 text-[11px] font-semibold text-orange-700 mb-3'>
								<Calculator size={13} />
								Valuation &amp; Fee Calculator
							</span>
							<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220]'>
								Estimate Your Asset Value &amp; Fee Savings
							</h2>
							<p className='text-sm text-slate-600 mt-2'>
								Slide your monthly net profit to preview typical 24x–30x market valuation
								and see how much more you keep with Deelzo&apos;s flat 5% fee.
							</p>
						</div>

						<div className='space-y-3 rounded-xl bg-[#fdf8f1] border border-slate-200 p-4'>
							<div className='flex items-center justify-between text-sm'>
								<span className='font-medium text-slate-700'>Monthly Net Revenue</span>
								<span className='text-lg font-bold text-[#0b1220]'>
									${calcMonthlyRev.toLocaleString()}/mo
								</span>
							</div>
							<input
								type='range'
								min={100}
								max={10000}
								step={100}
								value={calcMonthlyRev}
								onChange={(e) => setCalcMonthlyRev(Number(e.target.value))}
								className='w-full accent-orange-600 cursor-pointer'
							/>
							<div className='flex justify-between text-[11px] text-slate-400'>
								<span>$100/mo</span>
								<span>$5,000/mo</span>
								<span>$10,000/mo</span>
							</div>
						</div>

						<Link href='/dashboard/create-listing' className='inline-block'>
							<Button className='bg-orange-600 hover:bg-orange-700 text-white rounded-full px-6 h-10 text-sm font-semibold gap-2 cursor-pointer'>
								List Your Asset Now <ArrowRight size={14} />
							</Button>
						</Link>
					</div>

					<div className='lg:col-span-6 bg-[#0b1220] text-white p-6 md:p-9 flex flex-col justify-between'>
						<div className='space-y-4'>
							<div className='flex items-center justify-between border-b border-white/10 pb-3'>
								<span className='text-xs font-semibold uppercase tracking-wider text-slate-400'>
									Estimated Sale Valuation (24x–30x)
								</span>
								<span className='rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300'>
									LIVE ESTIMATE
								</span>
							</div>

							<p className='text-3xl md:text-4xl font-bold tracking-tight text-white'>
								${(calcMonthlyRev * 24).toLocaleString()} – $
								{(calcMonthlyRev * 30).toLocaleString()}
							</p>

							<div className='grid sm:grid-cols-2 gap-3 pt-2'>
								<div className='rounded-xl bg-white/5 border border-white/10 p-4'>
									<p className='text-[11px] text-slate-400'>Your Payout on Deelzo (95%)</p>
									<p className='text-xl font-bold text-emerald-400 mt-1'>
										${Math.round(calcMonthlyRev * 27 * 0.95).toLocaleString()}
									</p>
									<p className='text-[11px] text-slate-400 mt-0.5'>Flat 5% platform fee</p>
								</div>
								<div className='rounded-xl bg-white/5 border border-white/10 p-4'>
									<p className='text-[11px] text-slate-400'>You Save vs 15% Brokers</p>
									<p className='text-xl font-bold text-orange-400 mt-1'>
										+${Math.round(calcMonthlyRev * 27 * 0.1).toLocaleString()}
									</p>
									<p className='text-[11px] text-slate-400 mt-0.5'>Extra profit kept</p>
								</div>
							</div>
						</div>

						<div className='mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-slate-400'>
							<Lock size={13} className='text-emerald-400 shrink-0' />
							<span>Zero upfront listing fees. Pay only when your asset sells.</span>
						</div>
					</div>
				</div>
			</section>

			{/* Testimonials */}
			<section className='bg-white border-y border-slate-200/80 py-14'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8'>
					<div className='text-center max-w-2xl mx-auto mb-10'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							Trusted Worldwide
						</p>
						<h2 className='text-2xl md:text-4xl font-bold text-[#0b1220]'>
							What Founders &amp; Buyers Say
						</h2>
					</div>

					<div className='grid md:grid-cols-3 gap-5'>
						{[
							{
								name: "Rahul Verma",
								role: "Sold AdSense Website ($2,400)",
								quote:
									"Listed my site on Monday, got verified bids within 48 hours, and completed the domain + AdSense handover smoothly with admin support.",
							},
							{
								name: "Daniel Carter",
								role: "Purchased SaaS & Scripts",
								quote:
									"The shop scripts saved weeks of engineering time, and having instant invoice & file downloads right in my dashboard is super clean.",
							},
							{
								name: "Priya Nair",
								role: "AdSense Approval Client",
								quote:
									"Their technical audit pinpointed the exact thin-content and policy gaps holding back our site. Approved on the very next review.",
							},
						].map((t) => (
							<div
								key={t.name}
								className='rounded-2xl border border-slate-200 bg-[#fdf8f1]/40 p-6 flex flex-col justify-between'>
								<div>
									<div className='flex items-center justify-between mb-4'>
										<div className='flex gap-0.5'>
											{[...Array(5)].map((_, i) => (
												<Star
													key={i}
													size={14}
													className='text-amber-400 fill-amber-400'
												/>
											))}
										</div>
										<Quote size={18} className='text-orange-300' />
									</div>
									<p className='text-sm text-slate-700 leading-relaxed mb-5'>
										&ldquo;{t.quote}&rdquo;
									</p>
								</div>
								<div className='flex items-center gap-3 pt-4 border-t border-slate-200/70'>
									<div className='w-9 h-9 rounded-full bg-[#0b1220] text-white flex items-center justify-center text-xs font-bold shrink-0'>
										{t.name.charAt(0)}
									</div>
									<div>
										<p className='text-sm font-semibold text-slate-900'>{t.name}</p>
										<p className='text-xs text-slate-500'>{t.role}</p>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* FAQ Accordion */}
			<section className='max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-14'>
				<div className='text-center mb-8'>
					<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
						FAQ
					</p>
					<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220]'>
						Frequently Asked Questions
					</h2>
				</div>

				<div className='space-y-3'>
					{[
						{
							q: "How does escrow & asset handover work on Deelzo?",
							a: "Once a buyer and seller agree on a price, our admin team guides the transfer of domains, source code, analytics access, and accounts before releasing funds — keeping both parties protected.",
						},
						{
							q: "What are the platform fees for selling an asset?",
							a: "Deelzo charges a flat 5% platform fee on completed marketplace sales. Listing your website, YouTube channel, or SaaS is completely free.",
						},
						{
							q: "How do I download scripts or tools bought from the Shop?",
							a: "Immediately after payment confirmation, your purchased files and PDF invoice are unlocked inside Dashboard → My Orders for instant download.",
						},
						{
							q: "Which payment methods are supported?",
							a: "You can pay securely via PayU India (UPI, Debit/Credit Cards, NetBanking) or Binance Pay (USDT TRC-20 / BEP-20).",
						},
						{
							q: "Can I request custom web development or AdSense approval help?",
							a: "Yes! Visit our Services page or message us on WhatsApp directly for custom Next.js builds, UI/UX redesigns, and Google AdSense readiness audits.",
						},
					].map((faq, idx) => {
						const isOpen = openFaq === idx;
						return (
							<div
								key={faq.q}
								className='rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs'>
								<button
									type='button'
									onClick={() => setOpenFaq(isOpen ? null : idx)}
									className='w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 transition-colors'>
									<span className='text-sm sm:text-base font-semibold text-[#0b1220]'>
										{faq.q}
									</span>
									<ChevronDown
										size={17}
										className={`text-slate-400 shrink-0 transition-transform ${
											isOpen ? "rotate-180 text-orange-600" : ""
										}`}
									/>
								</button>
								{isOpen && (
									<div className='px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3'>
										{faq.a}
									</div>
								)}
							</div>
						);
					})}
				</div>
			</section>

			{/* Final Dark Navy CTA */}
			<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-16'>
				<div className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-8 md:p-12 shadow-xl'>
					<div className='pointer-events-none absolute -top-20 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
					<div className='relative flex flex-col md:flex-row md:items-center justify-between gap-6'>
						<div className='max-w-xl'>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
								Start Today
							</p>
							<h2 className='text-2xl md:text-4xl font-bold tracking-tight'>
								Ready to buy, sell, or launch your next digital asset?
							</h2>
							<p className='mt-2.5 text-sm md:text-base text-slate-400'>
								Join thousands of creators and investors on Deelzo — or chat with our
								team directly for custom solutions.
							</p>
						</div>
						<div className='flex flex-wrap gap-3 shrink-0'>
							<Link href='/dashboard/create-listing'>
								<Button className='bg-orange-600 hover:bg-orange-700 text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									List an Asset <ArrowRight size={15} />
								</Button>
							</Link>
							<a
								href={`https://wa.me/${PHONE}`}
								target='_blank'
								rel='noopener noreferrer'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									<MessageCircle size={15} className='text-emerald-400' />
									Chat on WhatsApp
								</Button>
							</a>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
