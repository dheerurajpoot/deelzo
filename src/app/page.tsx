"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	ArrowRight,
	Check,
	CheckCircle2,
	ChevronDown,
	Eye,
	MapPin,
	Pause,
	Play,
	Quote,
	Shield,
	Sparkles,
	Star,
	Store,
	TrendingUp,
	Calculator,
	Package,
	FileText,
	ShieldCheck,
	Gavel,
	Lock,
	ArrowLeftRight,
	ChevronLeft,
	ChevronRight,
	BarChart3,
	Globe,
	Youtube,
	Code2,
} from "lucide-react";
import { listingService } from "@/services/listingService";
import { productService } from "@/services/productService";

const VAULT_STAGES = [
	{
		step: "01",
		short: "List",
		icon: FileText,
		title: "List your verified asset",
		description: "Submit your website, YouTube channel, or SaaS with revenue and traffic proof.",
		checklist: [
			{ label: "Asset metrics attached", tag: "Verified" },
			{ label: "Asking price & reserve set", tag: "Configured" },
		],
		fundsStatus: "not required",
		fundsTone: "slate",
	},
	{
		step: "02",
		short: "Verify",
		icon: ShieldCheck,
		title: "Metrics & ownership review",
		description: "Our team checks AdSense, Analytics, and domain ownership before publishing.",
		checklist: [
			{ label: "Revenue screenshots checked", tag: "Approved" },
			{ label: "Live URL & niche verified", tag: "Live" },
		],
		fundsStatus: "not required",
		fundsTone: "slate",
	},
	{
		step: "03",
		short: "Offer",
		icon: Gavel,
		title: "Receive & compare offers",
		description: "Buyers place transparent bids or buy directly at your asking price.",
		checklist: [
			{ label: "Instant email offer alerts", tag: "Active" },
			{ label: "Direct seller negotiation", tag: "In progress" },
		],
		fundsStatus: "pending checkout",
		fundsTone: "amber",
	},
	{
		step: "04",
		short: "Pay",
		icon: Lock,
		title: "Escrow payment locked",
		description: "Buyer pays securely via USDT (TRC-20 / BEP-20) or PayU and submits proof.",
		checklist: [
			{ label: "TxID & receipt uploaded", tag: "Submitted" },
			{ label: "Admin payment verification", tag: "Secured" },
		],
		fundsStatus: "held",
		fundsTone: "emerald",
	},
	{
		step: "05",
		short: "Transfer",
		icon: ArrowLeftRight,
		title: "Assisted handover",
		description: "Our team helps move the domain, accounts and code.",
		checklist: [
			{ label: "Domain transfer", tag: "Guided" },
			{ label: "Account access", tag: "Verifying" },
		],
		fundsStatus: "held",
		fundsTone: "emerald",
	},
	{
		step: "06",
		short: "Release",
		icon: CheckCircle2,
		title: "Funds released to seller",
		description: "Once the buyer confirms full access, payout is released minus our flat 5% fee.",
		checklist: [
			{ label: "Buyer sign-off confirmed", tag: "Complete" },
			{ label: "Payout settled to seller", tag: "Released" },
		],
		fundsStatus: "released",
		fundsTone: "violet",
	},
];

const MARQUEE_ITEMS = [
	"Websites",
	"YouTube Channels",
	"SaaS Apps",
	"AdSense Sites",
	"Code Scripts",
	"SEO Tools",
];

const FAQS = [
	{
		q: "How does Deelzo protect buyers and sellers during handover?",
		a: "Every deal moves through our 6-stage vault workflow. Funds are verified and held while our team assists with transferring domains, AdSense/channel permissions, and code repositories before payout is released.",
	},
	{
		q: "What payment methods are supported?",
		a: "Marketplace acquisitions support USDT (TRC-20 & BEP-20) with proof verification, and our Digital Shop supports PayU India (UPI, Cards, NetBanking) as well as USDT.",
	},
	{
		q: "What fees does Deelzo charge?",
		a: "Listing your digital asset is completely free with zero upfront charges. We only charge a transparent 5% flat platform fee when your asset sells.",
	},
	{
		q: "How quickly do I get Digital Shop products?",
		a: "Digital scripts, tools, and templates are delivered immediately after payment confirmation inside your Workspace → Orders page.",
	},
];

export default function Home() {
	const [activeStage, setActiveStage] = useState(4); // Stage 05 default like screenshot
	const [isPlaying, setIsPlaying] = useState(true);
	const [featuredListings, setFeaturedListings] = useState<any[]>([]);
	const [popularProducts, setPopularProducts] = useState<any[]>([]);
	const [calcMonthlyRev, setCalcMonthlyRev] = useState(500);
	const [calcMultiple, setCalcMultiple] = useState(24);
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

	useEffect(() => {
		if (!isPlaying) return;
		const timer = setInterval(() => {
			setActiveStage((prev) => (prev + 1) % VAULT_STAGES.length);
		}, 3800);
		return () => clearInterval(timer);
	}, [isPlaying]);

	const stage = VAULT_STAGES[activeStage];
	const progressPct = ((activeStage + 1) / VAULT_STAGES.length) * 100;
	const estimatedVal = calcMonthlyRev * calcMultiple;

	return (
		<div
			className='min-h-screen bg-[#f9fbfa] text-slate-900'
			style={{
				backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
				backgroundSize: "24px 24px",
			}}>
			{/* Hero Section */}
			<section className='relative overflow-hidden pt-8 pb-12 sm:pt-14 sm:pb-20 md:pt-20 md:pb-24'>
				{/* Animated Pastel Mint-to-Lavender Aura */}
				<div
					className='animate-aurora pointer-events-none absolute inset-x-0 -top-10 h-[560px]'
					style={{
						background:
							"radial-gradient(circle at 28% 35%, rgba(167, 243, 208, 0.62) 0%, rgba(249, 251, 250, 0) 50%), radial-gradient(circle at 72% 38%, rgba(221, 214, 254, 0.62) 0%, rgba(249, 251, 250, 0) 50%), radial-gradient(circle at 50% 65%, rgba(186, 230, 253, 0.32) 0%, rgba(249, 251, 250, 0) 55%)",
					}}
				/>

				<div className='relative max-w-6xl mx-auto px-4 md:px-6'>
					{/* Floating Cards (Desktop) */}
					<div className='hidden lg:block'>
						<div className='animate-float-slow absolute left-2 top-12 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg shadow-emerald-950/5 flex items-center gap-3 hover:scale-[1.03] transition-transform'>
							<div className='w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0'>
								<ShieldCheck size={17} />
							</div>
							<div>
								<div className='flex items-center gap-1.5'>
									<span className='w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' />
									<p className='text-xs font-bold text-slate-900'>Escrow held</p>
								</div>
								<p className='text-[11px] text-slate-500'>Demo deal · stage 4</p>
							</div>
						</div>
						<div className='animate-float-delayed absolute left-10 bottom-4 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg shadow-amber-950/5 flex items-center gap-3 hover:scale-[1.03] transition-transform'>
							<div className='w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0'>
								<ArrowLeftRight size={16} />
							</div>
							<div>
								<p className='text-xs font-bold text-slate-900'>Domain transfer</p>
								<p className='text-[11px] text-slate-500'>Assisted handover</p>
							</div>
						</div>
						<div className='animate-float-delayed absolute right-2 top-16 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg shadow-violet-950/5 flex items-center gap-3 hover:scale-[1.03] transition-transform'>
							<div className='w-9 h-9 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 shrink-0'>
								<BarChart3 size={16} />
							</div>
							<div>
								<div className='flex items-center gap-1.5'>
									<span className='w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse' />
									<p className='text-xs font-bold text-slate-900'>Metrics reviewed</p>
								</div>
								<p className='text-[11px] text-slate-500'>Verified analytics</p>
							</div>
						</div>
						<div className='animate-float-slow absolute right-12 bottom-6 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg shadow-sky-950/5 flex items-center gap-3 hover:scale-[1.03] transition-transform'>
							<div className='w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0'>
								<Lock size={15} />
							</div>
							<div>
								<p className='text-xs font-bold text-slate-900'>USDT &amp; PayU</p>
								<p className='text-[11px] text-slate-500'>Instant checkout</p>
							</div>
						</div>
					</div>

					{/* Top Pill Badge */}
					<div className='flex justify-center mb-5 sm:mb-6 animate-fade-up'>
						<div className='inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-xs px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-medium text-slate-700 shadow-xs'>
							<span className='w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' />
							<span>Escrow assisted</span>
							<span className='text-slate-300'>·</span>
							<span className='font-semibold text-amber-700'>Flat 5% fee</span>
							<span className='text-slate-300'>·</span>
							<span>USDT &amp; PayU</span>
						</div>
					</div>

					{/* Main Headline */}
					<div className='text-center max-w-3xl mx-auto animate-fade-up'>
						<h1 className='text-[34px] sm:text-5xl md:text-[64px] font-extrabold tracking-tight text-[#0f172a] leading-[1.06]'>
							Own a business
							<br />
							that{" "}
							<span className='bg-gradient-to-r from-violet-600 via-indigo-500 to-emerald-600 bg-clip-text text-transparent'>
								already
							</span>{" "}
							earns.
						</h1>

						<p className='mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed px-1'>
							Buy and sell websites, YouTube channels, SaaS apps and code scripts,
							with our team guiding every handover.
						</p>

						{/* CTA Buttons */}
						<div className='mt-6 sm:mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 max-w-sm sm:max-w-none mx-auto'>
							<Link href='/marketplace' className='w-full sm:w-auto'>
								<Button className='group w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl px-6 h-11 text-sm font-semibold shadow-md shadow-emerald-700/20 gap-2 cursor-pointer transition-all hover:-translate-y-0.5'>
									Explore Marketplace
									<ArrowRight size={15} className='transition-transform group-hover:translate-x-0.5' />
								</Button>
							</Link>
							<Link href='/shop' className='w-full sm:w-auto'>
								<Button
									variant='outline'
									className='w-full sm:w-auto bg-[#fbf7ee] hover:bg-[#f5eedc] border-amber-200/80 text-slate-900 rounded-xl px-6 h-11 text-sm font-semibold shadow-xs cursor-pointer transition-all hover:-translate-y-0.5'>
									Browse Digital Shop
								</Button>
							</Link>
						</div>

						{/* Trust Micro-Line */}
						<div className='mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-slate-500 font-medium'>
							<span className='inline-flex items-center gap-1.5'>
								<Check size={13} className='text-emerald-700' />
								Zero upfront listing fees
							</span>
							<span className='inline-flex items-center gap-1.5'>
								<Check size={13} className='text-emerald-700' />
								Pay only when it sells
							</span>
						</div>

						{/* Mobile Live Highlights Strip (replaces desktop floating cards on mobile) */}
						<div className='mt-7 grid grid-cols-3 gap-2 lg:hidden'>
							<div className='rounded-xl border border-slate-200/90 bg-white/95 p-2.5 text-center shadow-xs'>
								<p className='text-xs font-extrabold text-emerald-700'>Escrow</p>
								<p className='text-[10px] text-slate-500 mt-0.5'>Protected deals</p>
							</div>
							<div className='rounded-xl border border-slate-200/90 bg-white/95 p-2.5 text-center shadow-xs'>
								<p className='text-xs font-extrabold text-amber-700'>5% Fee</p>
								<p className='text-[10px] text-slate-500 mt-0.5'>Zero upfront</p>
							</div>
							<div className='rounded-xl border border-slate-200/90 bg-white/95 p-2.5 text-center shadow-xs'>
								<p className='text-xs font-extrabold text-violet-700'>Verified</p>
								<p className='text-[10px] text-slate-500 mt-0.5'>Live metrics</p>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Infinite Marquee Strip */}
			<div className='border-y border-slate-200/80 bg-white/95 backdrop-blur-xs overflow-hidden py-3.5'>
				<div className='animate-marquee flex items-center'>
					{[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
						<div key={idx} className='flex items-center'>
							<span className='px-6 sm:px-8 text-sm font-semibold text-slate-800 whitespace-nowrap'>
								{item}
							</span>
							<span className='text-emerald-600 text-sm' aria-hidden='true'>
								✦
							</span>
						</div>
					))}
				</div>
			</div>

			{/* Follow a deal through the vault */}
			<section className='max-w-5xl mx-auto px-4 md:px-6 py-14 sm:py-16 md:py-20'>
				<div className='text-center mb-8 sm:mb-10'>
					<div className='inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-800 mb-3'>
						<span className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse' />
						6-Stage Escrow Workflow
					</div>
					<h2 className='text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0f172a]'>
						Follow a deal through the vault
					</h2>
					<p className='mt-2 text-sm text-slate-500 max-w-lg mx-auto'>
						Click any stage below to inspect how Deelzo protects both buyer and seller from listing to payout.
					</p>
				</div>

				{/* 6 Clickable Step Cards with Connected Progress Track */}
				<div className='relative'>
					{/* Connecting Track (Desktop) */}
					<div className='hidden sm:block absolute top-1/2 left-6 right-6 h-1 -translate-y-1/2 rounded-full bg-slate-200/90 pointer-events-none'>
						<div
							className='h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-500 to-violet-500 transition-all duration-500'
							style={{ width: `${((activeStage) / (VAULT_STAGES.length - 1)) * 100}%` }}
						/>
					</div>

					<div className='relative z-10 grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3'>
						{VAULT_STAGES.map((s, idx) => {
							const active = idx === activeStage;
							const passed = idx < activeStage;
							const Icon = s.icon;
							return (
								<button
									key={s.step}
									type='button'
									onClick={() => {
										setActiveStage(idx);
										setIsPlaying(false);
									}}
									className={`group relative rounded-2xl border p-2.5 sm:p-3.5 text-left transition-all duration-300 cursor-pointer ${
										active
											? "border-emerald-600 bg-white ring-4 ring-emerald-500/15 shadow-lg shadow-emerald-900/10 -translate-y-1"
											: passed
											? "border-emerald-300 bg-emerald-50/60 hover:border-emerald-500"
											: "border-slate-200 bg-white hover:border-slate-300 hover:-translate-y-0.5"
									}`}>
									<div className='flex items-center justify-between gap-1'>
										<div
											className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center transition-colors ${
												active
													? "bg-emerald-700 text-white shadow-sm"
													: passed
													? "bg-emerald-100 text-emerald-700"
													: "bg-slate-100 text-slate-500 group-hover:bg-slate-200/70"
											}`}>
											{passed ? <Check size={14} /> : <Icon size={14} />}
										</div>
										<span
											className={`text-[10px] font-mono font-bold ${
												active
													? "text-emerald-700"
													: passed
													? "text-emerald-600"
													: "text-slate-400"
											}`}>
											{s.step}
										</span>
									</div>
									<p
										className={`text-xs sm:text-sm font-bold mt-2 truncate ${
											active ? "text-emerald-950" : "text-slate-900"
										}`}>
										{s.short}
									</p>
									<div className='mt-2 h-1 w-full rounded-full bg-slate-100 overflow-hidden'>
										<div
											className={`h-full rounded-full transition-all duration-500 ${
												active
													? "bg-gradient-to-r from-emerald-600 to-violet-500 w-full"
													: passed
													? "bg-emerald-500 w-full"
													: "w-0"
											}`}
										/>
									</div>
								</button>
							);
						})}
					</div>
				</div>

				{/* Smooth Overall Progress Line (Mobile) */}
				<div className='sm:hidden mt-3.5 h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden'>
					<div
						className='h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-500 to-violet-500 transition-all duration-500'
						style={{ width: `${progressPct}%` }}
					/>
				</div>

				{/* Active Stage Deal Room Card */}
				<div className='mt-6 rounded-3xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 overflow-hidden grid grid-cols-1 md:grid-cols-12'>
					<div key={stage.step} className='md:col-span-6 p-6 sm:p-8 flex flex-col justify-between animate-fade-up'>
						<div>
							<div className='inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600'>
								<span className='w-1.5 h-1.5 rounded-full bg-emerald-600' />
								STAGE {stage.step} OF 06
							</div>
							<h3 className='mt-3 text-2xl sm:text-[28px] font-extrabold text-[#0f172a] tracking-tight'>
								{stage.title}
							</h3>
							<p className='mt-2.5 text-sm text-slate-600 leading-relaxed'>
								{stage.description}
							</p>
						</div>

						<div className='mt-7 flex flex-wrap items-center gap-2'>
							<button
								type='button'
								onClick={() => setIsPlaying((p) => !p)}
								className='inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition cursor-pointer shadow-2xs'>
								{isPlaying ? <Pause size={13} /> : <Play size={13} />}
								{isPlaying ? "Pause demo" : "Play demo"}
							</button>
							<div className='inline-flex items-center gap-1'>
								<button
									type='button'
									onClick={() => {
										setIsPlaying(false);
										setActiveStage((prev) => (prev - 1 + VAULT_STAGES.length) % VAULT_STAGES.length);
									}}
									aria-label='Previous stage'
									className='h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer'>
									<ChevronLeft size={14} />
								</button>
								<button
									type='button'
									onClick={() => {
										setIsPlaying(false);
										setActiveStage((prev) => (prev + 1) % VAULT_STAGES.length);
									}}
									aria-label='Next stage'
									className='h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer'>
									<ChevronRight size={14} />
								</button>
							</div>
							<Link
								href='/marketplace'
								className='ml-auto inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800'>
								Start a deal <ArrowRight size={13} />
							</Link>
						</div>
					</div>

					<div className='md:col-span-6 bg-gradient-to-br from-emerald-50/75 via-teal-50/40 to-violet-50/40 border-t md:border-t-0 md:border-l border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between'>
						<div>
							<div className='flex items-center justify-between gap-2 mb-4'>
								<div className='flex items-center gap-2'>
									<span className='flex items-center gap-1'>
										<span className='w-2 h-2 rounded-full bg-rose-400' />
										<span className='w-2 h-2 rounded-full bg-amber-400' />
										<span className='w-2 h-2 rounded-full bg-emerald-400' />
									</span>
									<span className='font-mono text-[11px] text-slate-500'>
										deelzo://deal-room · demo
									</span>
								</div>
								<span className='inline-flex items-center gap-1 rounded-full bg-white/90 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700'>
									<span className='w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' />
									Live
								</span>
							</div>

							<div className='space-y-2.5'>
								{stage.checklist.map((item) => (
									<div
										key={item.label}
										className='flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white/95 px-4 py-3 text-xs font-semibold text-slate-800 shadow-xs'>
										<span className='flex items-center gap-2.5 min-w-0'>
											<span className='w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0'>
												<Check size={11} className='text-emerald-700' />
											</span>
											<span className='truncate'>{item.label}</span>
										</span>
										<span className='rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 shrink-0'>
											{item.tag}
										</span>
									</div>
								))}
							</div>
						</div>

						<div className='mt-5 pt-4 border-t border-slate-200/70 flex items-center justify-between gap-2'>
							<span className='font-mono text-xs text-slate-500'>Funds status</span>
							<span
								className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wide ${
									stage.fundsTone === "emerald"
										? "bg-emerald-100 text-emerald-800"
										: stage.fundsTone === "violet"
										? "bg-violet-100 text-violet-800"
										: stage.fundsTone === "amber"
										? "bg-amber-100 text-amber-800"
										: "bg-slate-200/80 text-slate-700"
								}`}>
								<span className='w-1.5 h-1.5 rounded-full bg-current' />
								{stage.fundsStatus}
							</span>
						</div>
					</div>
				</div>

				{/* 3 Category Highlight Cards */}
				<div className='mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4'>
					<Link
						href='/marketplace?category=Website'
						className='group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md hover:border-emerald-300 hover:-translate-y-0.5 transition-all flex items-start justify-between gap-3'>
						<div className='flex items-start gap-3'>
							<div className='w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0'>
								<Globe size={18} />
							</div>
							<div>
								<h4 className='text-base font-bold text-emerald-800 group-hover:text-emerald-700'>
									Websites
								</h4>
								<p className='text-xs text-slate-500 mt-0.5'>Content and AdSense sites</p>
							</div>
						</div>
						<ArrowRight size={15} className='text-slate-300 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all mt-1 shrink-0' />
					</Link>
					<Link
						href='/marketplace?category=YouTube'
						className='group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md hover:border-amber-300 hover:-translate-y-0.5 transition-all flex items-start justify-between gap-3'>
						<div className='flex items-start gap-3'>
							<div className='w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0'>
								<Youtube size={18} />
							</div>
							<div>
								<h4 className='text-base font-bold text-amber-700'>YouTube Channels</h4>
								<p className='text-xs text-slate-500 mt-0.5'>Audiences ready to grow</p>
							</div>
						</div>
						<ArrowRight size={15} className='text-slate-300 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-all mt-1 shrink-0' />
					</Link>
					<Link
						href='/shop'
						className='group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all flex items-start justify-between gap-3'>
						<div className='flex items-start gap-3'>
							<div className='w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0'>
								<Code2 size={18} />
							</div>
							<div>
								<h4 className='text-base font-bold text-blue-700'>SaaS &amp; Code</h4>
								<p className='text-xs text-slate-500 mt-0.5'>Apps and production scripts</p>
							</div>
						</div>
						<ArrowRight size={15} className='text-slate-300 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all mt-1 shrink-0' />
					</Link>
				</div>
			</section>

			{/* Featured Marketplace Listings */}
			{featuredListings.length > 0 && (
				<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-16'>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-emerald-700 mb-1'>
								Verified Inventory
							</p>
							<h2 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f172a]'>
								Featured Marketplace Assets
							</h2>
						</div>
						<Link
							href='/marketplace'
							className='inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800'>
							View all listings <ArrowRight size={15} />
						</Link>
					</div>

					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
						{featuredListings.map((l) => {
							const img = l.thumbnail || l.images?.[0];
							const m = l.metrics || {};
							const multiple =
								m.monthlyRevenue > 0 && l.price
									? (l.price / (m.monthlyRevenue * 12)).toFixed(1)
									: null;
							return (
								<Link key={l._id} href={`/marketplace/${l.slug || l._id}`} className='group'>
									<article className='h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all duration-300 hover:shadow-lg hover:border-emerald-300 hover:-translate-y-0.5'>
										<div className='relative h-40 bg-slate-100 overflow-hidden'>
											{img ? (
												<img
													src={img}
													alt={l.title}
													className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
												/>
											) : (
												<div className='w-full h-full flex items-center justify-center'>
													<TrendingUp className='text-slate-300' size={32} />
												</div>
											)}
											<span className='absolute top-2.5 right-2.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold px-2.5 py-0.5 shadow'>
												Available
											</span>
										</div>
										<div className='p-4 flex-1 flex flex-col'>
											<p className='text-[11px] font-semibold uppercase tracking-wide text-emerald-700'>
												{l.category}
											</p>
											<h3 className='mt-1 font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-emerald-700 transition-colors'>
												{l.title}
											</h3>
											<div className='mt-3 grid grid-cols-2 gap-2 text-center'>
												<div className='rounded-lg bg-slate-50 py-1.5 px-2'>
													<p className='text-[10px] text-slate-500'>Rev / mo</p>
													<p className='text-xs font-bold text-slate-900'>
														{m.monthlyRevenue != null
															? `$${Number(m.monthlyRevenue).toLocaleString()}`
															: "—"}
													</p>
												</div>
												<div className='rounded-lg bg-slate-50 py-1.5 px-2'>
													<p className='text-[10px] text-slate-500'>Ad Manager</p>
													<p className='text-xs font-bold text-slate-900 truncate'>
														{l.details?.adManager || "—"}
													</p>
												</div>
											</div>
											<div className='mt-auto pt-3.5 mt-3.5 border-t border-slate-100 flex items-end justify-between'>
												<div>
													<p className='text-[10px] text-slate-500'>Asking price</p>
													<p className='text-lg font-extrabold text-slate-900'>
														${Number(l.price || 0).toLocaleString()}
													</p>
													{multiple && (
														<p className='text-[10px] text-slate-500'>{multiple}x annual</p>
													)}
												</div>
												<div className='flex flex-col items-end gap-0.5 text-[11px] text-slate-500'>
													{m.country && (
														<span className='inline-flex items-center gap-1'>
															<MapPin size={10} /> {m.country}
														</span>
													)}
													<span className='inline-flex items-center gap-1'>
														<Eye size={10} /> {l.views || 0}
													</span>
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

			{/* Popular Digital Shop Products */}
			{popularProducts.length > 0 && (
				<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-16'>
					<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-violet-600 mb-1'>
								Instant Download
							</p>
							<h2 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f172a]'>
								Scripts &amp; Tools from the Shop
							</h2>
						</div>
						<Link
							href='/shop'
							className='inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800'>
							Browse digital shop <ArrowRight size={15} />
						</Link>
					</div>

					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
						{popularProducts.map((p) => (
							<Link key={p._id} href={`/shop/${p.slug}`} className='group'>
								<article className='h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all duration-300 hover:shadow-lg hover:border-violet-300 hover:-translate-y-0.5'>
									<div className='relative h-40 bg-slate-100 overflow-hidden'>
										{p.thumbnail ? (
											<img
												src={p.thumbnail}
												alt={p.title}
												className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
											/>
										) : (
											<div className='w-full h-full flex items-center justify-center'>
												<Package className='text-slate-300' size={32} />
											</div>
										)}
									</div>
									<div className='p-4 flex-1 flex flex-col'>
										<p className='text-[11px] font-semibold uppercase tracking-wide text-violet-600'>
											{p.category}
										</p>
										<h3 className='mt-1 font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-emerald-700 transition-colors'>
											{p.title}
										</h3>
										<div className='mt-auto pt-3.5 mt-3 border-t border-slate-100 flex items-center justify-between'>
											<span className='text-lg font-extrabold text-slate-900'>
												{p.currency === "INR" ? "₹" : "$"}
												{Number(p.price || 0).toLocaleString()}
											</span>
											<span className='inline-flex items-center gap-1 text-xs font-medium text-slate-500'>
												<Star size={12} className='text-amber-400 fill-amber-400' />
												{p.rating?.average?.toFixed(1) || "5.0"}
											</span>
										</div>
									</div>
								</article>
							</Link>
						))}
					</div>
				</section>
			)}

			{/* Interactive Asset Valuation Calculator */}
			<section className='max-w-5xl mx-auto px-4 md:px-6 pb-16'>
				<div className='rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 md:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'>
					<div className='lg:col-span-7 space-y-5'>
						<div className='inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800'>
							<Calculator size={13} />
							Free Exit Estimator
						</div>
						<h2 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f172a]'>
							What is your digital asset worth?
						</h2>
						<p className='text-sm text-slate-600'>
							Slide your average monthly net profit and typical category multiple to estimate your exit value on Deelzo.
						</p>

						<div className='space-y-4 pt-1'>
							<div>
								<div className='flex justify-between text-xs font-semibold mb-1.5'>
									<span className='text-slate-600'>Monthly Net Revenue</span>
									<span className='text-emerald-800'>${calcMonthlyRev.toLocaleString()}/mo</span>
								</div>
								<input
									type='range'
									min={50}
									max={10000}
									step={50}
									value={calcMonthlyRev}
									onChange={(e) => setCalcMonthlyRev(Number(e.target.value))}
									className='w-full accent-emerald-700 cursor-pointer'
								/>
							</div>

							<div>
								<div className='flex justify-between text-xs font-semibold mb-1.5'>
									<span className='text-slate-600'>Valuation Multiple</span>
									<span className='text-violet-700'>{calcMultiple}x monthly</span>
								</div>
								<input
									type='range'
									min={12}
									max={42}
									step={2}
									value={calcMultiple}
									onChange={(e) => setCalcMultiple(Number(e.target.value))}
									className='w-full accent-violet-600 cursor-pointer'
								/>
							</div>
						</div>
					</div>

					<div className='lg:col-span-5 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-white to-violet-50/70 p-6 text-center'>
						<p className='text-xs font-semibold uppercase tracking-wider text-slate-500'>
							Estimated Valuation
						</p>
						<p className='mt-2 text-4xl sm:text-5xl font-extrabold text-[#0f172a]'>
							${estimatedVal.toLocaleString()}
						</p>
						<p className='mt-2 text-xs text-slate-500'>
							You keep{" "}
							<strong className='text-emerald-800'>
								${Math.round(estimatedVal * 0.95).toLocaleString()}
							</strong>{" "}
							after our flat 5% fee.
						</p>
						<Link href='/dashboard/create-listing' className='block mt-5'>
							<Button className='w-full bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-10 font-semibold gap-2 cursor-pointer'>
								List Your Asset Free <ArrowRight size={14} />
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* Testimonials */}
			<section className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-16'>
				<div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
					{[
						{
							quote: "Sold my AdSense content site in 6 days. The assisted domain and AdSense handover made the buyer completely confident.",
							name: "Aarav M.",
							role: "Publisher · Sold for $2,400",
						},
						{
							quote: "Paid in USDT TRC-20 and had the domain and WordPress backup transferred the same evening with admin supervision.",
							name: "Daniel K.",
							role: "Media Buyer · 3 Acquisitions",
						},
						{
							quote: "The Next.js scripts in the Digital Shop saved me weeks of boilerplate work. Instant download and clean code.",
							name: "Rohan S.",
							role: "Indie Founder",
						},
					].map((t) => (
						<div
							key={t.name}
							className='rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between'>
							<div>
								<Quote size={20} className='text-emerald-600 mb-3' />
								<p className='text-sm text-slate-700 leading-relaxed'>{t.quote}</p>
							</div>
							<div className='mt-5 pt-4 border-t border-slate-100'>
								<p className='text-sm font-bold text-slate-900'>{t.name}</p>
								<p className='text-xs text-slate-500'>{t.role}</p>
							</div>
						</div>
					))}
				</div>
			</section>

			{/* FAQ Section */}
			<section className='max-w-3xl mx-auto px-4 md:px-6 pb-20'>
				<h2 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-center text-[#0f172a] mb-6'>
					Frequently asked questions
				</h2>
				<div className='space-y-3'>
					{FAQS.map((item, idx) => {
						const open = openFaq === idx;
						return (
							<div
								key={item.q}
								className='rounded-2xl border border-slate-200 bg-white overflow-hidden'>
								<button
									type='button'
									onClick={() => setOpenFaq(open ? null : idx)}
									className='w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer'>
									<span className='text-sm font-bold text-slate-900'>{item.q}</span>
									<ChevronDown
										size={17}
										className={`text-slate-400 shrink-0 transition-transform ${
											open ? "rotate-180 text-emerald-700" : ""
										}`}
									/>
								</button>
								{open && (
									<div className='px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3'>
										{item.a}
									</div>
								)}
							</div>
						);
					})}
				</div>
			</section>
		</div>
	);
}
