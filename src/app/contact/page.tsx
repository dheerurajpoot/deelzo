'use client'
import { useState } from "react";
import {
	Mail,
	MessageCircle,
	Clock,
	MapPin,
	User,
	Mail as MailIcon,
	MessageSquare,
	Send,
	CheckCircle2,
	ShieldCheck,
	ArrowUpRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { EMAIL, PHONE } from "@/lib/constant";

export default function Contact() {
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		subject: "",
		message: "",
	});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitSuccess, setSubmitSuccess] = useState(false);
	const [submitError, setSubmitError] = useState("");

	const contactInfo = [
		{
			icon: MessageCircle,
			title: "WhatsApp",
			subtitle: "Fastest for urgent deal & listing queries",
			value: PHONE,
			href: `https://wa.me/${PHONE}`,
			cta: "Chat on WhatsApp",
		},
		{
			icon: Mail,
			title: "Email",
			subtitle: "For partnerships, escrow & support tickets",
			value: EMAIL,
			href: `mailto:${EMAIL}`,
			cta: "Send an Email",
		},
		{
			icon: MapPin,
			title: "Business Hours & Support",
			subtitle: "Dedicated team availability",
			value: "Mon - Fri: 9 AM - 6 PM IST",
			href: null,
			cta: null,
		},
	];

	const faqStrip = [
		{
			icon: Clock,
			title: "Within 12 hours",
			description: "Average first-response time for all inquiries.",
		},
		{
			icon: ShieldCheck,
			title: "Escrow & Listing Help",
			description: "Guidance on asset verification, pricing, and transfers.",
		},
		{
			icon: MessageCircle,
			title: "Direct Operator Support",
			description: "Speak directly with the Deelzo team—no automated loops.",
		},
	];

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		setSubmitError("");

		try {
			const response = await fetch("/api/contact", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (response.ok) {
				setSubmitSuccess(true);
				setFormData({ name: "", email: "", subject: "", message: "" });
				setTimeout(() => setSubmitSuccess(false), 5000);
			} else {
				const data = await response.json();
				setSubmitError(
					data.message || "Something went wrong. Please try again."
				);
			}
		} catch {
			setSubmitError("Network error. Please try again later.");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className='min-h-screen bg-[#fdf8f1] text-slate-900 pb-20'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-orange-500/10 blur-3xl' />
				<div className='relative max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20'>
					<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-3'>
						Get in Touch
					</p>
					<h1 className='text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight max-w-3xl leading-[1.15]'>
						Contact our team
					</h1>
					<p className='mt-4 text-slate-300 max-w-2xl text-base md:text-lg leading-relaxed'>
						Have questions about buying, selling, or digital services? Reach out
						and we&apos;ll respond within 12 hours.
					</p>
				</div>
			</section>

			{/* Main 2-Column Content */}
			<div className='max-w-6xl mx-auto px-4 md:px-8 pt-12 space-y-10'>
				<div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
					{/* Left Column: Direct Contact Cards */}
					<div className='lg:col-span-5 space-y-4'>
						{contactInfo.map((info) => {
							const Icon = info.icon;
							return (
								<div
									key={info.title}
									className='bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-orange-300 transition-colors'>
									<div className='flex items-start gap-4'>
										<div className='w-11 h-11 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
											<Icon size={20} />
										</div>
										<div className='flex-1 min-w-0'>
											<h2 className='text-base font-bold text-[#0b1220]'>
												{info.title}
											</h2>
											<p className='text-xs text-slate-500 mt-0.5'>
												{info.subtitle}
											</p>
											{info.href ? (
												<a
													href={info.href}
													target={
														info.href.startsWith("http")
															? "_blank"
															: undefined
													}
													rel={
														info.href.startsWith("http")
															? "noopener noreferrer"
															: undefined
													}
													className='mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 break-all'>
													<span>{info.value}</span>
													<ArrowUpRight size={15} className='shrink-0' />
												</a>
											) : (
												<p className='mt-3 text-sm font-semibold text-[#0b1220]'>
													{info.value}
												</p>
											)}
										</div>
									</div>
								</div>
							);
						})}
					</div>

					{/* Right Column: Contact Form */}
					<div className='lg:col-span-7'>
						<div className='bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs'>
							<h2 className='text-2xl font-bold text-[#0b1220]'>
								Send us a message
							</h2>
							<p className='text-slate-600 text-sm mt-1 mb-6'>
								Fill out the form below and our team will get back to you as soon
								as possible.
							</p>

							{submitSuccess && (
								<div className='mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-start gap-3 text-sm'>
									<CheckCircle2
										size={18}
										className='text-emerald-600 shrink-0 mt-0.5'
									/>
									<span>
										Thank you for contacting us! We&apos;ve received your message
										and will get back to you shortly.
									</span>
								</div>
							)}

							{submitError && (
								<div className='mb-6 p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 text-sm'>
									{submitError}
								</div>
							)}

							<form onSubmit={handleSubmit} className='space-y-5'>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
									<div className='space-y-2'>
										<label
											htmlFor='name'
											className='text-sm font-semibold text-[#0b1220]'>
											Name
										</label>
										<div className='relative'>
											<User
												className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400'
												size={17}
											/>
											<Input
												id='name'
												name='name'
												placeholder='Enter your name'
												value={formData.name}
												onChange={handleChange}
												required
												className='pl-10 h-11 rounded-xl border-slate-200 bg-[#fdf8f1]/40 focus:bg-white focus:border-orange-400 focus:ring-orange-400'
											/>
										</div>
									</div>

									<div className='space-y-2'>
										<label
											htmlFor='email'
											className='text-sm font-semibold text-[#0b1220]'>
											Email
										</label>
										<div className='relative'>
											<MailIcon
												className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400'
												size={17}
											/>
											<Input
												id='email'
												name='email'
												type='email'
												placeholder='Enter your email'
												value={formData.email}
												onChange={handleChange}
												required
												className='pl-10 h-11 rounded-xl border-slate-200 bg-[#fdf8f1]/40 focus:bg-white focus:border-orange-400 focus:ring-orange-400'
											/>
										</div>
									</div>
								</div>

								<div className='space-y-2'>
									<label
										htmlFor='subject'
										className='text-sm font-semibold text-[#0b1220]'>
										Subject
									</label>
									<div className='relative'>
										<MessageSquare
											className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400'
											size={17}
										/>
										<Input
											id='subject'
											name='subject'
											placeholder='What is this regarding?'
											value={formData.subject}
											onChange={handleChange}
											required
											className='pl-10 h-11 rounded-xl border-slate-200 bg-[#fdf8f1]/40 focus:bg-white focus:border-orange-400 focus:ring-orange-400'
										/>
									</div>
								</div>

								<div className='space-y-2'>
									<label
										htmlFor='message'
										className='text-sm font-semibold text-[#0b1220]'>
										Message
									</label>
									<Textarea
										id='message'
										name='message'
										placeholder='Type your message here...'
										value={formData.message}
										onChange={handleChange}
										required
										rows={5}
										className='rounded-xl border-slate-200 bg-[#fdf8f1]/40 focus:bg-white focus:border-orange-400 focus:ring-orange-400'
									/>
								</div>

								<Button
									type='submit'
									disabled={isSubmitting}
									className='w-full bg-[#0b1220] hover:bg-slate-800 text-white h-12 rounded-xl text-sm font-semibold shadow-xs transition-colors cursor-pointer'>
									{isSubmitting ? (
										<>
											<svg
												className='animate-spin -ml-1 mr-2.5 h-4 w-4 text-white'
												xmlns='http://www.w3.org/2000/svg'
												fill='none'
												viewBox='0 0 24 24'>
												<circle
													className='opacity-25'
													cx='12'
													cy='12'
													r='10'
													stroke='currentColor'
													strokeWidth='4'></circle>
												<path
													className='opacity-75'
													fill='currentColor'
													d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
											</svg>
											Sending...
										</>
									) : (
										<>
											<Send className='mr-2' size={16} />
											Send Message
										</>
									)}
								</Button>
							</form>
						</div>
					</div>
				</div>

				{/* FAQ / Response-Time Strip */}
				<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
					{faqStrip.map((item) => {
						const Icon = item.icon;
						return (
							<div
								key={item.title}
								className='bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3.5 shadow-xs'>
								<div className='w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0'>
									<Icon size={18} />
								</div>
								<div>
									<h3 className='text-sm font-bold text-[#0b1220]'>
										{item.title}
									</h3>
									<p className='text-xs text-slate-600 mt-1 leading-relaxed'>
										{item.description}
									</p>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
