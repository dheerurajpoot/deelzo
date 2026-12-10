"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PHONE } from "@/lib/constant";
import {
	Sparkles,
	Cpu,
	Terminal,
	Layers,
	Database,
	CheckCircle,
	ArrowRight,
	DollarSign,
	Send,
	ChevronRight,
	MessageCircle,
	ShoppingBag,
} from "lucide-react";

export default function WebDevelopmentPage() {
	// Form state
	const [projectType, setProjectType] = useState(
		"Web Application (React/Next.js)",
	);
	const [budgetRange, setBudgetRange] = useState("Under $100");
	const [description, setDescription] = useState("");

	// WhatsApp prefilled formatting
	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const message =
			`Hello Deelzo, I want to request a custom Web Development service.\n\n` +
			`🖥️ *Project Type:* ${projectType}\n` +
			`💰 *Estimated Budget:* ${budgetRange}\n` +
			`📝 *Description:* ${description || "Not provided"}\n\n` +
			`Please let me know your thoughts and availability.`;

		const encodedMessage = encodeURIComponent(message);
		window.open(`https://wa.me/${PHONE}?text=${encodedMessage}`, "_blank");
	};

	const capabilities = [
		{
			title: "Next-Gen Web Apps",
			icon: Layers,
			desc: "Stunning, responsive Next.js & React frontends optimized for core web vitals and fast loading speed.",
		},
		{
			title: "Custom Automation & Scripts",
			icon: Terminal,
			desc: "Automate manual tasks, web scraping, custom bots, and automated SEO tools built in Node.js or Python.",
		},
		{
			title: "Database & Backend Design",
			icon: Database,
			desc: "Secure API development, relational databases (MongoDB, PostgreSQL), and cloud infrastructure setup.",
		},
		{
			title: "SaaS & E-commerce Solutions",
			icon: Cpu,
			desc: "Build subscription-based platforms or secure checkout architectures (Stripe, PayPal, Razorpay integrations).",
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute bottom-0 left-1/4 w-[360px] h-[220px] rounded-full bg-orange-400/10 blur-3xl' />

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
							Custom Web Development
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
								Bespoke Development
							</span>
						</motion.div>

						<motion.h1
							initial={{ y: -16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.08, duration: 0.5 }}
							className='text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]'>
							Custom Web Development &amp;{" "}
							<span className='text-orange-400'>
								Automation Solutions
							</span>
						</motion.h1>

						<motion.p
							initial={{ y: 16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.16, duration: 0.5 }}
							className='mt-5 text-base sm:text-lg text-slate-300 leading-relaxed'>
							Need a specialized SaaS dashboard, a custom scraper,
							or a custom tool to boost your web business? We
							design clean, high-performance applications based
							directly on your business demands.
						</motion.p>

						<motion.div
							initial={{ y: 16, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: 0.24, duration: 0.5 }}
							className='mt-8 flex flex-wrap items-center justify-center gap-3'>
							<a href='#project-planner'>
								<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-full px-7 h-11 text-sm font-semibold shadow-lg shadow-orange-500/20 gap-2 cursor-pointer'>
									Request Custom Quote
									<ArrowRight size={15} />
								</Button>
							</a>
							<Link href='/shop'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 text-sm font-semibold gap-2 cursor-pointer'>
									<ShoppingBag
										size={15}
										className='text-orange-400'
									/>
									Browse Ready Scripts
								</Button>
							</Link>
						</motion.div>
					</div>
				</div>
			</section>

			{/* Warm Cream Body */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20 space-y-16'>
				{/* Capabilities Matrix */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
					{capabilities.map((cap, idx) => {
						const Icon = cap.icon;
						return (
							<motion.div
								key={idx}
								initial={{ opacity: 0, y: 24 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: idx * 0.08, duration: 0.45 }}
								className='bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:border-orange-200 hover:shadow-md transition-all duration-300'>
								<div className='h-10 w-10 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center mb-4'>
									<Icon size={20} />
								</div>
								<h4 className='font-bold text-[#0b1220] text-lg mb-2'>
									{cap.title}
								</h4>
								<p className='text-xs md:text-sm text-slate-600 leading-relaxed'>
									{cap.desc}
								</p>
							</motion.div>
						);
					})}
				</div>

				{/* Requirement-Based Quote Planner */}
				<div
					id='project-planner'
					className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto'>
					{/* Pricing Guidelines */}
					<motion.div
						initial={{ x: -24, opacity: 0 }}
						animate={{ x: 0, opacity: 1 }}
						transition={{ delay: 0.2, duration: 0.5 }}
						className='lg:col-span-5 space-y-6'>
						<div className='bg-[#0b1220] text-white rounded-2xl p-8 relative overflow-hidden shadow-lg border border-slate-800'>
							<div className='pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-orange-500/20 blur-2xl' />
							<h3 className='text-xl md:text-2xl font-bold mb-4 flex items-center gap-2 relative z-10'>
								<DollarSign className='text-orange-400' />
								Flexible Pricing Model
							</h3>
							<p className='text-slate-300 text-sm leading-relaxed mb-6 relative z-10'>
								Every custom project has a unique architecture.
								Rather than charging rigid standard fees, we
								break down costs based on your specific
								requirements:
							</p>

							<div className='space-y-4 relative z-10'>
								<div className='flex gap-3'>
									<CheckCircle
										size={16}
										className='text-orange-400 mt-1 flex-shrink-0'
									/>
									<p className='text-xs md:text-sm text-slate-200'>
										<strong>Requirement Mapping:</strong>{" "}
										Pay only for the specific features and
										integrations your business needs.
									</p>
								</div>
								<div className='flex gap-3'>
									<CheckCircle
										size={16}
										className='text-orange-400 mt-1 flex-shrink-0'
									/>
									<p className='text-xs md:text-sm text-slate-200'>
										<strong>Milestone Delivery:</strong>{" "}
										Payments split across project completion
										milestones for complete safety.
									</p>
								</div>
								<div className='flex gap-3'>
									<CheckCircle
										size={16}
										className='text-orange-400 mt-1 flex-shrink-0'
									/>
									<p className='text-xs md:text-sm text-slate-200'>
										<strong>Free Support Window:</strong> 30
										days of complimentary bug monitoring and
										tweaks included with all web projects.
									</p>
								</div>
							</div>
						</div>

						{/* Quick Contact Alert */}
						<div className='border border-slate-200 bg-white rounded-2xl p-6 shadow-xs'>
							<h4 className='font-bold text-[#0b1220] text-[15px] mb-1'>
								Have wireframes or mockups?
							</h4>
							<p className='text-xs text-slate-600 leading-relaxed mb-3'>
								If you already have detailed requirement
								briefs, PDFs, or design sketches, send them
								directly to us on WhatsApp!
							</p>
							<a
								href={`https://wa.me/${PHONE}`}
								target='_blank'
								rel='noopener noreferrer'
								className='text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 hover:underline'>
								<span>Contact Support Directly</span>
								<ArrowRight size={12} />
							</a>
						</div>
					</motion.div>

					{/* Project Planner Form */}
					<motion.div
						initial={{ x: 24, opacity: 0 }}
						animate={{ x: 0, opacity: 1 }}
						transition={{ delay: 0.2, duration: 0.5 }}
						className='lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-7 md:p-9 shadow-xs'>
						<h3 className='text-2xl font-bold text-[#0b1220] mb-6'>
							Interactive Project Planner
						</h3>
						<form onSubmit={handleSubmit} className='space-y-5'>
							<div>
								<label className='block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2'>
									Project Type
								</label>
								<select
									value={projectType}
									onChange={(e) =>
										setProjectType(e.target.value)
									}
									className='w-full bg-[#fdf8f1] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 font-semibold text-[#0b1220]'>
									<option>
										Blog Website (WordPress/Custom)
									</option>
									<option>
										Web Application (React/Next.js)
									</option>
									<option>
										Custom Automation/Scraper Script
									</option>
									<option>Landing Page & Lead Funnel</option>
									<option>Full-Stack SaaS Platform</option>
									<option>E-commerce Store</option>
									<option>Chrome Browser Extension</option>
									<option>Bug Fix & UI Modernization</option>
								</select>
							</div>

							<div>
								<label className='block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2'>
									Estimated Budget Range
								</label>
								<select
									value={budgetRange}
									onChange={(e) =>
										setBudgetRange(e.target.value)
									}
									className='w-full bg-[#fdf8f1] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 font-semibold text-[#0b1220]'>
									<option>Under $100</option>
									<option>$100 - $200</option>
									<option>$200 - $500</option>
									<option>$500 - $1,500</option>
									<option>$1,500 - $5,000</option>
									<option>$5,000+</option>
								</select>
							</div>

							<div>
								<label className='block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2'>
									Project Requirements &amp; Details
								</label>
								<textarea
									rows={4}
									value={description}
									onChange={(e) =>
										setDescription(e.target.value)
									}
									placeholder='Tell us about your project goals, features you need, or custom tools required...'
									className='w-full bg-[#fdf8f1] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-[#0b1220]'
									required
								/>
							</div>

							<Button
								type='submit'
								className='w-full bg-[#0b1220] hover:bg-orange-500 text-white rounded-xl h-12 font-semibold flex items-center justify-center gap-2 shadow-sm transition-all duration-300 cursor-pointer'>
								<Send size={16} />
								<span>Submit Quote Request via WhatsApp</span>
							</Button>
						</form>
					</motion.div>
				</div>

				{/* Dark Navy CTA Banner */}
				<section className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-8 md:p-12 shadow-xl'>
					<div className='pointer-events-none absolute -top-20 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
					<div className='relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6'>
						<div className='max-w-xl'>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
								Engineering Team
							</p>
							<h2 className='text-2xl md:text-4xl font-bold tracking-tight'>
								Ready to ship your custom web app or automation?
							</h2>
							<p className='mt-2.5 text-sm md:text-base text-slate-300'>
								Share your requirements on WhatsApp for a fast
								technical estimate, or explore our ready-to-use
								digital scripts.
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
							<Link href='/shop'>
								<Button
									variant='outline'
									className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-full px-6 h-11 font-semibold gap-2 cursor-pointer'>
									Visit Digital Shop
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
