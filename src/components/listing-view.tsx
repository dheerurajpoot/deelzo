"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
	Star,
	Share2,
	TrendingUp,
	TrendingDown,
	MessageCircle,
	Loader2,
	Copy,
	DollarSign,
	CheckCircle,
	XCircle,
	Clock,
	X,
	Phone,
	Verified,
	ArrowUpRight,
	FileText,
	Eye,
	Calendar,
	Users,
	Link as LinkIcon,
	MapPin,
	ShieldCheck,
	AlertTriangle,
	Layers,
	Maximize2,
	Lock,
	Gavel,
	Check,
	Award,
	Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { userContext } from "@/context/userContext";
import { bidService } from "@/services/bidService";
import { userService } from "@/services/userService";
import { sendNewBidEmail } from "@/app/actions/emailActions";
import { PHONE } from "@/lib/constant";

const sanitizeUrl = (url: string | undefined): string => {
	if (!url) return "";
	const sanitized = url.trim();
	if (/^https?:\/\//i.test(sanitized)) return sanitized;
	if (/^www\./i.test(sanitized)) return `https://${sanitized}`;
	return `https://${sanitized}`;
};

const fmt = (n: any) => Number(n || 0).toLocaleString();

function buildListingShareText(
	listing: any,
	includeGreeting = false,
	includeListingUrl = true
) {
	const listingUrl = typeof window !== "undefined" ? window.location.href : "";
	const m = listing.metrics || {};
	const d = listing.details || {};

	const lines = [
		includeGreeting ? `Hi, I'm interested in your listing on Deelzo:` : `Check out this verified listing on Deelzo:`,
		``,
		`*${listing.title}*`,
		listing.category ? `• Category: ${listing.category}` : "",
		listing.price != null ? `• Asking Price: $${fmt(listing.price)}` : "",
		m.followers ? `• Followers: ${fmt(m.followers)}` : "",
		m.age ? `• Age: ${m.age} months` : "",
		m.country ? `• Country: ${m.country}` : "",
		d.niche ? `• Niche: ${d.niche}` : "",
		d.monetization ? `• Monetization: ${d.monetization}` : "",
		includeGreeting && m.assetLink ? `• Asset URL: ${sanitizeUrl(m.assetLink)}` : "",
		includeListingUrl && listingUrl ? `• Listing Link: ${listingUrl}` : "",
		includeGreeting ? `` : "",
		includeGreeting ? `Please share more details so we can proceed.` : "",
	].filter((line, idx, arr) => {
		if (line !== "") return true;
		return idx > 0 && arr[idx - 1] !== "";
	});

	return { text: lines.join("\n"), url: listingUrl };
}

function openWhatsAppInquiry(phone: string, listing: any) {
	if (!phone || !listing?.title) {
		toast.error("WhatsApp number not available");
		return;
	}
	const cleanPhone = phone.replace(/\D/g, "");
	const { text } = buildListingShareText(listing, true);
	window.open(
		`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
		"_blank"
	);
}

async function shareListingDetails(listing: any) {
	if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
		const { text, url } = buildListingShareText(listing, false, false);
		try {
			await navigator.share({
				title: listing.title,
				text,
				url,
			});
			return;
		} catch (err: any) {
			if (err?.name === "AbortError") return;
		}
	}
	const { text } = buildListingShareText(listing, false, true);
	try {
		await navigator.clipboard.writeText(text);
		toast.success("Listing details & link copied to clipboard!");
	} catch {
		toast.error("Failed to copy listing details");
	}
}

function WatermarkShield({ onClick }: { onClick?: () => void }) {
	return (
		<div
			onClick={onClick}
			onContextMenu={(e) => e.preventDefault()}
			onDragStart={(e) => e.preventDefault()}
			className='absolute inset-0 z-10 flex items-center justify-center select-none pointer-events-auto overflow-hidden'
			style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}>
			<span className='-rotate-12 text-white/20 text-xs sm:text-sm font-bold uppercase tracking-[0.25em] drop-shadow-sm pointer-events-none'>
				Deelzo.com · Protected
			</span>
		</div>
	);
}

export function ListingHero({
	listing,
	onPreview,
}: {
	listing: any;
	onPreview: (url: string) => void;
}) {
	const allImages = [
		...(listing?.thumbnail ? [listing.thumbnail] : []),
		...((listing?.images as string[]) || []).filter(
			(img) => img && img !== listing?.thumbnail
		),
	];
	const [activeImg, setActiveImg] = useState<string>(allImages[0] || "");

	return (
		<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
			<div
				className='relative w-full h-52 sm:h-80 lg:h-[420px] bg-slate-100 flex items-center justify-center overflow-hidden group select-none'
				onContextMenu={(e) => e.preventDefault()}>
				{activeImg ? (
					<>
						<img
							src={activeImg}
							draggable={false}
							onContextMenu={(e) => e.preventDefault()}
							onDragStart={(e) => e.preventDefault()}
							alt={listing?.title || "Listing preview"}
							className='w-full h-full object-cover pointer-events-none select-none transition-transform duration-500 group-hover:scale-[1.02]'
							style={{ WebkitTouchCallout: "none" }}
						/>
						<WatermarkShield onClick={() => onPreview(activeImg)} />
						<button
							type='button'
							onClick={() => onPreview(activeImg)}
							className='absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-lg bg-[#0b1220]/80 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0b1220] transition cursor-pointer'>
							<Maximize2 size={13} />
							Expand
						</button>
					</>
				) : (
					<div className='text-center'>
						<TrendingUp size={48} className='text-slate-300 mx-auto mb-2' />
						<p className='text-sm text-slate-500 font-medium'>No preview image available</p>
					</div>
				)}
			</div>

			{allImages.length > 1 && (
				<div className='flex items-center gap-2 sm:gap-2.5 p-2.5 sm:p-3 border-t border-slate-100 overflow-x-auto bg-slate-50/60'>
					{allImages.map((img, idx) => (
						<button
							key={idx}
							type='button'
							onClick={() => setActiveImg(img)}
							className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${
								activeImg === img
									? "border-orange-500 ring-2 ring-orange-500/20"
									: "border-transparent opacity-70 hover:opacity-100"
							}`}>
							<img
								src={img}
								draggable={false}
								onContextMenu={(e) => e.preventDefault()}
								alt={`Thumbnail ${idx + 1}`}
								className='w-full h-full object-cover pointer-events-none select-none'
							/>
						</button>
					))}
				</div>
			)}
		</div>
	);
}

export function ListingMasonry({
	listing,
	onPreview,
}: {
	listing: any;
	onPreview: (url: string) => void;
}) {
	const gallery = ((listing?.images as string[]) || []).filter(
		(img) => img && img !== listing?.thumbnail
	);
	if (gallery.length === 0) return null;

	return (
		<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
			<div className='flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100'>
				<div className='flex items-center gap-2'>
					<Layers size={15} className='text-orange-600' />
					<h2 className='text-sm font-semibold text-slate-900'>
						Screenshots &amp; Proof ({gallery.length})
					</h2>
				</div>
				<span className='text-[11px] sm:text-xs text-slate-500'>Tap to inspect</span>
			</div>
			<div className='p-3.5 sm:p-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3'>
				{gallery.map((img, idx) => (
					<button
						key={idx}
						type='button'
						onClick={() => onPreview(img)}
						onContextMenu={(e) => e.preventDefault()}
						className='group relative aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-50 cursor-pointer select-none'>
						<img
							src={img}
							draggable={false}
							onDragStart={(e) => e.preventDefault()}
							alt={`Screenshot ${idx + 1}`}
							className='w-full h-full object-cover pointer-events-none select-none group-hover:scale-105 transition-transform duration-300'
						/>
						<WatermarkShield />
					</button>
				))}
			</div>
		</section>
	);
}

export function ListingGalleryWrapper({
	listing,
	children,
}: {
	listing: any;
	children: React.ReactNode;
}) {
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [privacyBlur, setPrivacyBlur] = useState(false);

	useEffect(() => {
		if (!previewUrl) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setPreviewUrl(null);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [previewUrl]);

	useEffect(() => {
		const triggerBlur = () => {
			setPrivacyBlur(true);
			setTimeout(() => setPrivacyBlur(false), 1800);
		};

		const onKeyDown = (e: KeyboardEvent) => {
			const key = e.key.toLowerCase();
			if (
				e.key === "PrintScreen" ||
				((e.ctrlKey || e.metaKey) && ["s", "p", "u"].includes(key)) ||
				((e.ctrlKey || e.metaKey) && e.shiftKey && ["s", "3", "4", "5"].includes(key))
			) {
				e.preventDefault();
				triggerBlur();
				if (e.key === "PrintScreen" && navigator.clipboard?.writeText) {
					navigator.clipboard.writeText("").catch(() => {});
				}
				toast.error("Screenshots, printing, and saving are disabled on listing pages.");
			}
		};

		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	return (
		<div
			className={`listing-protected-root select-none transition-all duration-150 ${
				privacyBlur ? "blur-xl opacity-20" : ""
			}`}
			style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
			onContextMenu={(e) => e.preventDefault()}
			onDragStart={(e) => e.preventDefault()}>
			<style jsx global>{`
				@media print {
					body {
						display: none !important;
					}
				}
			`}</style>
			<ListingHero listing={listing} onPreview={setPreviewUrl} />
			{children}
			<ListingMasonry listing={listing} onPreview={setPreviewUrl} />

			{previewUrl && (
				<div
					className='fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 select-none'
					onContextMenu={(e) => e.preventDefault()}
					onClick={() => setPreviewUrl(null)}>
					<button
						type='button'
						onClick={(e) => {
							e.stopPropagation();
							setPreviewUrl(null);
						}}
						className='absolute top-4 right-4 z-20 text-slate-900 bg-white hover:bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold shadow-xl flex items-center gap-1.5 cursor-pointer'>
						<X size={15} />
						Close
					</button>
					<div
						className='relative max-w-[95vw] max-h-[85vh] flex items-center justify-center'
						onClick={(e) => e.stopPropagation()}>
						<img
							src={previewUrl}
							draggable={false}
							onContextMenu={(e) => e.preventDefault()}
							onDragStart={(e) => e.preventDefault()}
							alt='Preview'
							className='max-w-[95vw] max-h-[85vh] object-contain shadow-2xl rounded-lg pointer-events-none select-none'
						/>
						<WatermarkShield />
					</div>
				</div>
			)}
		</div>
	);
}

export function ListingSidebar({ listing: initialListing }: { listing: any }) {
	const { user } = userContext();
	const router = useRouter();
	const [listing, setListing] = useState(initialListing);
	const [bidAmount, setBidAmount] = useState(
		(initialListing?.minBidAmount || initialListing?.price)?.toString() || ""
	);
	const [bidMessage, setBidMessage] = useState("");
	const [submittingBid, setSubmittingBid] = useState(false);
	const [updatingBidId, setUpdatingBidId] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		if (!initialListing?._id) return;
		bidService
			.getListingBids(initialListing._id)
			.then((fetched) => {
				if (!cancelled && Array.isArray(fetched)) {
					setListing((prev: any) => ({ ...prev, bids: fetched }));
				}
			})
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [initialListing?._id]);

	const handleContactSeller = (phone: string) => openWhatsAppInquiry(phone, listing);

	const handleCopyLink = () => shareListingDetails(listing);

	const sellerId = typeof listing.seller === "string" ? listing.seller : listing.seller?._id;
	const isOwner = Boolean(user?._id && sellerId && user._id === sellerId);
	const isSellerOrAdmin = Boolean(isOwner || user?.role === "admin");
	const minRequired = Number(
		listing?.minBidAmount || Math.max(1, Math.round((Number(listing?.price) || 0) * 0.5)) || 1
	);
	const bidsList: any[] = Array.isArray(listing.bids) ? listing.bids : [];
	const highestBidAmount = bidsList.reduce(
		(max, b) => (Number(b.amount) > max ? Number(b.amount) : max),
		0
	);

	const handlePlaceBid = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!user) {
			router.push(`/login?redirect=${encodeURIComponent(`/marketplace/${listing.slug || listing._id}`)}`);
			return;
		}
		if (isOwner) {
			toast.error("You cannot place a bid on your own listing");
			return;
		}

		const numericBid = Number.parseFloat(bidAmount);
		if (!bidAmount || Number.isNaN(numericBid) || numericBid < minRequired) {
			toast.error(`Offer amount must be at least $${minRequired.toLocaleString()}`);
			return;
		}

		setSubmittingBid(true);
		try {
			if (!listing?._id) throw new Error("Listing not loaded");

			const savedBid = await bidService.placeBid({
				listing: listing._id,
				sellerId: sellerId || "",
				bidder: user._id,
				bidderName: user.name || "Member",
				amount: numericBid,
				message: bidMessage.trim(),
				status: "pending",
			});

			// Email the seller with bidding details (non-blocking)
			(async () => {
				try {
					let sellerEmail = listing.seller?.email || "";
					if (!sellerEmail && sellerId) {
						const sellerRecord = await userService.getUser(sellerId);
						sellerEmail = sellerRecord?.email || "";
					}
					if (sellerEmail) {
						await sendNewBidEmail({
							sellerEmail,
							listingId: listing._id,
							listingSlug: listing.slug,
							listingTitle: listing.title,
							askingPrice: listing.price,
							bidAmount: numericBid,
							bidderName: user.name || "Deelzo Buyer",
							bidderEmail: user.email || "",
							bidderPhone: user.phone || "",
							message: bidMessage.trim(),
						});
					}
				} catch (mailErr) {
					console.error("Failed to notify seller by email:", mailErr);
				}
			})();

			const populatedBid = {
				...savedBid,
				bidder: {
					_id: user._id,
					name: user.name || "Member",
					phone: user.phone,
				},
			};

			setListing((prev: any) => ({
				...prev,
				bids: [populatedBid, ...(prev.bids || [])],
			}));
			setBidAmount(String(numericBid));
			setBidMessage("");
			toast.success("Offer submitted successfully!");
		} catch (error) {
			console.error("Failed to place bid:", error);
			toast.error("Failed to submit offer. Please try again.");
		} finally {
			setSubmittingBid(false);
		}
	};

	const handleUpdateBidStatus = async (bidId: string, status: "accepted" | "rejected") => {
		setUpdatingBidId(bidId);
		try {
			await bidService.updateBidStatus(bidId, status);
			setListing((prev: any) => ({
				...prev,
				bids: (prev.bids || []).map((b: any) =>
					b._id === bidId ? { ...b, status } : b
				),
			}));
			toast.success(`Offer ${status}`);
		} catch (err) {
			console.error("Failed to update bid status:", err);
			toast.error("Failed to update offer status");
		} finally {
			setUpdatingBidId(null);
		}
	};

	const multiple =
		listing.metrics?.monthlyRevenue > 0 && listing.price
			? (listing.price / (listing.metrics.monthlyRevenue * 12)).toFixed(1)
			: null;

	return (
		<div className='space-y-5'>
			{/* Price & Primary Actions (Desktop) */}
			<div className='hidden lg:block rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
				<div className='bg-[#0b1220] text-white p-5 relative overflow-hidden'>
					<div className='pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-orange-500/20 blur-2xl' />
					<div className='relative flex items-center justify-between'>
						<span className='text-xs font-medium uppercase tracking-wider text-slate-400'>
							Asking Price
						</span>
						{multiple && (
							<span className='rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-orange-300'>
								{multiple}x Annual Rev
							</span>
						)}
					</div>
					<p className='relative mt-1.5 text-4xl font-semibold tracking-tight'>
						${fmt(listing.price)}
					</p>
				</div>

				<div className='p-5 space-y-3'>
					{listing.status === "sold" ? (
						<div className='rounded-lg bg-rose-50 border border-rose-200 p-4 text-center'>
							<XCircle className='h-8 w-8 text-rose-500 mx-auto mb-1.5' />
							<p className='text-sm font-semibold text-rose-800'>
								This Asset Has Been Sold
							</p>
						</div>
					) : (
						<>
							<Link href={`/marketplace/${listing.slug || listing._id}/checkout`} className='block'>
								<Button className='w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-semibold gap-2 cursor-pointer'>
									<Wallet size={17} />
									Buy Now with USDT
								</Button>
							</Link>

							<Button
								onClick={() => handleContactSeller(listing.seller?.phone || "")}
								className='w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-medium gap-2 cursor-pointer'>
								<MessageCircle size={17} />
								Contact Seller on WhatsApp
							</Button>

							<div className='grid grid-cols-2 gap-2'>
								<Button
									variant='outline'
									onClick={() => handleContactSeller(PHONE)}
									className='h-10 border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer'>
									<MessageCircle size={15} className='text-orange-600' />
									Contact Admin
								</Button>
								<Button
									variant='outline'
									onClick={handleCopyLink}
									className='h-10 border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer'>
									<Share2 size={15} className='text-slate-500' />
									Share
								</Button>
							</div>
						</>
					)}

					<div className='pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500'>
						<ShieldCheck size={15} className='text-emerald-600 shrink-0' />
						<span>Verified handover &amp; escrow support available via Deelzo.</span>
					</div>
				</div>
			</div>

			{/* Place a Bid / Make an Offer */}
			{listing.allowBidding !== false && (
				<div
					id='listing-bidding-section'
					className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden scroll-mt-24'>
					<div className='px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/60'>
						<div className='flex items-center gap-2'>
							<Gavel size={16} className='text-orange-600' />
							<h3 className='text-sm font-semibold text-slate-900'>Make an Offer</h3>
						</div>
						<div className='flex items-center gap-1.5'>
							{highestBidAmount > 0 && (
								<span className='rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700'>
									Top: ${fmt(highestBidAmount)}
								</span>
							)}
							<span className='rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[11px] font-semibold text-orange-700'>
								{bidsList.length} {bidsList.length === 1 ? "offer" : "offers"}
							</span>
						</div>
					</div>
					<form onSubmit={handlePlaceBid} className='p-4 sm:p-5 space-y-3.5'>
						<div>
							<div className='flex items-center justify-between mb-1.5'>
								<Label htmlFor='bidAmount' className='text-xs font-medium text-slate-700'>
									Offer Amount (USD)
								</Label>
								<span className='text-[11px] text-slate-500'>
									Min: ${fmt(minRequired)}
								</span>
							</div>
							<Input
								id='bidAmount'
								type='number'
								min={minRequired}
								value={bidAmount}
								onChange={(e) => setBidAmount(e.target.value)}
								className='h-10 bg-white border-slate-200 text-slate-900 font-semibold'
								required
							/>
							{listing.price > 0 && (
								<div className='mt-2 flex flex-wrap gap-1.5'>
									{[
										{ label: `Min $${fmt(minRequired)}`, val: minRequired },
										{ label: `Ask $${fmt(listing.price)}`, val: Number(listing.price) },
										{
											label: `+10% $${fmt(Math.round(Number(listing.price) * 1.1))}`,
											val: Math.round(Number(listing.price) * 1.1),
										},
									].map((preset) => (
										<button
											key={preset.label}
											type='button'
											onClick={() => setBidAmount(String(preset.val))}
											className='rounded-md border border-slate-200 bg-slate-50 hover:border-orange-300 hover:bg-orange-50 px-2 py-1 text-[11px] font-medium text-slate-700 transition cursor-pointer'>
											{preset.label}
										</button>
									))}
								</div>
							)}
						</div>

						<div>
							<Label htmlFor='bidMessage' className='text-xs font-medium text-slate-700 mb-1.5 block'>
								Message to Seller (Optional)
							</Label>
							<textarea
								id='bidMessage'
								value={bidMessage}
								onChange={(e) => setBidMessage(e.target.value)}
								placeholder='Share your timeline, escrow preference, or questions...'
								className='w-full p-2.5 bg-white border border-slate-200 text-slate-900 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none'
								rows={2}
							/>
						</div>

						{isOwner ? (
							<div className='rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-center text-xs text-slate-500 font-medium'>
								You are the seller of this listing.
							</div>
						) : (
							<Button
								type='submit'
								disabled={listing.status === "sold" || submittingBid}
								className='w-full h-10 bg-orange-600 hover:bg-orange-700 text-white font-semibold gap-2 cursor-pointer disabled:opacity-50'>
								{submittingBid ? (
									<>
										<Loader2 size={16} className='animate-spin' />
										Submitting Offer...
									</>
								) : listing.status === "sold" ? (
									"Bidding Closed (Sold)"
								) : (
									<>
										<Gavel size={15} />
										Submit Offer
									</>
								)}
							</Button>
						)}
					</form>
				</div>
			)}

			{/* Recent Bids */}
			{bidsList.length > 0 && (
				<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
					<div className='px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between'>
						<div className='flex items-center gap-2'>
							<TrendingDown size={16} className='text-orange-600' />
							<h3 className='text-sm font-semibold text-slate-900'>
								Recent Offers ({bidsList.length})
							</h3>
						</div>
						{highestBidAmount > 0 && (
							<span className='text-[11px] font-semibold text-emerald-700'>
								High: ${fmt(highestBidAmount)}
							</span>
						)}
					</div>
					<div className='divide-y divide-slate-100 max-h-80 overflow-y-auto'>
						{bidsList.map((bid: any) => {
							const isHighest = Number(bid.amount) === highestBidAmount && highestBidAmount > 0;
							const bidStatus = bid.status || "pending";
							return (
								<div key={bid._id} className='p-3.5 sm:p-4 hover:bg-slate-50/70 transition-colors'>
									<div className='flex items-start justify-between gap-3'>
										<div className='min-w-0'>
											<div className='flex flex-wrap items-center gap-1.5'>
												<p className='font-semibold text-slate-900 text-sm truncate'>
													{bid.bidder?.name || bid.bidderName || "Member"}
												</p>
												{isHighest && (
													<span className='inline-flex items-center gap-0.5 rounded-full bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700'>
														<Award size={10} /> Highest
													</span>
												)}
												<span
													className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
														bidStatus === "accepted"
															? "bg-emerald-50 text-emerald-700 border border-emerald-200"
															: bidStatus === "rejected"
															? "bg-rose-50 text-rose-700 border border-rose-200"
															: "bg-slate-100 text-slate-600"
													}`}>
													{bidStatus}
												</span>
											</div>
											{isSellerOrAdmin && bid.bidder?.phone && bid.bidder.phone !== "Hidden" && (
												<div className='flex items-center gap-1.5 mt-0.5 text-xs text-slate-500'>
													<Phone size={11} />
													<span>{bid.bidder.phone}</span>
													<button
														type='button'
														onClick={() => {
															navigator.clipboard.writeText(bid.bidder?.phone || "");
															toast.success("Phone number copied");
														}}
														className='p-0.5 hover:bg-slate-200 rounded cursor-pointer'>
														<Copy size={11} />
													</button>
												</div>
											)}
											<p className='text-[11px] text-slate-400 mt-1 flex items-center gap-1'>
												<Clock size={11} />
												{new Date(bid.createdAt).toLocaleDateString()}
											</p>
										</div>
										<div className='text-right shrink-0'>
											<p className='font-bold text-slate-900 text-base'>
												${fmt(bid.amount)}
											</p>
											{bid.amount > listing.price && (
												<p className='text-[11px] text-emerald-600 font-medium'>
													+${fmt(bid.amount - listing.price)} above ask
												</p>
											)}
										</div>
									</div>
									{bid.message && (
										<p className='mt-2 text-xs text-slate-600 bg-slate-50 rounded-md p-2 border border-slate-100'>
											&ldquo;{bid.message}&rdquo;
										</p>
									)}
									{isSellerOrAdmin && bidStatus === "pending" && (
										<div className='mt-2.5 flex items-center gap-2'>
											<button
												type='button'
												disabled={updatingBidId === bid._id}
												onClick={() => handleUpdateBidStatus(bid._id, "accepted")}
												className='inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50'>
												<Check size={11} /> Accept
											</button>
											<button
												type='button'
												disabled={updatingBidId === bid._id}
												onClick={() => handleUpdateBidStatus(bid._id, "rejected")}
												className='inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50'>
												<X size={11} /> Decline
											</button>
										</div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Seller Card */}
			<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
				<div className='px-5 py-3.5 border-b border-slate-100 flex items-center gap-2'>
					<Users size={16} className='text-orange-600' />
					<h3 className='text-sm font-semibold text-slate-900'>Seller</h3>
				</div>
				<div className='p-5 space-y-4'>
					<div className='flex items-center gap-3.5'>
						<div className='relative shrink-0'>
							<div className='w-12 h-12 rounded-full bg-[#0b1220] text-white flex items-center justify-center font-semibold text-lg'>
								{listing.seller?.name?.charAt(0).toUpperCase() || "S"}
							</div>
							{listing.seller?.verified && (
								<span className='absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center'>
									<CheckCircle size={11} className='text-white' />
								</span>
							)}
						</div>
						<div className='min-w-0 flex-1'>
							<div className='flex items-center gap-1.5 flex-wrap'>
								<p className='font-semibold text-slate-900 text-sm truncate'>
									{listing.seller?.name || "Unknown Seller"}
								</p>
								{listing.seller?.verified && (
									<span className='rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 px-2 py-0.5 text-[10px] font-medium'>
										Verified
									</span>
								)}
								{listing.seller?.role === "admin" && (
									<span className='inline-flex items-center gap-0.5 rounded-full bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 px-2 py-0.5 text-[10px] font-medium'>
										<Verified size={10} />
										Admin
									</span>
								)}
							</div>
							<div className='flex items-center gap-1.5 mt-1'>
								<div className='flex items-center gap-0.5'>
									{[...Array(5)].map((_, i) => (
										<Star
											key={i}
											size={12}
											className={
												i < Math.floor(listing.seller?.rating || 0)
													? "fill-amber-400 text-amber-400"
													: "text-slate-200"
											}
										/>
									))}
								</div>
								<span className='text-xs text-slate-500 font-medium'>
									{(listing.seller?.rating || 0).toFixed(1)}
								</span>
							</div>
						</div>
					</div>

					<div className='grid grid-cols-2 gap-2.5'>
						<div className='rounded-lg bg-slate-50 border border-slate-100 p-3'>
							<p className='text-[11px] text-slate-500'>Total Sales</p>
							<p className='font-semibold text-slate-900 text-sm mt-0.5'>
								${fmt(listing.seller?.totalSales)}
							</p>
						</div>
						<div className='rounded-lg bg-slate-50 border border-slate-100 p-3'>
							<p className='text-[11px] text-slate-500'>Listings</p>
							<p className='font-semibold text-slate-900 text-sm mt-0.5'>
								{listing.seller?.listings?.length || 0}
							</p>
						</div>
					</div>

					{listing.seller?._id && (
						<Link href={`/profile/${listing.seller._id}`} className='block'>
							<Button
								variant='outline'
								className='w-full h-9 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium gap-1.5 cursor-pointer'>
								View Seller Profile
								<ArrowUpRight size={14} />
							</Button>
						</Link>
					)}
				</div>
			</div>

			{/* Listing Activity Stats */}
			<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
				<div className='px-5 py-3.5 border-b border-slate-100 flex items-center gap-2'>
					<FileText size={16} className='text-orange-600' />
					<h3 className='text-sm font-semibold text-slate-900'>Listing Activity</h3>
				</div>
				<div className='divide-y divide-slate-100 text-sm'>
					<div className='flex items-center justify-between px-5 py-3'>
						<span className='text-slate-500 flex items-center gap-2'>
							<Eye size={14} /> Views
						</span>
						<span className='font-semibold text-slate-900'>{fmt(listing.views)}</span>
					</div>
					<div className='flex items-center justify-between px-5 py-3'>
						<span className='text-slate-500 flex items-center gap-2'>
							<Calendar size={14} /> Listed On
						</span>
						<span className='font-semibold text-slate-900'>
							{listing.createdAt
								? new Date(listing.createdAt).toLocaleDateString()
								: "N/A"}
						</span>
					</div>
					{listing.bids && listing.bids.length > 0 && (
						<div className='flex items-center justify-between px-5 py-3'>
							<span className='text-slate-500 flex items-center gap-2'>
								<MessageCircle size={14} /> Offers Received
							</span>
							<span className='font-semibold text-slate-900'>{listing.bids.length}</span>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

export function ListingMobilePrice({ listing }: { listing: any }) {
	const handleContactSeller = (phone: string) => openWhatsAppInquiry(phone, listing);

	return (
		<div className='block lg:hidden rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
			<div className='bg-[#0b1220] text-white px-4 py-3.5 flex items-center justify-between gap-3'>
				<div>
					<p className='text-[11px] font-medium uppercase tracking-wider text-slate-400'>
						Asking Price
					</p>
					<p className='text-2xl font-semibold mt-0.5'>${fmt(listing.price)}</p>
				</div>
				<span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-medium text-emerald-300 shrink-0'>
					<ShieldCheck size={12} />
					Escrow
				</span>
			</div>
			<div className='p-3.5 space-y-2'>
				{listing.status === "sold" ? (
					<div className='rounded-lg bg-rose-50 border border-rose-200 p-3 text-center'>
						<p className='text-sm font-semibold text-rose-800'>Out Of Stock / Sold</p>
					</div>
				) : (
					<>
						<div className='grid grid-cols-2 gap-2'>
							<Link href={`/marketplace/${listing.slug || listing._id}/checkout`} className='block'>
								<Button className='w-full h-10 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs gap-1.5 cursor-pointer'>
									<Wallet size={15} />
									Buy with USDT
								</Button>
							</Link>
							<Button
								onClick={() => handleContactSeller(listing.seller?.phone || "")}
								className='w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs gap-1.5 cursor-pointer'>
								<MessageCircle size={15} />
								WhatsApp Seller
							</Button>
						</div>
						<div className='grid grid-cols-3 gap-2'>
							{listing.allowBidding !== false && (
								<Button
									variant='outline'
									onClick={() =>
										document
											.getElementById("listing-bidding-section")
											?.scrollIntoView({ behavior: "smooth" })
									}
									className='h-9 border-orange-200 bg-orange-50/70 text-orange-700 hover:bg-orange-100 gap-1 text-xs font-semibold cursor-pointer px-2'>
									<Gavel size={13} />
									Make Offer
								</Button>
							)}
							<Button
								variant='outline'
								onClick={() => handleContactSeller(PHONE)}
								className='h-9 border-slate-200 text-slate-700 gap-1 text-xs cursor-pointer px-2'>
								<MessageCircle size={13} className='text-orange-600' />
								Admin
							</Button>
							<Button
								variant='outline'
								onClick={() => shareListingDetails(listing)}
								className='h-9 border-slate-200 text-slate-700 gap-1 text-xs cursor-pointer px-2'>
								<Share2 size={13} />
								Share
							</Button>
						</div>
					</>
				)}
			</div>
		</div>
	);
}

export function ListingInfo({
	listing,
	isRegistered = false,
}: {
	listing: any;
	isRegistered?: boolean;
}) {
	const { user } = userContext();
	const canViewUrl = Boolean((isRegistered || user) && listing.metrics?.assetLink);
	const showLockedUrl = Boolean(listing.hasAssetLink && !canViewUrl);
	const redirectPath = encodeURIComponent(`/marketplace/${listing.slug || listing._id}`);

	const m = listing.metrics || {};
	const d = listing.details || {};
	const annualRevenue = m.monthlyRevenue > 0 ? m.monthlyRevenue * 12 : null;
	const multiple =
		m.monthlyRevenue > 0 && listing.price
			? (listing.price / (m.monthlyRevenue * 12)).toFixed(1)
			: null;

	const kpis = [
		m.monthlyRevenue >= 0 && {
			label: "Monthly Revenue",
			value: `$${fmt(m.monthlyRevenue)}`,
			highlight: true,
		},
		annualRevenue !== null && {
			label: "Annualized Revenue",
			value: `$${fmt(annualRevenue)}`,
		},
		multiple && {
			label: "Revenue Multiple",
			value: `${multiple}x`,
		},
		m.monthlyTraffic && {
			label: "Monthly Traffic",
			value: fmt(m.monthlyTraffic),
		},
		m.followers && {
			label: "Followers / Subscribers",
			value: fmt(m.followers),
		},
		m.age && {
			label: "Asset Age",
			value: `${m.age} months`,
		},
		m.country && {
			label: "Primary Country",
			value: m.country,
		},
	].filter(Boolean) as { label: string; value: string; highlight?: boolean }[];

	const detailRows = [
		{ label: "Niche / Industry", value: d.niche },
		{ label: "Monetization", value: d.monetization },
		{ label: "Traffic Source", value: d.trafficSource },
		{ label: "Growth Potential", value: d.growthPotential },
		{ label: "Payment Received", value: d.paymentReceived },
		{ label: "Ad Manager", value: d.adManager },
		{ label: "Domain Provider", value: d.domainProvider },
		{ label: "Domain Expiry", value: d.domainExpiry },
		{ label: "Platform / Tech", value: d.platform },
	].filter((row) => Boolean(row.value));

	return (
		<div className='space-y-4 sm:space-y-6'>
			{/* Key Metrics */}
			{kpis.length > 0 && (
				<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
					<div className='px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2'>
						<h2 className='text-sm font-semibold text-slate-900'>
							Financial &amp; Performance Metrics
						</h2>
						{canViewUrl ? (
							<a
								href={sanitizeUrl(m.assetLink)}
								target='_blank'
								rel='noopener noreferrer'
								className='inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700 shrink-0'>
								Visit Live Asset
								<ArrowUpRight size={13} />
							</a>
						) : showLockedUrl ? (
							<span className='inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 shrink-0'>
								<Lock size={12} className='text-orange-500' />
								URL hidden
							</span>
						) : null}
					</div>
					<div className='p-3.5 sm:p-5'>
						<div className='grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3'>
							{kpis.map((kpi) => (
								<div
									key={kpi.label}
									className={`rounded-lg border p-2.5 sm:p-3.5 ${
										kpi.highlight
											? "bg-emerald-50/70 border-emerald-200"
											: "bg-slate-50/80 border-slate-100"
									}`}>
									<p className='text-[11px] font-medium text-slate-500 truncate'>
										{kpi.label}
									</p>
									<p
										className={`mt-0.5 sm:mt-1 text-base sm:text-lg md:text-xl font-semibold truncate ${
											kpi.highlight ? "text-emerald-700" : "text-slate-900"
										}`}>
										{kpi.value}
									</p>
								</div>
							))}
						</div>

						{canViewUrl ? (
							<div className='mt-3 flex items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50/60 px-4 py-2.5'>
								<div className='flex items-center gap-2 min-w-0'>
									<LinkIcon size={14} className='text-sky-600 shrink-0' />
									<span className='text-xs text-slate-700 font-medium truncate'>
										{m.assetLink}
									</span>
								</div>
								<div className='flex items-center gap-2 shrink-0'>
									<button
										type='button'
										onClick={() => {
											navigator.clipboard.writeText(sanitizeUrl(m.assetLink));
											toast.success("Asset URL copied");
										}}
										className='text-slate-500 hover:text-sky-700 cursor-pointer'
										title='Copy URL'>
										<Copy size={13} />
									</button>
									<a
										href={sanitizeUrl(m.assetLink)}
										target='_blank'
										rel='noopener noreferrer'
										className='text-xs font-semibold text-sky-700 hover:underline inline-flex items-center gap-1'>
										Open <ArrowUpRight size={12} />
									</a>
								</div>
							</div>
						) : showLockedUrl ? (
							<div className='mt-3 rounded-xl border border-orange-200 bg-[#fdf8f1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
								<div className='flex items-start gap-3 min-w-0'>
									<div className='w-9 h-9 rounded-lg bg-[#0b1220] text-orange-400 flex items-center justify-center shrink-0'>
										<Lock size={16} />
									</div>
									<div className='min-w-0'>
										<p className='text-xs font-semibold text-[#0b1220]'>
											Listing URL is Protected
										</p>
										<p className='text-xs font-mono text-slate-400 select-none blur-[3px] mt-0.5'>
											https://verified-asset-domain.com
										</p>
										<p className='text-[11px] text-slate-500 mt-0.5'>
											Sign in or create a free account to inspect the live asset URL.
										</p>
									</div>
								</div>
								<div className='flex items-center gap-2 shrink-0'>
									<Link href={`/login?redirect=${redirectPath}`}>
										<Button
											variant='outline'
											size='sm'
											className='h-8 px-3 border-slate-300 text-slate-800 hover:bg-white text-xs font-semibold cursor-pointer'>
											Sign In
										</Button>
									</Link>
									<Link href={`/signup?redirect=${redirectPath}`}>
										<Button
											size='sm'
											className='h-8 px-3 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer'>
											Sign Up Free
										</Button>
									</Link>
								</div>
							</div>
						) : null}
					</div>
				</section>
			)}

			{/* Overview / Description */}
			<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
				<div className='px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100'>
					<h2 className='text-sm font-semibold text-slate-900'>About This Asset</h2>
				</div>
				<div className='p-3.5 sm:p-5'>
					<p className='text-slate-600 leading-relaxed text-[13px] sm:text-sm md:text-base whitespace-pre-line'>
						{listing.description}
					</p>
				</div>
			</section>

			{/* Specifications Table - 2 Columns on Mobile & Desktop */}
			{(detailRows.length > 0 || d.issue) && (
				<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
					<div className='px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100'>
						<h2 className='text-sm font-semibold text-slate-900'>
							Asset Specifications &amp; Details
						</h2>
					</div>
					{detailRows.length > 0 && (
						<div className='p-3.5 sm:p-5 grid grid-cols-2 gap-2.5 sm:gap-3'>
							{detailRows.map((row) => (
								<div
									key={row.label}
									className='rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 sm:p-3 min-w-0'>
									<p className='text-[11px] font-medium text-slate-500 truncate'>
										{row.label}
									</p>
									<p className='mt-0.5 text-xs sm:text-sm font-semibold text-slate-900 break-words'>
										{row.value}
									</p>
								</div>
							))}
						</div>
					)}
					{d.issue && (
						<div className='mx-3.5 mb-3.5 sm:mx-5 sm:mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 sm:p-4 flex items-start gap-2.5 sm:gap-3'>
							<AlertTriangle size={15} className='text-amber-600 shrink-0 mt-0.5' />
							<div>
								<p className='text-[11px] sm:text-xs font-semibold text-amber-800 uppercase tracking-wide'>
									Known Issues / Notes
								</p>
								<p className='text-xs sm:text-sm text-amber-900 mt-0.5 sm:mt-1'>{d.issue}</p>
							</div>
						</div>
					)}
				</section>
			)}
		</div>
	);
}
