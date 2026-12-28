"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
	ArrowLeft,
	Check,
	Copy,
	ExternalLink,
	Loader2,
	Lock,
	ShieldCheck,
	Upload,
	Wallet,
	AlertCircle,
	CheckCircle,
	Image as ImageIcon,
	X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { userContext } from "@/context/userContext";
import { listingService } from "@/services/listingService";
import { orderService } from "@/services/orderService";
import { sendOrderEmails } from "@/app/actions/emailActions";

const NETWORKS = [
	{
		id: "TRC20",
		label: "USDT (TRC-20)",
		sub: "Tron Network · Recommended",
		wallet: process.env.NEXT_PUBLIC_USDT_TRC20_WALLET,
	},
	{
		id: "BEP20",
		label: "USDT (BEP-20)",
		sub: "BNB Smart Chain",
		wallet: process.env.NEXT_PUBLIC_USDT_BEP20_WALLET || "",
	},
] as const;

export default function MarketplaceUsdtCheckoutPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = use(params);
	const router = useRouter();
	const { user, loading: authLoading } = userContext();

	const [listing, setListing] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [network, setNetwork] = useState<string>("TRC20");
	const [transactionId, setTransactionId] = useState("");
	const [buyerNote, setBuyerNote] = useState("");
	const [proofUrl, setProofUrl] = useState("");
	const [uploadingProof, setUploadingProof] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [copiedKey, setCopiedKey] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		async function loadListing() {
			try {
				setLoading(true);
				const data = await listingService.getListing(slug);
				if (!cancelled) setListing(data);
			} catch (err) {
				console.error("Failed to load listing for checkout:", err);
			} finally {
				if (!cancelled) setLoading(false);
			}
		}
		loadListing();
		return () => {
			cancelled = true;
		};
	}, [slug]);

	const handleCopy = (val: string, key: string, label: string) => {
		navigator.clipboard.writeText(val);
		setCopiedKey(key);
		toast.success(`${label} copied`);
		setTimeout(() => setCopiedKey(null), 1800);
	};

	const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			toast.error("Please select a valid image file (PNG, JPG, WebP)");
			return;
		}
		if (file.size > 10 * 1024 * 1024) {
			toast.error("Screenshot must be under 10 MB");
			return;
		}

		setUploadingProof(true);
		try {
			// Primary: ImageKit
			const authRes = await fetch("/api/imagekit/auth");
			if (authRes.ok) {
				const { token, expire, signature, publicKey } = await authRes.json();
				const form = new FormData();
				form.append("file", file);
				form.append("fileName", `usdt-proof-${Date.now()}-${file.name}`);
				form.append("publicKey", publicKey);
				form.append("signature", signature);
				form.append("expire", String(expire));
				form.append("token", token);
				form.append("useUniqueFileName", "true");

				const uploadRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
					method: "POST",
					body: form,
				});
				if (uploadRes.ok) {
					const data = await uploadRes.json();
					if (data?.url) {
						setProofUrl(data.url);
						toast.success("Payment proof uploaded!");
						return;
					}
				}
			}

			// Fallback: local /api/upload
			const localForm = new FormData();
			localForm.append("file", file);
			const localRes = await fetch("/api/upload", {
				method: "POST",
				body: localForm,
			});
			const localData = await localRes.json();
			if (localData?.url) {
				setProofUrl(localData.url);
				toast.success("Payment proof uploaded!");
			} else {
				throw new Error("Upload failed");
			}
		} catch (err) {
			console.error("Failed to upload proof:", err);
			toast.error("Failed to upload payment proof. Please try again.");
		} finally {
			setUploadingProof(false);
		}
	};

	const handleSubmitOrder = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!user?._id) {
			router.push(`/login?redirect=${encodeURIComponent(`/marketplace/${slug}/checkout`)}`);
			return;
		}
		if (!listing || listing.status === "sold") {
			toast.error("This listing is no longer available");
			return;
		}
		if (!transactionId.trim()) {
			toast.error("Please enter your USDT Transaction Hash / TxID");
			return;
		}
		if (!proofUrl) {
			toast.error("Please upload a screenshot of your USDT payment proof");
			return;
		}

		setSubmitting(true);
		try {
			const sellerId =
				typeof listing.seller === "string" ? listing.seller : listing.seller?._id || "";
			const activeNetwork = NETWORKS.find((n) => n.id === network) || NETWORKS[0];
	const activeWallet = activeNetwork.wallet;
	const priceUsd = Number(listing.price || 0);

			const orderData = {
				user: user._id,
				orderType: "marketplace",
				listingId: listing._id,
				listingSlug: listing.slug || listing._id,
				sellerId,
				productSnapshot: {
					title: listing.title,
					price: priceUsd,
					thumbnail: listing.thumbnail || listing.images?.[0] || "",
					category: listing.category || "Digital Asset",
					currency: "USD",
				},
				items: [
					{
						productId: listing._id,
						quantity: 1,
						snapshot: {
							title: listing.title,
							price: priceUsd,
							thumbnail: listing.thumbnail || listing.images?.[0] || "",
							category: listing.category || "Digital Asset",
							currency: "USD",
						},
					},
				],
				amount: priceUsd,
				finalAmount: priceUsd,
				currency: "USD",
				paymentMethod: "usdt",
				network,
				transactionId: transactionId.trim(),
				paymentProofUrl: proofUrl,
				notes: buyerNote.trim(),
				status: "pending",
				paymentStatus: "processing",
				deliveryStatus: "pending",
			};

			const createdOrder = await orderService.createOrder(orderData);
			if (createdOrder) {
				sendOrderEmails({
					...createdOrder,
					userName: user.name,
					userEmail: user.email,
					items: [{ title: listing.title, price: priceUsd, quantity: 1 }],
				}).catch(() => {});

				toast.success("USDT order placed! Our admin team will verify your proof shortly.");
				router.push("/dashboard/orders");
			}
		} catch (err) {
			console.error("Failed to create USDT order:", err);
			toast.error("Failed to place order. Please try again.");
		} finally {
			setSubmitting(false);
		}
	};

	if (loading || authLoading) {
		return (
			<div className='min-h-[75vh] bg-[#fdf8f1] flex items-center justify-center'>
				<Loader2 className='h-9 w-9 animate-spin text-orange-500' />
			</div>
		);
	}

	if (!listing) {
		return (
			<div className='min-h-[75vh] bg-[#fdf8f1] flex items-center justify-center p-4'>
				<div className='max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm'>
					<AlertCircle className='h-11 w-11 text-slate-300 mx-auto mb-3' />
					<h1 className='text-lg font-bold text-slate-900'>Listing Not Found</h1>
					<p className='text-sm text-slate-500 mt-1 mb-5'>
						This asset could not be loaded for checkout.
					</p>
					<Link href='/marketplace'>
						<Button className='bg-[#0b1220] hover:bg-slate-800 text-white'>
							Back to Marketplace
						</Button>
					</Link>
				</div>
			</div>
		);
	}

	if (!user) {
		const redirectUrl = encodeURIComponent(`/marketplace/${slug}/checkout`);
		return (
			<div className='min-h-[75vh] bg-[#fdf8f1] flex items-center justify-center p-4'>
				<div className='max-w-md w-full rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm'>
					<div className='w-12 h-12 rounded-xl bg-[#0b1220] text-orange-400 flex items-center justify-center mx-auto mb-4'>
						<Lock size={22} />
					</div>
					<h1 className='text-xl font-bold text-slate-900'>Sign in to Complete Checkout</h1>
					<p className='text-sm text-slate-500 mt-1.5 mb-6'>
						Please sign in or create an account so we can link this USDT order and escrow handover to your workspace.
					</p>
					<div className='flex flex-col sm:flex-row gap-2.5 justify-center'>
						<Link href={`/login?redirect=${redirectUrl}`} className='w-full sm:w-auto'>
							<Button className='w-full bg-orange-600 hover:bg-orange-700 text-white cursor-pointer'>
								Sign In
							</Button>
						</Link>
						<Link href={`/signup?redirect=${redirectUrl}`} className='w-full sm:w-auto'>
							<Button variant='outline' className='w-full border-slate-200 cursor-pointer'>
								Create Free Account
							</Button>
						</Link>
					</div>
				</div>
			</div>
		);
	}

	const activeNetwork = NETWORKS.find((n) => n.id === network) || NETWORKS[0];
	const activeWallet = activeNetwork.wallet;
	const priceUsd = Number(listing.price || 0);
	const thumb = listing.thumbnail || listing.images?.[0];

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-24 lg:pb-14'>
			{/* Dark Navy Top Bar */}
			<div className='bg-[#0b1220] text-white border-b border-white/10'>
				<div className='max-w-6xl mx-auto px-4 md:px-6 py-4 sm:py-5 flex items-center justify-between gap-3'>
					<div className='flex items-center gap-3 min-w-0'>
						<Link
							href={`/marketplace/${listing.slug || listing._id}`}
							className='inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-200 shrink-0'>
							<ArrowLeft size={13} />
							Back
						</Link>
						<div className='min-w-0'>
							<p className='text-[11px] uppercase tracking-wider text-orange-400 font-semibold'>
								USDT Escrow Checkout
							</p>
							<h1 className='text-base sm:text-xl font-bold truncate'>
								{listing.title}
							</h1>
						</div>
					</div>
					<span className='hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-300 shrink-0'>
						<ShieldCheck size={14} /> Escrow Protected
					</span>
				</div>
			</div>

			<div className='max-w-6xl mx-auto px-4 md:px-6 py-5 sm:py-8'>
				{listing.status === "sold" ? (
					<div className='rounded-2xl border border-rose-200 bg-white p-8 text-center max-w-lg mx-auto shadow-sm'>
						<AlertCircle className='h-10 w-10 text-rose-500 mx-auto mb-2' />
						<h2 className='text-lg font-bold text-slate-900'>This Asset Has Been Sold</h2>
						<p className='text-sm text-slate-500 mt-1 mb-5'>
							This listing is no longer available for purchase.
						</p>
						<Link href='/marketplace'>
							<Button className='bg-[#0b1220] hover:bg-slate-800 text-white'>
								Browse Other Assets
							</Button>
						</Link>
					</div>
				) : (
					<form onSubmit={handleSubmitOrder} className='grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-7'>
						{/* Payment & Proof (2nd on Mobile, Left on Desktop) */}
						<div className='lg:col-span-7 space-y-4 sm:space-y-5 order-2 lg:order-1'>
							{/* Step 1: Select Network */}
							<section className='rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
								<div className='px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center gap-2.5'>
									<span className='w-6 h-6 rounded-full bg-[#0b1220] text-white text-xs font-bold flex items-center justify-center shrink-0'>
										1
									</span>
									<div>
										<h2 className='text-sm font-bold text-slate-900'>
											Choose USDT Network
										</h2>
										<p className='text-[11px] text-slate-500'>
											Select your preferred transfer network
										</p>
									</div>
								</div>
								<div className='p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3'>
									{NETWORKS.map((net) => {
										const active = network === net.id;
										return (
											<button
												key={net.id}
												type='button'
												onClick={() => setNetwork(net.id)}
												className={`rounded-xl border p-3 text-left transition cursor-pointer ${
													active
														? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20"
														: "border-slate-200 bg-white hover:border-slate-300"
												}`}>
												<div className='flex items-center justify-between gap-2'>
													<span className='text-xs font-bold text-slate-900'>
														{net.label}
													</span>
													{active && (
														<CheckCircle size={14} className='text-orange-600 shrink-0' />
													)}
												</div>
												<p className='text-[11px] text-slate-500 mt-0.5'>{net.sub}</p>
											</button>
										);
									})}
								</div>
							</section>

							{/* Step 2: Send USDT */}
							<section className='rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
								<div className='px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2'>
									<div className='flex items-center gap-2.5'>
										<span className='w-6 h-6 rounded-full bg-[#0b1220] text-white text-xs font-bold flex items-center justify-center shrink-0'>
											2
										</span>
										<div>
											<h2 className='text-sm font-bold text-slate-900'>
												Send {priceUsd.toLocaleString()} USDT
											</h2>
											<p className='text-[11px] text-slate-500'>
												Transfer exact amount via {network}
											</p>
										</div>
									</div>
									<span className='rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-xs font-bold text-orange-700'>
										${priceUsd.toLocaleString()} USDT
									</span>
								</div>

								<div className='p-4 sm:p-5'>
									{activeWallet ? (
										<div className='rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4'>
											<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
												Recipient USDT Address ({activeNetwork.label})
											</p>
											<div className='mt-1.5 flex items-center justify-between gap-3'>
												<code className='text-xs sm:text-sm font-mono font-medium text-slate-900 break-all'>
													{activeWallet}
												</code>
												<button
													type='button'
													onClick={() =>
														handleCopy(
															activeWallet,
															"wallet",
															`${activeNetwork.id} Wallet address`
														)
													}
													className='shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-300 hover:text-orange-600 cursor-pointer'>
													{copiedKey === "wallet" ? (
														<Check size={13} className='text-emerald-600' />
													) : (
														<Copy size={13} />
													)}
													Copy
												</button>
											</div>
										</div>
									) : (
										<div className='rounded-xl border border-amber-200 bg-amber-50 p-3.5 sm:p-4 text-xs text-amber-800'>
											BEP-20 wallet address is not configured yet. Please select{" "}
											<button
												type='button'
												onClick={() => setNetwork("TRC20")}
												className='font-bold underline cursor-pointer'>
												USDT (TRC-20)
											</button>{" "}
											or set <code>NEXT_PUBLIC_USDT_BEP20_WALLET</code>.
										</div>
									)}
								</div>
							</section>

							{/* Step 3: Upload Payment Proof */}
							<section className='rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
								<div className='px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center gap-2.5'>
									<span className='w-6 h-6 rounded-full bg-[#0b1220] text-white text-xs font-bold flex items-center justify-center shrink-0'>
										3
									</span>
									<div>
										<h2 className='text-sm font-bold text-slate-900'>
											Submit Payment Proof
										</h2>
										<p className='text-[11px] text-slate-500'>
											Admin will verify your TxID &amp; screenshot before releasing asset handover
										</p>
									</div>
								</div>

								<div className='p-4 sm:p-5 space-y-4'>
									<div>
										<Label htmlFor='txid' className='text-xs font-semibold text-slate-700'>
											Transaction Hash / TxID <span className='text-rose-500'>*</span>
										</Label>
										<Input
											id='txid'
											value={transactionId}
											onChange={(e) => setTransactionId(e.target.value)}
											placeholder='Paste your TxID / Binance Order ID'
											className='mt-1.5 h-10 border-slate-200 font-mono text-xs sm:text-sm'
											required
										/>
									</div>

									<div>
										<Label className='text-xs font-semibold text-slate-700'>
											Payment Screenshot / Receipt <span className='text-rose-500'>*</span>
										</Label>
										{proofUrl ? (
											<div className='mt-1.5 relative rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 flex items-center gap-3'>
												<img
													src={proofUrl}
													alt='Payment Proof'
													className='w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0'
												/>
												<div className='min-w-0 flex-1'>
													<p className='text-xs font-semibold text-emerald-800 flex items-center gap-1'>
														<CheckCircle size={13} /> Proof Uploaded
													</p>
													<a
														href={proofUrl}
														target='_blank'
														rel='noopener noreferrer'
														className='text-[11px] text-orange-600 hover:underline inline-flex items-center gap-1 mt-0.5'>
														Preview full image <ExternalLink size={10} />
													</a>
												</div>
												<button
													type='button'
													onClick={() => setProofUrl("")}
													className='p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
													title='Remove proof'>
													<X size={15} />
												</button>
											</div>
										) : (
											<label className='mt-1.5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 hover:border-orange-400 bg-slate-50/60 hover:bg-orange-50/30 p-5 text-center cursor-pointer transition'>
												{uploadingProof ? (
													<>
														<Loader2 size={22} className='animate-spin text-orange-500 mb-1.5' />
														<span className='text-xs font-semibold text-slate-700'>
															Uploading payment screenshot...
														</span>
													</>
												) : (
													<>
														<div className='w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mb-2'>
															<Upload size={18} />
														</div>
														<span className='text-xs font-semibold text-slate-800'>
															Tap to upload payment screenshot
														</span>
														<span className='text-[11px] text-slate-500 mt-0.5'>
															PNG, JPG or WebP (max 10 MB)
														</span>
													</>
												)}
												<input
													type='file'
													accept='image/*'
													onChange={handleProofUpload}
													disabled={uploadingProof}
													className='hidden'
												/>
											</label>
										)}
									</div>

									<div>
										<Label htmlFor='buyerNote' className='text-xs font-semibold text-slate-700'>
											Note for Admin / Seller (Optional)
										</Label>
										<Input
											id='buyerNote'
											value={buyerNote}
											onChange={(e) => setBuyerNote(e.target.value)}
											placeholder='Preferred handover email / Telegram'
											className='mt-1.5 h-10 border-slate-200 text-xs sm:text-sm'
										/>
									</div>

									<Button
										type='submit'
										disabled={submitting || uploadingProof}
										className='lg:hidden w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-semibold gap-2 cursor-pointer disabled:opacity-50'>
										{submitting ? (
											<>
												<Loader2 size={16} className='animate-spin' />
												Placing USDT Order...
											</>
										) : (
											<>
												<Wallet size={16} />
												Place Order &amp; Submit Proof
											</>
										)}
									</Button>
								</div>
							</section>
						</div>

						{/* Order Summary (1st on Mobile, Right on Desktop) */}
						<div className='lg:col-span-5 order-1 lg:order-2'>
							<div className='lg:sticky lg:top-24 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
								<div className='bg-[#0b1220] text-white p-4 sm:p-5'>
									<p className='text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400'>
										Order Summary
									</p>
									<div className='mt-2.5 sm:mt-3 flex items-center gap-3'>
										<div className='w-14 h-12 sm:w-16 sm:h-14 rounded-lg bg-white/10 overflow-hidden shrink-0 border border-white/10'>
											{thumb ? (
												<img
													src={thumb}
													alt={listing.title}
													className='w-full h-full object-cover'
												/>
											) : (
												<div className='w-full h-full flex items-center justify-center'>
													<ImageIcon size={18} className='text-slate-400' />
												</div>
											)}
										</div>
										<div className='min-w-0'>
											<span className='text-[10px] font-semibold uppercase tracking-wider text-orange-400'>
												{listing.category}
											</span>
											<h3 className='text-sm font-bold text-white line-clamp-2 leading-snug'>
												{listing.title}
											</h3>
										</div>
									</div>
								</div>

								<div className='p-4 sm:p-5 space-y-2.5 sm:space-y-3 text-xs sm:text-sm'>
									<div className='flex justify-between text-slate-600'>
										<span>Asset Price</span>
										<span className='font-semibold text-slate-900'>
											${priceUsd.toLocaleString()} USDT
										</span>
									</div>
									<div className='flex justify-between text-slate-600'>
										<span>Payment Network</span>
										<span className='font-semibold text-slate-900'>{network}</span>
									</div>
									<div className='flex justify-between text-slate-600'>
										<span>Escrow &amp; Handover</span>
										<span className='font-semibold text-emerald-700'>Included</span>
									</div>
									<div className='pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between'>
										<span className='font-bold text-slate-900'>Total Due</span>
										<span className='text-xl sm:text-2xl font-extrabold text-orange-600'>
											${priceUsd.toLocaleString()} USDT
										</span>
									</div>

									<Button
										type='submit'
										disabled={submitting || uploadingProof}
										className='hidden lg:inline-flex w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-semibold gap-2 mt-2 cursor-pointer disabled:opacity-50'>
										{submitting ? (
											<>
												<Loader2 size={16} className='animate-spin' />
												Placing USDT Order...
											</>
										) : (
											<>
												<Wallet size={16} />
												Place Order &amp; Submit Proof
											</>
										)}
									</Button>

									<div className='rounded-xl bg-[#fdf8f1] border border-orange-200/70 p-2.5 sm:p-3 flex items-start gap-2 text-[11px] sm:text-xs text-slate-600'>
										<ShieldCheck size={15} className='text-emerald-600 shrink-0 mt-0.5' />
										<span>
											After you submit your TxID &amp; payment screenshot, our admin team manually verifies the transfer and coordinates the secure asset handover.
										</span>
									</div>
								</div>
							</div>
						</div>

						{/* Mobile Sticky Bottom Submit Bar */}
						<div className='fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-lg'>
							<div>
								<p className='text-[10px] uppercase tracking-wider text-slate-400 font-semibold'>
									Total ({network})
								</p>
								<p className='text-lg font-extrabold text-slate-900'>
									${priceUsd.toLocaleString()} USDT
								</p>
							</div>
							<Button
								type='submit'
								disabled={submitting || uploadingProof}
								className='h-10 px-5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs gap-1.5 cursor-pointer'>
								{submitting ? (
									<Loader2 size={14} className='animate-spin' />
								) : (
									<Wallet size={14} />
								)}
								{submitting ? "Submitting..." : "Submit Proof"}
							</Button>
						</div>
					</form>
				)}
			</div>
		</div>
	);
}
