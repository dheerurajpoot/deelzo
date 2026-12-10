"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import {
	ShoppingCart,
	Trash2,
	ArrowLeft,
	ArrowRight,
	ShoppingBag,
	ShieldCheck,
	Zap,
	Download,
	Loader2,
	ChevronRight,
	Lock,
} from "lucide-react";

export default function CartPage() {
	const { cart, removeFromCart, getCartTotal, itemCount, loading } = useCart();

	const subtotal = getCartTotal();
	const currency = cart[0]?.currency || "USD";

	if (loading && itemCount === 0) {
		return (
			<div className='min-h-[70vh] bg-[#fdf8f1] flex items-center justify-center'>
				<Loader2 className='animate-spin text-orange-500' size={40} />
			</div>
		);
	}

	if (itemCount === 0) {
		return (
			<div className='min-h-[70vh] bg-[#fdf8f1] flex flex-col items-center justify-center px-4 py-16'>
				<div className='w-20 h-20 bg-[#0b1220] rounded-2xl flex items-center justify-center mb-6 shadow-lg'>
					<ShoppingCart size={34} className='text-orange-400' />
				</div>
				<h1 className='text-2xl sm:text-3xl font-bold text-[#0b1220] mb-2 text-center'>
					Your cart is empty
				</h1>
				<p className='text-slate-600 mb-8 max-w-md text-center text-sm sm:text-base'>
					Explore our marketplace to find premium digital assets and tools to
					supercharge your workflow.
				</p>
				<Link href='/shop'>
					<Button className='bg-[#0b1220] hover:bg-slate-800 text-white px-7 py-6 rounded-xl font-semibold transition-all shadow-md'>
						<ArrowLeft className='mr-2' size={18} />
						Browse Marketplace
					</Button>
				</Link>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-28 md:pb-16'>
			{/* Dark Navy Header Strip */}
			<section className='bg-[#0b1220] text-white border-b border-white/10'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8'>
					<nav className='flex items-center gap-1.5 text-xs sm:text-sm text-slate-400 mb-3'>
						<Link href='/' className='hover:text-white transition-colors'>
							Home
						</Link>
						<ChevronRight size={14} className='text-slate-600' />
						<Link href='/shop' className='hover:text-white transition-colors'>
							Shop
						</Link>
						<ChevronRight size={14} className='text-slate-600' />
						<span className='text-orange-300 font-medium'>Cart</span>
					</nav>

					<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
						<div>
							<h1 className='text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight'>
								Shopping Cart
							</h1>
							<p className='text-slate-400 text-xs sm:text-sm mt-1'>
								Managed and synchronized across your account
							</p>
						</div>

						<div className='self-start sm:self-auto inline-flex items-center gap-2 bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl'>
							<span className='w-2 h-2 rounded-full bg-emerald-400 animate-pulse' />
							<span className='text-xs font-semibold text-white uppercase tracking-wider'>
								{itemCount} {itemCount === 1 ? "Item" : "Items"} Ready
							</span>
						</div>
					</div>
				</div>
			</section>

			{/* Main Content */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10'>
				<div className='grid lg:grid-cols-3 gap-6 lg:gap-8 items-start'>
					{/* Cart Items List */}
					<div className='lg:col-span-2 space-y-4'>
						{cart.map((item) => (
							<div
								key={item._id}
								className='bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 transition-all hover:border-orange-300 hover:shadow-md group'>
								<div className='flex items-start sm:items-center gap-3.5 sm:gap-5'>
									{/* Compact Thumbnail */}
									<Link
										href={`/shop/${item.slug}`}
										className='relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-slate-100 rounded-xl overflow-hidden border border-slate-200/60'>
										{item.thumbnail ? (
											<Image
												src={item.thumbnail}
												alt={item.title}
												fill
												className='object-cover group-hover:scale-105 transition-transform duration-500'
											/>
										) : (
											<div className='w-full h-full flex items-center justify-center'>
												<ShoppingBag size={26} className='text-slate-300' />
											</div>
										)}
									</Link>

									{/* Item Info */}
									<div className='flex-1 min-w-0'>
										<div className='flex items-start justify-between gap-2'>
											<div className='min-w-0'>
												<span className='inline-block text-[10px] sm:text-[11px] font-bold text-orange-600 uppercase tracking-wider mb-0.5'>
													{item.category}
												</span>
												<Link href={`/shop/${item.slug}`}>
													<h3 className='text-sm sm:text-lg font-bold text-[#0b1220] hover:text-orange-600 transition-colors leading-snug line-clamp-2'>
														{item.title}
													</h3>
												</Link>
											</div>

											<button
												onClick={() => removeFromCart(item._id)}
												aria-label={`Remove ${item.title}`}
												className='p-2 -mt-1 -mr-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0 cursor-pointer'
												title='Remove'>
												<Trash2 size={18} />
											</button>
										</div>

										<div className='flex flex-wrap items-center justify-between gap-2 mt-3 sm:mt-4'>
											<span className='inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-700'>
												<Zap size={12} className='text-orange-500' />
												Instant Download
											</span>

											<div className='text-base sm:text-xl font-bold text-[#0b1220]'>
												<span className='text-xs sm:text-sm font-medium text-slate-500 mr-1'>
													{item.currency}
												</span>
												{item.price.toLocaleString()}
											</div>
										</div>
									</div>
								</div>
							</div>
						))}

						<div className='pt-2'>
							<Link
								href='/shop'
								className='inline-flex items-center text-xs sm:text-sm font-semibold text-[#0b1220] hover:text-orange-600 transition-colors py-1.5 group'>
								<ArrowLeft
									size={16}
									className='mr-2 group-hover:-translate-x-1 transition-transform'
								/>
								Continue Shopping
							</Link>
						</div>
					</div>

					{/* Sticky Order Summary & Trust Badges */}
					<div className='lg:sticky lg:top-24 space-y-5'>
						<div className='bg-[#0b1220] rounded-2xl p-6 sm:p-7 text-white shadow-xl border border-white/10 relative overflow-hidden'>
							<div className='absolute -top-20 -right-20 w-48 h-48 bg-orange-500/15 rounded-full blur-3xl pointer-events-none' />

							<div className='flex items-center justify-between mb-6'>
								<h2 className='text-lg sm:text-xl font-bold tracking-tight'>
									Order Summary
								</h2>
								<span className='inline-flex items-center gap-1 rounded-md bg-orange-500/20 border border-orange-500/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-300'>
									<Lock size={10} />
									Secure
								</span>
							</div>

							<div className='space-y-3.5 text-sm'>
								<div className='flex justify-between text-slate-300'>
									<span>Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</span>
									<span className='font-semibold text-white'>
										{currency} {subtotal.toLocaleString()}
									</span>
								</div>
								<div className='flex justify-between text-slate-300'>
									<span>Platform Fee</span>
									<span className='text-emerald-400 font-semibold text-xs uppercase tracking-wider'>
										Waived
									</span>
								</div>

								<div className='pt-4 mt-4 border-t border-white/10'>
									<p className='text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1'>
										Total Amount
									</p>
									<p className='text-3xl sm:text-4xl font-bold tracking-tight text-white'>
										<span className='text-base font-medium text-slate-400 mr-1.5'>
											{currency}
										</span>
										{subtotal.toLocaleString()}
									</p>
								</div>

								<Link href='/shop/checkout' className='block pt-3'>
									<Button className='w-full bg-orange-500 hover:bg-orange-600 text-white py-6 rounded-xl text-base font-bold transition-all shadow-lg shadow-orange-500/25 group cursor-pointer'>
										Proceed to Checkout
										<ArrowRight
											size={18}
											className='ml-2 group-hover:translate-x-1 transition-transform'
										/>
									</Button>
								</Link>

								<div className='grid grid-cols-3 gap-4 pt-4 opacity-50 grayscale hover:grayscale-0 hover:opacity-80 transition-all duration-300'>
									<Image
										src='https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg'
										alt='Paypal'
										width={60}
										height={20}
										className='mx-auto'
									/>
									<Image
										src='https://upload.wikimedia.org/wikipedia/commons/5/5c/Visa_Inc._logo_%282021%E2%80%93present%29.svg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original'
										alt='Visa'
										width={60}
										height={20}
										className='mx-auto'
									/>
									<Image
										src='https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg'
										alt='Mastercard'
										width={60}
										height={20}
										className='mx-auto'
									/>
								</div>
							</div>
						</div>

						{/* Trust Badges */}
						<div className='bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-xs'>
							<div className='flex items-start gap-3.5'>
								<div className='w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 flex-shrink-0'>
									<ShieldCheck size={20} />
								</div>
								<div>
									<h4 className='text-sm font-bold text-[#0b1220]'>
										Encrypted Transactions
									</h4>
									<p className='text-xs text-slate-600 mt-0.5 leading-relaxed'>
										Your payment is secured with industry-standard 256-bit SSL
										encryption.
									</p>
								</div>
							</div>
							<div className='flex items-start gap-3.5'>
								<div className='w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/60 flex items-center justify-center text-orange-600 flex-shrink-0'>
									<Download size={20} />
								</div>
								<div>
									<h4 className='text-sm font-bold text-[#0b1220]'>
										Instant Digital Delivery
									</h4>
									<p className='text-xs text-slate-600 mt-0.5 leading-relaxed'>
										Access your assets immediately in your dashboard after a
										successful payment.
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Mobile Sticky Checkout Bar */}
			<div className='md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0b1220]/95 backdrop-blur-md border-t border-white/10 px-4 py-3 text-white shadow-2xl'>
				<div className='flex items-center justify-between gap-4 max-w-lg mx-auto'>
					<div className='min-w-0'>
						<p className='text-[11px] text-slate-400 font-medium'>
							Total ({itemCount} {itemCount === 1 ? "item" : "items"})
						</p>
						<p className='text-lg font-bold text-white leading-tight'>
							<span className='text-xs font-medium text-slate-400 mr-1'>
								{currency}
							</span>
							{subtotal.toLocaleString()}
						</p>
					</div>
					<Link href='/shop/checkout' className='shrink-0'>
						<Button className='bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-5 rounded-xl shadow-lg shadow-orange-500/25 text-sm'>
							Checkout
							<ArrowRight size={16} className='ml-1.5' />
						</Button>
					</Link>
				</div>
			</div>
		</div>
	);
}
