import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	UserPlus,
	Shield,
	FileText,
	DollarSign,
	MessageSquare,
	CheckCircle,
	Search,
	Eye,
	Handshake,
	CreditCard,
	TrendingUp,
	ArrowRight,
	Info,
	Percent,
	Lock,
	CheckCircle2,
	ChevronDown,
	ShieldCheck,
	HelpCircle,
	Sparkles,
} from "lucide-react";

import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Getting Started Guide",
	description:
		"Learn how to buy and sell digital assets on Deelzo. Follow our simple steps to get started today!",
};

export default function Guide() {
	const sellerSteps = [
		{
			icon: UserPlus,
			title: "Create Your Account",
			description:
				"Sign up with your email and phone number to get started on Deelzo. It only takes a few minutes!",
		},
		{
			icon: Shield,
			title: "Verify Your Identity",
			description:
				"Complete our verification process to build trust with buyers and get verified seller status.",
		},
		{
			icon: FileText,
			title: "List Your Asset",
			description:
				"Add your digital asset with detailed metrics, images, and comprehensive information to attract buyers.",
		},
		{
			icon: DollarSign,
			title: "Set Your Price",
			description:
				"Determine the asking price based on market value, performance metrics, and your asset's potential.",
		},
		{
			icon: MessageSquare,
			title: "Receive Offers",
			description:
				"Buyers will review your listing and make purchase offers. You can negotiate and accept the best offer.",
		},
		{
			icon: CheckCircle,
			title: "Complete Transaction",
			description:
				"Finalize the sale securely and receive payment minus our 5% platform fee. Transfer ownership smoothly.",
		},
	];

	const buyerSteps = [
		{
			icon: Search,
			title: "Browse Listings",
			description:
				"Explore our marketplace to find digital assets that match your investment goals and budget. Use filters to narrow down your search.",
		},
		{
			icon: Eye,
			title: "Review Details",
			description:
				"Examine comprehensive metrics, performance data, traffic statistics, and seller information before making a decision.",
		},
		{
			icon: Handshake,
			title: "Make an Offer",
			description:
				"Contact the seller via WhatsApp or make a direct purchase. Our secure payment system protects both parties throughout the process.",
		},
		{
			icon: CreditCard,
			title: "Complete Purchase",
			description:
				"Finalize the transaction securely and receive immediate access to your newly acquired digital asset. Start growing it right away!",
		},
	];

	const escrowChecklist = [
		{
			role: "For Buyers",
			title: "Verify Metrics & Ownership Before Funding",
			items: [
				"Confirm live traffic, revenue screenshots, and seller verification status.",
				"Agree on exact deliverables (domain, source code, ad accounts, social handles) in writing.",
				"Submit payment through Deelzo's protected checkout—never send off-platform wire transfers.",
				"Audit credentials, analytics access, and asset control before confirming final handover.",
			],
		},
		{
			role: "For Sellers",
			title: "Prepare Clean Assets for Fast Release",
			items: [
				"Complete identity verification early to earn the verified seller badge.",
				"Organize domain EPP codes, repository access, and hosting/API keys ahead of transfer.",
				"Wait for confirmed payment protection before releasing primary admin ownership.",
				"Document every transferred credential so payout (minus the 5% fee) clears smoothly.",
			],
		},
	];

	const faqs = [
		{
			question: "How much does it cost to list a digital asset on Deelzo?",
			answer:
				"Listing on Deelzo is completely free. There are no upfront listing fees, no monthly subscription charges, and no hidden costs. We only charge a 5% success fee when your transaction is successfully completed.",
		},
		{
			question: "How does the 5% platform fee work?",
			answer:
				"The 5% success fee is deducted from the seller's proceeds upon a completed sale. For example, on a $1,000 sale, the platform fee is $50 and you receive $950.",
		},
		{
			question: "Why should sellers complete identity verification?",
			answer:
				"Identity verification builds immediate trust with serious buyers, unlocks verified seller status on your profile and listings, and helps speed up negotiations and handover.",
		},
		{
			question: "How do buyers and sellers communicate during a deal?",
			answer:
				"Buyers can review full listing metrics and seller profiles, contact the seller via WhatsApp to ask due-diligence questions or negotiate, or proceed with a direct purchase through Deelzo.",
		},
		{
			question: "What happens during asset handover?",
			answer:
				"Once an offer is accepted and payment is secured, the seller transfers ownership of the digital asset (such as domains, accounts, codebases, or channels) to the buyer. After the buyer confirms access, the transaction is finalized.",
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900'>
			{/* Dark Navy Hero Section */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-28 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-orange-500/10 blur-3xl' />

				<div className='relative max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20'>
					<div className='max-w-3xl'>
						<div className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-400/30 text-orange-300 text-xs font-semibold uppercase tracking-widest mb-5'>
							<TrendingUp size={14} className='text-orange-400' />
							<span>Deelzo Playbook</span>
						</div>

						<h1 className='text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-5'>
							Getting Started Guide
						</h1>

						<p className='text-slate-300 text-base md:text-xl leading-relaxed max-w-2xl mb-8'>
							Learn how to buy and sell digital assets on Deelzo.
							Follow our simple steps to get started today!
						</p>

						{/* Quick Jump & Primary CTAs */}
						<div className='flex flex-wrap items-center gap-3'>
							<a
								href='#guide-steps'
								className='inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm shadow-lg shadow-orange-500/20 transition-colors'>
								<span>Explore Step-by-Step</span>
								<ArrowRight size={16} />
							</a>
							<a
								href='#escrow-checklist'
								className='inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition-colors'>
								<ShieldCheck size={16} className='text-orange-400' />
								<span>Escrow Checklist</span>
							</a>
							<a
								href='#platform-fee'
								className='inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition-colors'>
								<Percent size={16} className='text-orange-400' />
								<span>5% Fee Transparency</span>
							</a>
							<a
								href='#faq'
								className='inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition-colors'>
								<HelpCircle size={16} className='text-orange-400' />
								<span>FAQs</span>
							</a>
						</div>
					</div>
				</div>
			</section>

			{/* Warm Cream Body */}
			<div className='max-w-6xl mx-auto px-4 md:px-8 py-12 md:py-16 space-y-16'>
				{/* Interactive Seller vs Buyer Guide Tabs */}
				<section id='guide-steps' className='scroll-mt-24'>
					<input
						type='radio'
						name='guide-role'
						id='tab-seller'
						defaultChecked
						className='peer/seller sr-only'
					/>
					<input
						type='radio'
						name='guide-role'
						id='tab-buyer'
						className='peer/buyer sr-only'
					/>

					<div className='flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
								How Deelzo Works
							</p>
							<h2 className='text-3xl md:text-4xl font-bold text-[#0b1220] tracking-tight'>
								Choose Your Path
							</h2>
							<p className='text-slate-600 mt-2 max-w-xl'>
								Switch between the Seller Guide and Buyer Guide to
								see every step from account setup to final handover.
							</p>
						</div>

						{/* Tab Switcher */}
						<div className='inline-flex p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm self-start md:self-auto'>
							<label
								htmlFor='tab-seller'
								className='cursor-pointer select-none inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all text-slate-600 hover:text-[#0b1220] peer-checked/seller:bg-[#0b1220] peer-checked/seller:text-white peer-checked/seller:shadow-sm'>
								<UserPlus size={16} className='text-orange-500' />
								<span>Seller Guide</span>
								<span className='px-2 py-0.5 rounded-full text-xs bg-orange-500/15 text-orange-600'>
									6
								</span>
							</label>
							<label
								htmlFor='tab-buyer'
								className='cursor-pointer select-none inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all text-slate-600 hover:text-[#0b1220] peer-checked/buyer:bg-[#0b1220] peer-checked/buyer:text-white peer-checked/buyer:shadow-sm'>
								<Search size={16} className='text-orange-500' />
								<span>Buyer Guide</span>
								<span className='px-2 py-0.5 rounded-full text-xs bg-orange-500/15 text-orange-600'>
									4
								</span>
							</label>
						</div>
					</div>

					{/* For Sellers Panel */}
					<div className='hidden peer-checked/seller:block'>
						<div className='mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm'>
							<div>
								<div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-semibold mb-2'>
									<UserPlus size={14} />
									<span>For Sellers</span>
								</div>
								<h3 className='text-2xl font-bold text-[#0b1220]'>
									Sell Your Digital Assets
								</h3>
								<p className='text-slate-600 text-sm mt-1'>
									Follow these simple steps to list and sell your
									digital assets on Deelzo
								</p>
							</div>
							<Link
								href='/signup'
								className='inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors shrink-0'>
								<span>Start Selling</span>
								<ArrowRight size={16} />
							</Link>
						</div>

						<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
							{sellerSteps.map((step, index) => {
								const Icon = step.icon;
								return (
									<Card
										key={index}
										className='bg-white border border-slate-200/90 rounded-2xl shadow-sm hover:shadow-lg hover:border-orange-200 transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden'>
										<div className='absolute top-5 right-5 px-2.5 py-1 rounded-full bg-[#fdf8f1] border border-orange-200/80 text-orange-700 font-bold text-xs'>
											Step 0{index + 1}
										</div>
										<CardHeader className='pb-3'>
											<div className='w-12 h-12 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center mb-4 shadow-sm group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300'>
												<Icon size={24} />
											</div>
											<CardTitle className='text-[#0b1220] text-xl font-bold'>
												{step.title}
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className='text-slate-600 leading-relaxed text-sm'>
												{step.description}
											</p>
										</CardContent>
									</Card>
								);
							})}
						</div>
					</div>

					{/* For Buyers Panel */}
					<div className='hidden peer-checked/buyer:block'>
						<div className='mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm'>
							<div>
								<div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-semibold mb-2'>
									<Search size={14} />
									<span>For Buyers</span>
								</div>
								<h3 className='text-2xl font-bold text-[#0b1220]'>
									Buy Digital Assets
								</h3>
								<p className='text-slate-600 text-sm mt-1'>
									Discover and purchase high-quality digital assets in
									just a few simple steps
								</p>
							</div>
							<Link
								href='/marketplace'
								className='inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1220] hover:bg-slate-800 text-white text-sm font-semibold transition-colors shrink-0'>
								<span>Browse Marketplace</span>
								<ArrowRight size={16} className='text-orange-400' />
							</Link>
						</div>

						<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
							{buyerSteps.map((step, index) => {
								const Icon = step.icon;
								return (
									<Card
										key={index}
										className='bg-white border border-slate-200/90 rounded-2xl shadow-sm hover:shadow-lg hover:border-orange-200 transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden'>
										<CardHeader className='pb-4'>
											<div className='flex items-start gap-4'>
												<div className='w-12 h-12 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0 shadow-sm group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300'>
													<Icon size={24} />
												</div>
												<div className='flex-1'>
													<div className='flex items-center justify-between gap-2 mb-2'>
														<CardTitle className='text-[#0b1220] text-xl font-bold'>
															{step.title}
														</CardTitle>
														<span className='px-2.5 py-0.5 rounded-full bg-[#fdf8f1] border border-orange-200/80 text-orange-700 font-bold text-xs shrink-0'>
															Step 0{index + 1}
														</span>
													</div>
													<p className='text-slate-600 leading-relaxed text-sm'>
														{step.description}
													</p>
												</div>
											</div>
										</CardHeader>
									</Card>
								);
							})}
						</div>
					</div>
				</section>

				{/* Escrow & Safe Handover Checklist */}
				<section id='escrow-checklist' className='scroll-mt-24'>
					<div className='mb-8'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							Transaction Protection
						</p>
						<h2 className='text-3xl md:text-4xl font-bold text-[#0b1220] tracking-tight'>
							Escrow &amp; Safe Handover Checklist
						</h2>
						<p className='text-slate-600 mt-2 max-w-2xl'>
							Keep every transfer predictable and protected. Follow this
							checklist before, during, and after closing a deal on Deelzo.
						</p>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
						{escrowChecklist.map((group) => (
							<Card
								key={group.role}
								className='bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden'>
								<CardHeader className='border-b border-slate-100 bg-[#fdf8f1]/60 pb-4'>
									<div className='flex items-center justify-between gap-3'>
										<span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0b1220] text-orange-400 text-xs font-semibold'>
											<Lock size={12} />
											<span>{group.role}</span>
										</span>
										<ShieldCheck size={20} className='text-orange-500' />
									</div>
									<CardTitle className='text-xl font-bold text-[#0b1220] pt-2'>
										{group.title}
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-5'>
									<ul className='space-y-3.5'>
										{group.items.map((item, idx) => (
											<li
												key={idx}
												className='flex items-start gap-3 text-sm text-slate-700 leading-relaxed'>
												<CheckCircle2
													size={18}
													className='text-orange-500 shrink-0 mt-0.5'
												/>
												<span>{item}</span>
											</li>
										))}
									</ul>
								</CardContent>
							</Card>
						))}
					</div>
				</section>

				{/* 5% Fee Transparency Card */}
				<section id='platform-fee' className='scroll-mt-24'>
					<Card className='p-0 bg-white border border-slate-200/90 rounded-3xl shadow-md overflow-hidden'>
						<div className='bg-[#0b1220] text-white p-6 md:p-8 relative overflow-hidden'>
							<div className='pointer-events-none absolute -top-16 right-0 w-64 h-64 rounded-full bg-orange-500/20 blur-3xl' />
							<div className='relative flex flex-col sm:flex-row sm:items-center gap-4'>
								<div className='w-14 h-14 rounded-2xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center shrink-0'>
									<Percent size={28} className='text-orange-400' />
								</div>
								<div>
									<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-1'>
										Fee Transparency
									</p>
									<CardTitle className='text-white text-2xl md:text-3xl font-bold'>
										Platform Fee
									</CardTitle>
									<p className='text-slate-300 text-sm md:text-base mt-1'>
										Transparent pricing with no hidden costs
									</p>
								</div>
							</div>
						</div>

						<CardContent className='p-6 md:p-8'>
							<p className='text-slate-700 leading-relaxed text-base md:text-lg mb-6'>
								Deelzo charges a{" "}
								<strong className='text-[#0b1220]'>
									5% success fee
								</strong>{" "}
								on all completed transactions. This fee is deducted from
								the seller&apos;s proceeds and helps us maintain a
								secure, verified marketplace with comprehensive support.
							</p>

							<div className='grid grid-cols-1 md:grid-cols-2 gap-5 mb-6'>
								<div className='bg-[#fdf8f1] rounded-2xl p-6 border border-orange-200/70'>
									<div className='flex items-center gap-3 mb-3'>
										<div className='w-10 h-10 rounded-xl bg-[#0b1220] flex items-center justify-center'>
											<Info size={18} className='text-orange-400' />
										</div>
										<h4 className='font-bold text-[#0b1220] text-lg'>
											Fee Structure
										</h4>
									</div>
									<p className='text-slate-600 text-sm mb-2'>
										Only charged on successful sales
									</p>
									<p className='text-4xl font-bold text-orange-600'>
										5%
									</p>
								</div>

								<div className='bg-[#fdf8f1] rounded-2xl p-6 border border-slate-200'>
									<div className='flex items-center gap-3 mb-3'>
										<div className='w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center'>
											<DollarSign size={18} className='text-white' />
										</div>
										<h4 className='font-bold text-[#0b1220] text-lg'>
											Example Calculation
										</h4>
									</div>
									<div className='space-y-2.5'>
										<div className='flex justify-between text-sm'>
											<span className='text-slate-600'>
												Sale Price:
											</span>
											<span className='font-semibold text-[#0b1220]'>
												$1,000
											</span>
										</div>
										<div className='flex justify-between text-sm'>
											<span className='text-slate-600'>
												Platform Fee (5%):
											</span>
											<span className='font-semibold text-rose-600'>
												-$50
											</span>
										</div>
										<div className='pt-2.5 border-t border-slate-200 flex justify-between items-center'>
											<span className='font-bold text-[#0b1220]'>
												You Receive:
											</span>
											<span className='font-bold text-emerald-700 text-lg'>
												$950
											</span>
										</div>
									</div>
								</div>
							</div>

							<div className='bg-orange-50 rounded-2xl p-4 border border-orange-200/80'>
								<p className='text-slate-800 text-sm font-medium flex items-start gap-2.5'>
									<Info
										size={18}
										className='text-orange-600 mt-0.5 shrink-0'
									/>
									<span>
										The platform fee is only charged when a transaction
										is successfully completed. No listing fees, no
										monthly fees, no hidden costs.
									</span>
								</p>
							</div>
						</CardContent>
					</Card>
				</section>

				{/* FAQ Accordion */}
				<section id='faq' className='scroll-mt-24'>
					<div className='mb-8'>
						<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2'>
							Common Questions
						</p>
						<h2 className='text-3xl md:text-4xl font-bold text-[#0b1220] tracking-tight'>
							Frequently Asked Questions
						</h2>
					</div>

					<div className='space-y-3'>
						{faqs.map((faq, index) => (
							<details
								key={index}
								className='group bg-white border border-slate-200/90 rounded-2xl shadow-sm open:border-orange-300 transition-colors'>
								<summary className='flex cursor-pointer list-none items-center justify-between gap-4 p-5 md:p-6 font-semibold text-[#0b1220] text-base md:text-lg'>
									<span>{faq.question}</span>
									<ChevronDown
										size={20}
										className='text-orange-500 shrink-0 transition-transform duration-200 group-open:rotate-180'
									/>
								</summary>
								<div className='px-5 md:px-6 pb-5 md:pb-6 pt-0 text-slate-600 text-sm md:text-base leading-relaxed border-t border-slate-100 mt-1 pt-4'>
									{faq.answer}
								</div>
							</details>
						))}
					</div>
				</section>

				{/* Dark Navy CTA Banner */}
				<section>
					<Card className='relative bg-[#0b1220] text-white border border-white/10 rounded-3xl shadow-xl overflow-hidden'>
						<div className='pointer-events-none absolute -top-20 right-0 w-72 h-72 bg-orange-500/25 rounded-full blur-3xl' />
						<div className='pointer-events-none absolute -bottom-20 left-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl' />
						<CardContent className='p-8 md:p-12 relative z-10 text-center'>
							<div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/15 border border-orange-400/30 text-orange-300 text-xs font-semibold uppercase tracking-widest mb-4'>
								<Sparkles size={13} className='text-orange-400' />
								<span>Start Today</span>
							</div>
							<h3 className='text-2xl md:text-4xl font-bold text-white mb-4'>
								Ready to Get Started?
							</h3>
							<p className='text-slate-300 text-base md:text-lg mb-8 max-w-2xl mx-auto'>
								Join thousands of users buying and selling digital
								assets on Deelzo today
							</p>
							<div className='flex flex-col sm:flex-row gap-4 justify-center'>
								<Link href='/signup'>
									<Button
										size='lg'
										className='bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20 gap-2 w-full sm:w-auto cursor-pointer'>
										<UserPlus size={20} />
										Create Account
									</Button>
								</Link>
								<Link href='/marketplace'>
									<Button
										size='lg'
										variant='outline'
										className='border border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white gap-2 w-full sm:w-auto cursor-pointer'>
										<Search size={20} className='text-orange-400' />
										Browse Marketplace
									</Button>
								</Link>
							</div>
						</CardContent>
					</Card>
				</section>
			</div>
		</div>
	);
}
