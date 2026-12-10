"use client";

import Image from "next/image";
import Link from "next/link";
import { EMAIL } from "@/lib/constant";
import { ShoppingBag, Shield, HelpCircle, Users, Globe } from "lucide-react";

export default function Footer() {
	const quickLinks = [
		{ name: "Marketplace", href: "/marketplace" },
		{ name: "Digital Shop", href: "/shop" },
		{ name: "Services", href: "/services" },
		{ name: "How It Works", href: "/guide" },
		{ name: "About Us", href: "/about" },
	];

	const legalLinks = [
		{ name: "Privacy Policy", href: "/privacy" },
		{ name: "Terms of Service", href: "/terms" },
		{ name: "Refund Policy", href: "/refund-policy" },
	];

	const supportLinks = [
		{ name: "Contact Us", href: "/contact" },
		{ name: "FAQ & Guide", href: "/guide" },
		{ name: "Blogs", href: "/blogs" },
		{ name: "Email Support", href: `mailto:${EMAIL}` },
	];

	return (
		<footer className='relative bg-[#0b1220] text-slate-300 border-t border-white/10 overflow-hidden'>
			<div className='absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500/60 to-transparent' />
			<div className='pointer-events-none absolute -top-24 right-10 w-72 h-72 rounded-full bg-orange-500/10 blur-3xl' />

			<div className='relative max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-12 pb-8'>
				<div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 pb-10'>
					{/* Brand Column */}
					<div className='col-span-2 md:col-span-4 lg:col-span-2'>
						<Link href='/' className='inline-block mb-4'>
							<Image src='/slogo.png' alt='Deelzo Logo' width={144} height={32} />
						</Link>
						<p className='text-slate-400 text-sm leading-relaxed mb-5 max-w-sm'>
							The trusted marketplace for buying &amp; selling verified digital assets,
							production scripts, and custom web solutions.
						</p>

						<div className='inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 mb-5'>
							<span className='w-2 h-2 bg-emerald-400 rounded-full' />
							<span className='text-xs font-semibold text-emerald-300'>
								Low Platform Fee: 5%
							</span>
						</div>

						<div className='flex items-center gap-3'>
							<div className='flex -space-x-2'>
								{["A", "R", "S", "K"].map((ch) => (
									<div
										key={ch}
										className='w-7 h-7 rounded-full border-2 border-[#0b1220] bg-orange-500 text-white flex items-center justify-center text-[11px] font-bold'>
										{ch}
									</div>
								))}
							</div>
							<p className='text-xs text-slate-400'>
								<span className='text-white font-semibold'>10,000+</span> verified members
							</p>
						</div>
					</div>

					{/* Platform Links */}
					<div>
						<h4 className='text-white text-sm font-semibold mb-4 flex items-center gap-2'>
							<ShoppingBag size={15} className='text-orange-400' />
							Platform
						</h4>
						<ul className='space-y-2.5'>
							{quickLinks.map((link) => (
								<li key={link.name}>
									<Link
										href={link.href}
										className='text-slate-400 hover:text-white text-sm transition-colors'>
										{link.name}
									</Link>
								</li>
							))}
						</ul>
					</div>

					{/* Legal */}
					<div>
						<h4 className='text-white text-sm font-semibold mb-4 flex items-center gap-2'>
							<Shield size={15} className='text-orange-400' />
							Legal
						</h4>
						<ul className='space-y-2.5'>
							{legalLinks.map((link) => (
								<li key={link.name}>
									<Link
										href={link.href}
										className='text-slate-400 hover:text-white text-sm transition-colors'>
										{link.name}
									</Link>
								</li>
							))}
						</ul>
					</div>

					{/* Support */}
					<div>
						<h4 className='text-white text-sm font-semibold mb-4 flex items-center gap-2'>
							<HelpCircle size={15} className='text-orange-400' />
							Support
						</h4>
						<ul className='space-y-2.5'>
							{supportLinks.map((link) => (
								<li key={link.name}>
									<Link
										href={link.href}
										className='text-slate-400 hover:text-white text-sm transition-colors'>
										{link.name}
									</Link>
								</li>
							))}
						</ul>
					</div>
				</div>

				{/* Bottom Bar */}
				<div className='pt-6 border-t border-white/10 mb-14 md:mb-0 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500'>
					<p>
						&copy; {new Date().getFullYear()}{" "}
						<span className='text-white font-semibold'>Deelzo</span>. All rights reserved.
					</p>
					<div className='flex items-center gap-5'>
						<span className='inline-flex items-center gap-1.5'>
							<Globe size={13} /> Global Marketplace
						</span>
						<span className='inline-flex items-center gap-1.5'>
							<Users size={13} /> Escrow Protected
						</span>
					</div>
				</div>
			</div>
		</footer>
	);
}
