"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PHONE } from "@/lib/constant";
import {
	ShieldAlert,
	Coins,
	CreditCard,
	Clock,
	CheckCircle,
	MessageSquare,
	Sparkles,
	FileText,
	HeartHandshake,
	Terminal,
	ChevronRight,
	ArrowRight,
} from "lucide-react";

export default function AdsenseApprovalPage() {
	// Format WhatsApp URL
	const message = encodeURIComponent(
		"Hello Deelzo, I want to get AdSense approval for my website. I have read and agree to the terms: $60 charge ($10 extra for fresh domains), 50% upfront payment, and up to 15 days timeline.",
	);
	const whatsappUrl = `https://wa.me/${PHONE}?text=${message}`;

	// Key Terms data
	const terms = [
		{
			icon: Coins,
			title: "Flat Charge",
			value: "$60",
			subText: "per site*",
			description:
				"Complete service until approval. *For fresh domains, we publish custom blog posts for the site ($10 extra, i.e., $70 total).",
		},
		{
			icon: CreditCard,
			title: "Advance Payment",
			value: "50%",
			subText: "upfront ($30)",
			description:
				"Paid to initiate audit, layout customization, and template configuration to meet strict Google policies.",
		},
		{
			icon: Clock,
			title: "Approval Window",
			value: "15 Days",
			subText: "maximum timeline",
			description:
				"Typical approval takes 5-10 days, but we set a maximum of 15 days to allow full Google verification cycles.",
		},
	];

	// Process Steps
	const steps = [
		{
			title: "Step 1: Thorough Site Audit",
			desc: "We analyze your site's template structure, navigation flow, loading speed, and current content footprint to find policy violations.",
		},
		{
			title: "Step 2: Legal & Layout Pages Setup",
			desc: "We configure required pages (Privacy Policy, Contact Us, Terms of Service) and build a clean, ad-friendly UI/UX structure.",
		},
		{
			title: "Step 3: Content Optimization",
			desc: "We optimize your site content to meet AdSense high-quality policy requirements, fixing low-value or thin content areas.",
		},
		{
			title: "Step 4: Submission & Monitoring",
			desc: "We submit the site and closely monitor the approval lifecycle. If Google raises any issues, we solve them immediately at no extra cost.",
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute bottom-0 left-10 w-[360px] h-[220px] rounded-full bg-orange-400/10 blur-3xl' />

				<div className='relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-10 pb-16 md:pt-12 md:pb-20'>
					{/* Breadcrumbs */}
					<nav
						aria-label='Breadcrumb'
						className='flex items-center justify-center gap-2 text-xs text-slate-400 mb-8'>
						<Link
							href='/'
							className='hover:text-white transition-colors'>
							Home
						</Link>
						<ChevronRight size={13} className='text-slate-600' />
						<Link
							href='/services'
							className='hover:text-white transition-colors'>
							Services
						</Link>
						<ChevronRight size={13} className='text-slate-600' />
						<span className='text-orange-400 font-medium'>
							Google AdSense Approval
						</span>
					</nav>

					<div className='text-center max-w-3xl mx-auto'>
						<motion.div
							initial={{ scale: 0.95, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							transition={{ duration: 0.4 }}
							className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 mb-6'>
							<Sparkles size={14} className='text-orange-400' />
							<span className='text-xs font-bold text-orange-300 uppercase tracking-wider'>
								Google AdSense Approval
							</span>
						</motion.div>

						<motion.h1
							initial={{ y: -16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.08, duration: 0.5 }}
							className='text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]'>
							Get Your Site Approved by{" "}
							<span className='text-orange-400'>
								Google AdSense
							</span>
						</motion.h1>

						<motion.p
							initial={{ y: 16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.16, duration: 0.5 }}
							className='mt-5 text-base sm:text-lg text-slate-300 leading-relaxed'>
							Tired of rejection letters for &ldquo;Low Value
							Content&rdquo; or &ldquo;Policy Violations&rdquo;?
							Let our experts rebuild, optimize, and submit your
							website to ensure AdSense approval.
						</motion.p>

						<motion.div
							initial={{ y: 16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.24, duration: 0.5 }}
							className='mt-8 flex flex-wrap items-center justify-center gap-3'>
							<a
								href={whatsappUrl}
								target='_blank'
								rel='noopener noreferrer'>
								<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-7 h-11 text-sm font-semibold shadow-lg shadow-orange-500/20 gap-2 cursor-pointer'>
									<MessageSquare size={16} />
									Start Approval on WhatsApp
								</Button>
							</a>
							<Link href='/services'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 text-sm font-semibold cursor-pointer'>
									All Services
								</Button>
							</Link>
						</motion.div>
					</div>
				</div>
			</section>

			{/* Warm Cream Body */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20 space-y-16'>
				{/* Key Terms Grid */}
				<div className='grid grid-cols-1 md:grid-cols-3 gap-7'>
					{terms.map((term, index) => {
						const Icon = term.icon;
						return (
							<motion.div
								key={index}
								initial={{ opacity: 0, y: 24 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{
									delay: index * 0.08,
									duration: 0.45,
								}}
								className='bg-white border border-slate-200 rounded-2xl p-7 shadow-xs hover:shadow-md hover:border-orange-200 transition-all duration-300 relative overflow-hidden'>
								<div className='absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500' />

								<div className='flex items-center justify-between mb-6'>
									<div className='p-3 rounded-xl bg-orange-50 border border-orange-100 text-orange-600'>
										<Icon size={22} />
									</div>
									<span className='text-xs font-bold text-slate-400 uppercase tracking-widest'>
										{term.title}
									</span>
								</div>

								<div className='flex items-baseline gap-2 mb-3'>
									<span className='text-4xl font-extrabold text-[#0b1220] tracking-tight'>
										{term.value}
									</span>
									<span className='text-slate-500 text-sm font-semibold'>
										{term.subText}
									</span>
								</div>

								<p className='text-slate-600 text-sm leading-relaxed'>
									{term.description}
								</p>
							</motion.div>
						);
					})}
				</div>

				{/* Strict Requirement Notice Box */}
				<motion.div
					initial={{ scale: 0.97, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{ delay: 0.2, duration: 0.45 }}
					className='max-w-3xl mx-auto bg-white border border-rose-200 rounded-2xl p-8 text-center relative overflow-hidden shadow-xs'>
					<div className='absolute top-0 left-0 bottom-0 w-1.5 bg-rose-500' />
					<div className='flex flex-col items-center'>
						<div className='h-12 w-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4'>
							<ShieldAlert size={24} />
						</div>
						<h3 className='text-xl font-bold text-[#0b1220] mb-2.5 tracking-tight'>
							Strict Service Agreement
						</h3>
						<p className='text-slate-600 text-[15px] leading-relaxed max-w-2xl mb-6'>
							Please note that these terms are absolute and
							non-negotiable. We offer dedicated, premium
							resources to guarantee success.{" "}
							<strong className='text-[#0b1220]'>
								Only contact us on WhatsApp if you explicitly
								agree to these 3 terms.
							</strong>
						</p>

						<div className='flex flex-col sm:flex-row items-center justify-center gap-3 text-xs font-bold text-rose-900 uppercase tracking-wider mb-7'>
							<div className='flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-100'>
								<CheckCircle
									size={14}
									className='text-rose-600'
								/>
								<span>$60 Total Cost</span>
							</div>
							<div className='flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-100'>
								<CheckCircle
									size={14}
									className='text-rose-600'
								/>
								<span>50% Upfront Advance</span>
							</div>
							<div className='flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-100'>
								<CheckCircle
									size={14}
									className='text-rose-600'
								/>
								<span>Up to 15 Days</span>
							</div>
						</div>

						<a
							href={whatsappUrl}
							target='_blank'
							rel='noopener noreferrer'
							className='inline-flex'>
							<Button className='bg-[#25D366] hover:bg-[#20ba59] text-white px-8 h-12 rounded-full font-bold shadow-md shadow-emerald-500/20 transition-all duration-300 text-[15px] flex items-center gap-2.5 cursor-pointer'>
								<MessageSquare size={18} />
								<span>I Agree - Chat on WhatsApp</span>
							</Button>
						</a>
					</div>
				</motion.div>

				{/* Approval Methodology */}
				<section className='max-w-5xl mx-auto'>
					<div className='text-center mb-10'>
						<span className='text-orange-600 text-xs font-bold uppercase tracking-widest block mb-2'>
							Methodology
						</span>
						<h2 className='text-3xl font-bold text-[#0b1220] tracking-tight'>
							Two Custom Approval Methods
						</h2>
						<p className='text-slate-600 mt-2 text-sm md:text-base'>
							We optimize and configure your site using two highly
							successful strategies
						</p>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-2 gap-7'>
						<div className='bg-white border border-slate-200 rounded-2xl p-7 shadow-xs flex flex-col sm:flex-row gap-5 hover:border-orange-200 transition-colors'>
							<div className='h-12 w-12 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0'>
								<FileText size={22} />
							</div>
							<div>
								<h4 className='text-lg font-bold text-[#0b1220] mb-2'>
									WordPress Blog Posting
								</h4>
								<p className='text-sm text-slate-600 leading-relaxed'>
									We write and publish policy-compliant,
									high-quality blog posts formatted precisely
									to satisfy Google&apos;s editorial
									standards.
									<span className='block mt-3 text-orange-800 font-semibold bg-orange-50 rounded-lg p-2.5 text-xs border border-orange-200/80'>
										Note: Fresh domains require custom blog
										writing &amp; posting ($10 extra, i.e.,
										$70 total).
									</span>
								</p>
							</div>
						</div>

						<div className='bg-white border border-slate-200 rounded-2xl p-7 shadow-xs flex flex-col sm:flex-row gap-5 hover:border-orange-200 transition-colors'>
							<div className='h-12 w-12 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0'>
								<Terminal size={22} />
							</div>
							<div>
								<h4 className='text-lg font-bold text-[#0b1220] mb-2'>
									Interactive Tool Scripts
								</h4>
								<p className='text-sm text-slate-600 leading-relaxed'>
									We integrate custom tools, utility scripts,
									or calculator apps. Google values
									interactive features extremely highly
									because they guarantee rich user value and
									programmatic engagement.
								</p>
							</div>
						</div>
					</div>
				</section>

				{/* Our Process Section */}
				<section>
					<div className='text-center mb-10'>
						<span className='text-orange-600 text-xs font-bold uppercase tracking-widest block mb-2'>
							Workflow
						</span>
						<h2 className='text-3xl font-bold text-[#0b1220] tracking-tight'>
							How We Secure Your Approval
						</h2>
						<p className='text-slate-600 mt-2'>
							A step-by-step layout of our approval implementation
							lifecycle
						</p>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
						{steps.map((step, idx) => (
							<div
								key={idx}
								className='bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:border-orange-200 transition-colors'>
								<div className='h-8 w-8 rounded-lg bg-orange-50 border border-orange-100 text-orange-600 font-bold flex items-center justify-center text-sm mb-4'>
									{idx + 1}
								</div>
								<h4 className='font-bold text-[#0b1220] text-lg mb-2'>
									{step.title}
								</h4>
								<p className='text-sm text-slate-600 leading-relaxed'>
									{step.desc}
								</p>
							</div>
						))}
					</div>
				</section>

				{/* Guarantee Badge */}
				<div className='max-w-2xl mx-auto border border-slate-200 bg-white rounded-2xl p-7 flex flex-col sm:flex-row items-center gap-6 shadow-xs'>
					<div className='h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0'>
						<HeartHandshake size={28} />
					</div>
					<div className='text-center sm:text-left'>
						<h4 className='font-bold text-[#0b1220] text-[17px] mb-1'>
							Our Compliance Guarantee
						</h4>
						<p className='text-sm text-slate-600 leading-relaxed'>
							If Google AdSense rejects the site due to structural
							or policy issues, we will make adjustments and
							re-submit as many times as necessary under our
							original agreement. We get you across the finish
							line.
						</p>
					</div>
				</div>

				{/* Dark Navy CTA Banner */}
				<section className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-8 md:p-12 shadow-xl'>
					<div className='pointer-events-none absolute -top-20 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
					<div className='relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6'>
						<div className='max-w-xl'>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
								Ready for Approval
							</p>
							<h2 className='text-2xl md:text-4xl font-bold tracking-tight'>
								Get your website AdSense-ready in 15 days.
							</h2>
							<p className='mt-2.5 text-sm md:text-base text-slate-300'>
								Agree to the flat $60 ($70 for fresh domains),
								50% upfront terms and message us to begin your
								site audit today.
							</p>
						</div>
						<div className='flex flex-wrap gap-3 shrink-0'>
							<a
								href={whatsappUrl}
								target='_blank'
								rel='noopener noreferrer'>
								<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									<MessageSquare size={16} />
									I Agree - Chat on WhatsApp
								</Button>
							</a>
							<Link href='/services/buy-sale'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									Buy Verified Account
									<ArrowRight size={15} />
								</Button>
							</Link>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
