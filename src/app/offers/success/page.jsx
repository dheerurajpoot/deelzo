"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
	CheckCircle2,
	ExternalLink,
	FileText,
	Headphones,
	BookOpen,
	Lock,
	Zap,
	ArrowLeft,
	Mail,
} from "lucide-react";
import Confetti from "react-confetti";
import { EMAIL } from "@/lib/constant";

export default function OffersSuccessPage() {
	const [windowDimension, setWindowDimension] = useState({ width: 0, height: 0 });

	useEffect(() => {
		const update = () =>
			setWindowDimension({ width: window.innerWidth, height: window.innerHeight });
		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, []);

	const downloadLinks = [
		{
			title: "1000+ Hindi E-Books",
			desc: "High-quality PDF files organized by categories.",
			icon: FileText,
			url: "https://drive.google.com/drive/folders/1QG-aSpjZ-muhBsv1S8RXcz0QI8pwnvBT?usp=sharing",
		},
		{
			title: "Premium Audio Books",
			desc: "Listen to best-selling audiobooks anywhere.",
			icon: Headphones,
			url: "https://drive.google.com/drive/folders/1JRHnhUfoketlZfr4uA9yMz3jkujJ3Gsz?usp=sharing",
		},
		{
			title: "Bonus Audio Books",
			desc: "Extra VIP premium audio collection.",
			icon: Zap,
			url: "https://drive.google.com/drive/folders/1z6J2CPV2KGv0MZgy9JYDcDaKU0ritUwc?usp=sharing",
		},
		{
			title: "Habit Tracker PDF",
			desc: "Printable habit tracker designed to build a daily reading habit.",
			icon: BookOpen,
			url: "https://drive.google.com/drive/folders/1dTjSEPP_ID82ChKmSXgaMMM_Eg7WmeEZ?usp=sharing",
		},
	];

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-16 overflow-x-hidden'>
			{windowDimension.width > 0 && (
				<Confetti
					width={windowDimension.width}
					height={windowDimension.height}
					recycle={false}
					numberOfPieces={220}
					gravity={0.18}
					colors={["#f97316", "#10b981", "#3b82f6", "#fbbf24"]}
				/>
			)}

			{/* Dark Navy Success Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl' />
				<div className='relative max-w-3xl mx-auto px-4 py-10 sm:py-14 text-center'>
					<motion.div
						initial={{ scale: 0 }}
						animate={{ scale: 1 }}
						transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
						className='w-16 h-16 sm:w-20 sm:h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/30 border-4 border-white/15'>
						<CheckCircle2 className='w-8 h-8 sm:w-10 sm:h-10 text-white' />
					</motion.div>

					<span className='inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-300 mb-3'>
						<Lock size={12} /> Lifetime Secure Access
					</span>

					<h1 className='text-2xl sm:text-4xl font-bold tracking-tight mb-2.5'>
						Payment Successful!
					</h1>
					<p className='text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed'>
						Your <strong className='text-white'>1000+ Hindi E-Books &amp; Audio Books</strong>{" "}
						mega bundle is unlocked below. A copy has also been emailed to you.
					</p>
				</div>
			</section>

			{/* Access Card */}
			<div className='max-w-3xl mx-auto px-4 pt-6 sm:pt-8'>
				<motion.div
					initial={{ opacity: 0, y: 16 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.25 }}
					className='bg-white rounded-2xl border border-slate-200 p-4 sm:p-8 shadow-sm space-y-5'>
					<div className='flex items-center justify-between border-b border-slate-100 pb-3'>
						<span className='inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600'>
							<Lock size={14} /> Your Bundle Links
						</span>
						<span className='text-xs text-slate-400'>{downloadLinks.length} folders</span>
					</div>

					<div className='space-y-3'>
						{downloadLinks.map((link, idx) => {
							const Icon = link.icon;
							return (
								<a
									key={idx}
									href={link.url}
									target='_blank'
									rel='noopener noreferrer'
									className='group flex flex-col sm:flex-row sm:items-center gap-3.5 rounded-xl border border-slate-200 bg-[#fdf8f1]/50 hover:bg-white hover:border-orange-300 p-4 transition-all'>
									<div className='flex items-center gap-3.5 flex-1 min-w-0'>
										<div className='w-11 h-11 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
											<Icon size={20} />
										</div>
										<div className='min-w-0'>
											<h3 className='text-sm sm:text-base font-bold text-[#0b1220] group-hover:text-orange-600 transition-colors'>
												{link.title}
											</h3>
											<p className='text-xs text-slate-500 mt-0.5 leading-relaxed'>
												{link.desc}
											</p>
										</div>
									</div>

									<span className='w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 group-hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2.5 shrink-0 transition-colors'>
										Access Link <ExternalLink size={13} />
									</span>
								</a>
							);
						})}
					</div>

					<div className='rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3 text-xs text-emerald-900'>
						<CheckCircle2 size={16} className='text-emerald-600 shrink-0 mt-0.5' />
						<p className='leading-relaxed'>
							<strong>Pro Tip:</strong> Click &ldquo;Add shortcut to Drive&rdquo; inside
							Google Drive to save these folders permanently to your own Google account.
						</p>
					</div>

					<div className='pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500'>
						<span className='inline-flex items-center gap-1.5'>
							<Mail size={13} className='text-orange-600' />
							Support:{" "}
							<a href={`mailto:${EMAIL}`} className='font-semibold text-slate-800 hover:underline'>
								{EMAIL}
							</a>
						</span>
						<Link
							href='/'
							className='inline-flex items-center gap-1.5 font-semibold text-orange-600 hover:text-orange-700'>
							<ArrowLeft size={13} /> Back to Deelzo
						</Link>
					</div>
				</motion.div>
			</div>
		</div>
	);
}
