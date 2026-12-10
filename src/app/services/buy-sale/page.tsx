"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PHONE } from "@/lib/constant";
import {
	ShieldCheck,
	ArrowRightLeft,
	CheckCircle,
	MessageSquare,
	Sparkles,
	Lock,
	ChevronRight,
	ArrowRight,
	Store,
} from "lucide-react";

export default function BuySalePage() {
	// WhatsApp prefilled strings
	const buyMessage = encodeURIComponent(
		"Hello Deelzo, I am interested in buying a Google AdSense account. Please let me know which country accounts you have available and their pricing details.",
	);
	const sellMessage = encodeURIComponent(
		"Hello Deelzo, I want to sell my Google AdSense account. I agree to your 5% commission term. Here are my account details (Country, PIN-verified status, Balance, Website niche):",
	);

	const buyWhatsappUrl = `https://wa.me/${PHONE}?text=${buyMessage}`;
	const sellWhatsappUrl = `https://wa.me/${PHONE}?text=${sellMessage}`;

	// Safety features list
	const safetyFeatures = [
		{
			title: "100% Direct Escrow",
			desc: "We operate strictly as the escrow coordinator. There is zero third-party involvement: this is a clean 3-person transaction between the Seller, the Buyer, and us (Deelzo) for absolute transparency.",
			icon: Lock,
		},
		{
			title: "Verification Process",
			desc: "We perform a thorough policy audit on every seller account to ensure it has no active violations, warnings, or hidden bans.",
			icon: ShieldCheck,
		},
		{
			title: "Ownership Transition Support",
			desc: "Our escrow experts guide you step-by-step through changing email addresses, phone configurations, and payee settings safely.",
			icon: ArrowRightLeft,
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute bottom-0 right-10 w-[360px] h-[220px] rounded-full bg-orange-400/10 blur-3xl' />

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
							Buy &amp; Sell AdSense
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
								Marketplace Escrow
							</span>
						</motion.div>

						<motion.h1
							initial={{ y: -16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.08, duration: 0.5 }}
							className='text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]'>
							Buy &amp; Sell Verified{" "}
							<span className='text-orange-400'>
								AdSense Accounts
							</span>
						</motion.h1>

						<motion.p
							initial={{ y: 16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.16, duration: 0.5 }}
							className='mt-5 text-base sm:text-lg text-slate-300 leading-relaxed'>
							We support webmasters globally by facilitating
							secure, fast, and verified AdSense account
							transactions. Select your path below to begin the
							secure transaction process.
						</motion.p>

						<motion.div
							initial={{ y: 16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.24, duration: 0.5 }}
							className='mt-8 flex flex-wrap items-center justify-center gap-3'>
							<a
								href={buyWhatsappUrl}
								target='_blank'
								rel='noopener noreferrer'>
								<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-7 h-11 text-sm font-semibold shadow-lg shadow-orange-500/20 gap-2 cursor-pointer'>
									<MessageSquare size={16} />
									Inquire to Buy Account
								</Button>
							</a>
							<a
								href={sellWhatsappUrl}
								target='_blank'
								rel='noopener noreferrer'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 text-sm font-semibold cursor-pointer'>
									Sell Your Account (5% Fee)
								</Button>
							</a>
						</motion.div>
					</div>
				</div>
			</section>

			{/* Warm Cream Body */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20 space-y-16'>
				{/* Dual Grid Layout: Buy vs Sell */}
				<div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
					{/* Buy Side Card */}
					<motion.div
						initial={{ x: -24, opacity: 0 }}
						animate={{ x: 0, opacity: 1 }}
						transition={{ delay: 0.15, duration: 0.5 }}
						className='bg-white border border-slate-200 rounded-2xl p-8 md:p-10 shadow-xs hover:shadow-lg hover:border-orange-200 transition-all duration-300 flex flex-col justify-between relative overflow-hidden'>
						<div className='absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500' />

						<div>
							<div className='inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full mb-5'>
								For Buyers
							</div>
							<h3 className='text-2xl md:text-3xl font-bold text-[#0b1220] mb-3'>
								Acquire Verified Accounts
							</h3>
							<p className='text-slate-600 text-sm md:text-base leading-relaxed mb-8'>
								Looking for instant monetization? We provide
								fully verified, high-standing AdSense accounts
								for multiple countries, ensuring compliance with
								local rules.
							</p>

							<div className='space-y-4 mb-9 bg-[#fdf8f1] rounded-xl p-5 border border-slate-200/80'>
								<div className='flex items-start gap-3'>
									<CheckCircle
										size={18}
										className='text-orange-500 mt-0.5 flex-shrink-0'
									/>
									<div>
										<h4 className='font-semibold text-[#0b1220] text-sm'>
											Global Country Selection
										</h4>
										<p className='text-xs text-slate-600 mt-0.5'>
											Accounts available from USA, UK,
											India, Germany, Canada, and more.
										</p>
									</div>
								</div>
								<div className='flex items-start gap-3'>
									<CheckCircle
										size={18}
										className='text-orange-500 mt-0.5 flex-shrink-0'
									/>
									<div>
										<h4 className='font-semibold text-[#0b1220] text-sm'>
											PIN &amp; Non-PIN Options
										</h4>
										<p className='text-xs text-slate-600 mt-0.5'>
											Select from brand new accounts to
											PIN-verified accounts with payment
											history.
										</p>
									</div>
								</div>
								<div className='flex items-start gap-3'>
									<CheckCircle
										size={18}
										className='text-orange-500 mt-0.5 flex-shrink-0'
									/>
									<div>
										<h4 className='font-semibold text-[#0b1220] text-sm'>
											Complete Escrow Protection
										</h4>
										<p className='text-xs text-slate-600 mt-0.5'>
											Your money is held in escrow until
											you verify full access to your
											account.
										</p>
									</div>
								</div>
							</div>
						</div>

						<a
							href={buyWhatsappUrl}
							target='_blank'
							rel='noopener noreferrer'
							className='w-full'>
							<Button className='w-full bg-[#0b1220] hover:bg-orange-500 text-white rounded-xl h-12 font-semibold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer'>
								<MessageSquare size={18} />
								<span>Inquire to Buy Account</span>
							</Button>
						</a>
					</motion.div>

					{/* Sell Side Card */}
					<motion.div
						initial={{ x: 24, opacity: 0 }}
						animate={{ x: 0, opacity: 1 }}
						transition={{ delay: 0.15, duration: 0.5 }}
						className='bg-white border border-slate-200 rounded-2xl p-8 md:p-10 shadow-xs hover:shadow-lg hover:border-orange-200 transition-all duration-300 flex flex-col justify-between relative overflow-hidden'>
						<div className='absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-600' />

						<div>
							<div className='inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-5'>
								For Sellers
							</div>
							<h3 className='text-2xl md:text-3xl font-bold text-[#0b1220] mb-3'>
								Sell Your Account Safely
							</h3>
							<p className='text-slate-600 text-sm md:text-base leading-relaxed mb-8'>
								Ready to cash out? Sell your AdSense account
								through our trusted network. We find qualified
								buyers and handle payment delivery securely.
							</p>

							<div className='space-y-4 mb-9 bg-[#fdf8f1] rounded-xl p-5 border border-slate-200/80'>
								<div className='flex items-start gap-3'>
									<CheckCircle
										size={18}
										className='text-emerald-600 mt-0.5 flex-shrink-0'
									/>
									<div>
										<h4 className='font-semibold text-[#0b1220] text-sm'>
											Low Commission Fee
										</h4>
										<p className='text-xs text-slate-600 mt-0.5'>
											We only charge a flat{" "}
											<strong className='text-[#0b1220]'>
												5% sales commission
											</strong>{" "}
											on successful account sales.
										</p>
									</div>
								</div>
								<div className='flex items-start gap-3'>
									<CheckCircle
										size={18}
										className='text-emerald-600 mt-0.5 flex-shrink-0'
									/>
									<div>
										<h4 className='font-semibold text-[#0b1220] text-sm'>
											Escrow-Guaranteed Payouts
										</h4>
										<p className='text-xs text-slate-600 mt-0.5'>
											Get paid directly via secure methods
											once ownership has successfully
											migrated.
										</p>
									</div>
								</div>
								<div className='flex items-start gap-3'>
									<CheckCircle
										size={18}
										className='text-emerald-600 mt-0.5 flex-shrink-0'
									/>
									<div>
										<h4 className='font-semibold text-[#0b1220] text-sm'>
											Confidential Process
										</h4>
										<p className='text-xs text-slate-600 mt-0.5'>
											Your email, personal details, and
											site domains are kept strictly
											private.
										</p>
									</div>
								</div>
							</div>
						</div>

						<a
							href={sellWhatsappUrl}
							target='_blank'
							rel='noopener noreferrer'
							className='w-full'>
							<Button className='w-full bg-[#0b1220] hover:bg-emerald-600 text-white rounded-xl h-12 font-semibold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer'>
								<MessageSquare size={18} />
								<span>Sell Your Account (5% Fee)</span>
							</Button>
						</a>
					</motion.div>
				</div>

				{/* Safety & Escrow Procedures */}
				<section className='bg-white border border-slate-200 rounded-2xl p-8 md:p-12 shadow-xs'>
					<div className='text-center max-w-2xl mx-auto mb-10'>
						<span className='text-orange-600 text-xs font-bold uppercase tracking-widest block mb-2'>
							Transaction Security
						</span>
						<h3 className='text-3xl font-bold text-[#0b1220] tracking-tight'>
							Our Bulletproof Safety Protocol
						</h3>
						<p className='text-slate-600 mt-2 text-sm md:text-base'>
							To maintain account health and prevent Google policy
							strikes, we manage all steps through our proven
							escrow pipeline.
						</p>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
						{safetyFeatures.map((feat, idx) => {
							const Icon = feat.icon;
							return (
								<div
									key={idx}
									className='bg-[#fdf8f1] border border-slate-200 rounded-2xl p-6 hover:border-orange-200 transition-colors'>
									<div className='h-10 w-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4'>
										<Icon size={20} />
									</div>
									<h4 className='font-bold text-[#0b1220] text-lg mb-2'>
										{feat.title}
									</h4>
									<p className='text-sm text-slate-600 leading-relaxed'>
										{feat.desc}
									</p>
								</div>
							);
						})}
					</div>
				</section>

				{/* Dark Navy CTA Banner */}
				<section className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-8 md:p-12 shadow-xl'>
					<div className='pointer-events-none absolute -top-20 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
					<div className='relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6'>
						<div className='max-w-xl'>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
								Escrow Desk
							</p>
							<h2 className='text-2xl md:text-4xl font-bold tracking-tight'>
								Looking for full AdSense websites or instant
								deals?
							</h2>
							<p className='mt-2.5 text-sm md:text-base text-slate-300'>
								Browse active listings on our marketplace or talk
								directly to our escrow team on WhatsApp.
							</p>
						</div>
						<div className='flex flex-wrap gap-3 shrink-0'>
							<Link href='/marketplace'>
								<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									<Store size={16} />
									Explore Marketplace
								</Button>
							</Link>
							<a
								href={`https://wa.me/${PHONE}`}
								target='_blank'
								rel='noopener noreferrer'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									Chat on WhatsApp
									<ArrowRight size={15} />
								</Button>
							</a>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
