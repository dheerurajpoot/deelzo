"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PHONE } from "@/lib/constant";
import {
	ShieldCheck,
	Globe,
	Code,
	Sparkles,
	ArrowRight,
	CheckCircle2,
	ChevronDown,
	Lock,
	Rocket,
	Terminal,
	MessageCircle,
	Store,
} from "lucide-react";
import { useState } from "react";

// Service items data
const services = [
	{
		id: "adsense-approval",
		title: "Google AdSense Approval",
		description:
			"Get 100% policy-compliant Google AdSense approval for your website. Safe and fast approval process handled by experts.",
		details: [
			"$60 flat fee ($10 extra for fresh domains)",
			"Approved via Blogs or Tool Scripts",
			"Completed within 15 days",
		],
		link: "/services/adsense-approval",
		icon: ShieldCheck,
		badge: "Popular Service",
	},
	{
		id: "buy-sale",
		title: "Buy & Sell AdSense Accounts",
		description:
			"Access high-quality, verified Google AdSense accounts from all countries, or sell your account safely with minimal fees.",
		details: [
			"Accounts from all countries",
			"Safe transaction escrow",
			"Only 5% seller commission",
		],
		link: "/services/buy-sale",
		icon: Globe,
		badge: "Secure Escrow",
	},
	{
		id: "web-development",
		title: "Custom Web Development",
		description:
			"High-performance websites, custom automation tools, SEO scripts, and complete SaaS platforms tailored to your business needs.",
		details: [
			"Bespoke custom solutions",
			"Charges based on requirements",
			"Modern responsive tech stack",
		],
		link: "/services/web-development",
		icon: Code,
		badge: "Custom Pricing",
	},
];

const faqs = [
	{
		q: "What is your refund policy for services?",
		a: "We strive to deliver top-notch results. For our AdSense Approval service, if we fail to secure approval within the agreed timeline, we will work more on it and resubmit it if we need some more time. Due to the digital nature of the service, we cannot refund the payment. Hence, we have no refund policy.",
	},
	{
		q: "How does the 50% upfront payment work?",
		a: "For selected services like AdSense Approval, you pay 50% of the project cost ($30) to initiate the work. The remaining 50% is paid once the service is successfully completed.",
	},
	{
		q: "Is buying or selling AdSense accounts safe?",
		a: "Yes, we act as a secure escrow provider. We verify all accounts before transfer, coordinate the domain/email transitions safely, and ensure payments are only released when both parties are satisfied.",
	},
	{
		q: "How long does custom web development take?",
		a: "Development timelines depend entirely on your requirements. Simple scripts or single-page apps can take 2-4 days, while complex platforms might take a few weeks. Contact us to get an exact quote.",
	},
];

export default function ServicesPage() {
	const [openFaq, setOpenFaq] = useState<number | null>(null);

	const containerVariants: Variants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: { staggerChildren: 0.12 },
		},
	};

	const itemVariants: Variants = {
		hidden: { y: 24, opacity: 0 },
		visible: {
			y: 0,
			opacity: 1,
			transition: { type: "spring", stiffness: 110, damping: 16 },
		},
	};

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute bottom-0 right-1/4 w-[380px] h-[240px] rounded-full bg-orange-400/10 blur-3xl' />

				<div className='relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24 text-center'>
					<motion.div
						initial={{ scale: 0.95, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						transition={{ duration: 0.4 }}
						className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 mb-6'>
						<Sparkles size={14} className='text-orange-400' />
						<span className='text-xs font-bold text-orange-300 uppercase tracking-wider'>
							Deelzo Agency Services
						</span>
					</motion.div>

					<motion.h1
						initial={{ y: -16, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.08, duration: 0.5 }}
						className='text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.12] max-w-4xl mx-auto'>
						Professional Digital Services to{" "}
						<span className='text-orange-400'>
							Grow Your Business
						</span>
					</motion.h1>

					<motion.p
						initial={{ y: 16, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.16, duration: 0.5 }}
						className='mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto'>
						Empower your digital journey with our expert-led
						services. From securing Google AdSense approvals to
						buying/selling verified accounts and custom programming,
						we deliver quality you can trust.
					</motion.p>

					<motion.div
						initial={{ y: 16, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.24, duration: 0.5 }}
						className='mt-8 flex flex-wrap items-center justify-center gap-3'>
						<a
							href={`https://wa.me/${PHONE}`}
							target='_blank'
							rel='noopener noreferrer'>
							<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-7 h-11 text-sm font-semibold shadow-lg shadow-orange-500/20 gap-2 cursor-pointer'>
								<MessageCircle size={16} />
								Chat With Our Team
							</Button>
						</a>
						<Link href='/marketplace'>
							<Button
								variant='outline'
								className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 text-sm font-semibold gap-2 cursor-pointer'>
								<Store size={15} className='text-orange-400' />
								Explore Marketplace
							</Button>
						</Link>
					</motion.div>
				</div>
			</section>

			{/* Warm Cream Body */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20 space-y-20'>
				{/* Services Grid */}
				<motion.div
					variants={containerVariants}
					initial='hidden'
					animate='visible'
					className='grid grid-cols-1 md:grid-cols-3 gap-7'>
					{services.map((service) => {
						const Icon = service.icon;
						return (
							<motion.div
								key={service.id}
								variants={itemVariants}
								className='group relative flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg hover:border-orange-200 transition-all duration-300 overflow-hidden'>
								<div className='h-1.5 w-full bg-gradient-to-r from-orange-500 to-amber-500' />

								<div className='p-7 flex-1 flex flex-col'>
									<div className='flex justify-between items-start mb-6'>
										<div className='p-3.5 rounded-xl bg-orange-50 border border-orange-100 text-orange-600'>
											<Icon size={24} />
										</div>
										<span className='text-[11px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full'>
											{service.badge}
										</span>
									</div>

									<h2 className='text-2xl font-bold text-[#0b1220] group-hover:text-orange-600 transition-colors mb-3'>
										{service.title}
									</h2>

									<p className='text-slate-600 text-[15px] leading-relaxed mb-6 flex-1'>
										{service.description}
									</p>

									<div className='space-y-3 mb-7 bg-[#fdf8f1] rounded-xl p-4 border border-slate-200/80'>
										{service.details.map((detail, dIdx) => (
											<div
												key={dIdx}
												className='flex items-center gap-2.5 text-sm text-slate-700 font-medium'>
												<CheckCircle2
													size={16}
													className='text-orange-500 flex-shrink-0'
												/>
												<span>{detail}</span>
											</div>
										))}
									</div>

									<Link
										href={service.link}
										className='w-full mt-auto'>
										<Button className='w-full bg-[#0b1220] hover:bg-orange-500 text-white rounded-xl h-12 font-semibold group/btn flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer'>
											<span>Learn More</span>
											<ArrowRight
												size={16}
												className='transition-transform duration-300 group-hover/btn:translate-x-1'
											/>
										</Button>
									</Link>
								</div>
							</motion.div>
						);
					})}
				</motion.div>

				{/* Why Choose Us */}
				<section className='rounded-2xl bg-white border border-slate-200 p-8 md:p-12 shadow-xs'>
					<div className='grid grid-cols-1 lg:grid-cols-2 gap-10 items-center'>
						<div>
							<span className='text-orange-600 text-xs font-bold uppercase tracking-widest block mb-2'>
								Trust &amp; Reliability
							</span>
							<h2 className='text-3xl md:text-4xl font-bold text-[#0b1220] mb-4 tracking-tight leading-tight'>
								Why Global Brands and Webmasters Partner with
								Deelzo
							</h2>
							<p className='text-slate-600 leading-relaxed mb-8'>
								We bridge the gap between complex digital
								operations and seamless solutions. Whether you
								want to start generating ad revenue or need
								premium tools developed, we stand behind our
								execution metrics.
							</p>
							<div className='grid grid-cols-2 gap-6 pt-4 border-t border-slate-100'>
								<div>
									<div className='text-3xl md:text-4xl font-extrabold text-orange-500'>
										100%
									</div>
									<div className='text-sm text-slate-600 font-medium mt-1'>
										Satisfaction Rate
									</div>
								</div>
								<div>
									<div className='text-3xl md:text-4xl font-extrabold text-orange-500'>
										15 Days
									</div>
									<div className='text-sm text-slate-600 font-medium mt-1'>
										Maximum Delivery Time
									</div>
								</div>
							</div>
						</div>

						<div className='space-y-4'>
							<div className='flex gap-4 p-5 rounded-2xl bg-[#fdf8f1] border border-slate-200'>
								<div className='h-10 w-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0'>
									<Lock size={20} />
								</div>
								<div>
									<h4 className='font-semibold text-[#0b1220] text-lg'>
										Guaranteed Safe Escrow
									</h4>
									<p className='text-sm text-slate-600 mt-1'>
										All financial assets, account transfers,
										and codes undergo rigorous checks to
										prevent fraudulent risk.
									</p>
								</div>
							</div>

							<div className='flex gap-4 p-5 rounded-2xl bg-[#fdf8f1] border border-slate-200'>
								<div className='h-10 w-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0'>
									<Terminal size={20} />
								</div>
								<div>
									<h4 className='font-semibold text-[#0b1220] text-lg'>
										Bespoke Technical Mastery
									</h4>
									<p className='text-sm text-slate-600 mt-1'>
										Our engineers build scalable apps
										utilizing the latest industry frameworks
										(React, Next.js, Node.js).
									</p>
								</div>
							</div>

							<div className='flex gap-4 p-5 rounded-2xl bg-[#fdf8f1] border border-slate-200'>
								<div className='h-10 w-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0'>
									<Rocket size={20} />
								</div>
								<div>
									<h4 className='font-semibold text-[#0b1220] text-lg'>
										Express Execution Focus
									</h4>
									<p className='text-sm text-slate-600 mt-1'>
										We respect project timelines and deliver
										milestones efficiently without
										compromising on craftsmanship.
									</p>
								</div>
							</div>
						</div>
					</div>
				</section>

				{/* Frequently Asked Questions */}
				<section className='max-w-4xl mx-auto'>
					<div className='text-center mb-10'>
						<span className='text-orange-600 text-xs font-bold uppercase tracking-widest block mb-2'>
							FAQ
						</span>
						<h2 className='text-3xl font-bold text-[#0b1220] tracking-tight'>
							Frequently Asked Questions
						</h2>
						<p className='text-slate-600 mt-2'>
							Have a question about our services? Find your answer
							below.
						</p>
					</div>

					<div className='space-y-3'>
						{faqs.map((faq, idx) => {
							const isOpen = openFaq === idx;
							return (
								<div
									key={idx}
									className='bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 shadow-xs'>
									<button
										type='button'
										onClick={() =>
											setOpenFaq(isOpen ? null : idx)
										}
										className='w-full px-6 py-5 flex justify-between items-center text-left hover:bg-slate-50/70 transition-colors cursor-pointer'>
										<span className='font-semibold text-[#0b1220] text-[15px] md:text-base pr-4'>
											{faq.q}
										</span>
										<ChevronDown
											size={18}
											className={`text-slate-400 transition-transform duration-300 flex-shrink-0 ${
												isOpen
													? "rotate-180 text-orange-500"
													: ""
											}`}
										/>
									</button>

									<div
										className={`transition-all duration-300 ease-in-out overflow-hidden ${
											isOpen
												? "max-h-60 border-t border-slate-100"
												: "max-h-0"
										}`}>
										<div className='p-6 text-sm md:text-[15px] leading-relaxed text-slate-600'>
											{faq.a}
										</div>
									</div>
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
								Start Your Project
							</p>
							<h2 className='text-2xl md:text-4xl font-bold tracking-tight'>
								Need a tailored solution or quick AdSense setup?
							</h2>
							<p className='mt-2.5 text-sm md:text-base text-slate-300'>
								Reach out on WhatsApp for direct consultation, or
								browse verified digital assets in our marketplace.
							</p>
						</div>
						<div className='flex flex-wrap gap-3 shrink-0'>
							<a
								href={`https://wa.me/${PHONE}`}
								target='_blank'
								rel='noopener noreferrer'>
								<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									<MessageCircle size={16} />
									Chat on WhatsApp
								</Button>
							</a>
							<Link href='/contact'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									Contact Us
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
