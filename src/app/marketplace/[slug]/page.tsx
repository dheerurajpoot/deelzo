import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { listingService } from "@/services/listingService";
import { bidService } from "@/services/bidService";
import { auth as adminAuth } from "@/lib/firebaseAdmin";
import { BASE_URL } from "@/lib/constant";
import Link from "next/link";
import {
	ChevronRight,
	Star,
	Eye,
	Calendar,
	MapPin,
	ShieldCheck,
	ArrowLeft,
	ArrowRight,
	TrendingUp,
} from "lucide-react";
import {
	ListingGalleryWrapper,
	ListingSidebar,
	ListingMobilePrice,
	ListingInfo,
} from "@/components/listing-view";

async function getListing(slug: string) {
	const listing = await listingService.getListing(slug);
	if (!listing) return null;

	const bids = await bidService.getListingBids(listing._id);
	listing.bids = bids;
	return listing;
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const listing = await getListing(slug);

	if (!listing) {
		return { title: "Listing Not Found" };
	}

	const priceText = listing.price ? `$${Number(listing.price).toLocaleString()}` : "";
	const revText =
		listing.metrics?.monthlyRevenue != null
			? `$${Number(listing.metrics.monthlyRevenue).toLocaleString()}/mo revenue`
			: "";
	const rawDesc = (listing.description || "")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, 140);
	const desc =
		[priceText && `Price: ${priceText}`, revText, rawDesc]
			.filter(Boolean)
			.join(" · ")
			.slice(0, 160) || "Check out this verified digital asset on Deelzo.com";

	const ogParams = new URLSearchParams({
		title: listing.title || "Digital Asset",
		subtitle: rawDesc || "Verified digital business with transparent metrics & escrow.",
		badge: listing.category || "Marketplace",
		price: priceText,
		meta: revText
			? `${revText} • Escrow Protected`
			: "Verified Listing • Escrow Protected",
	});
	if (listing.thumbnail && /^https:\/\//i.test(listing.thumbnail)) {
		ogParams.set("img", listing.thumbnail);
	}
	const canonicalUrl = `${BASE_URL}/marketplace/${listing.slug || listing._id}`;
	const ogImage = `${BASE_URL}/api/og?${ogParams.toString()}`;

	return {
		title: `${listing.title}${priceText ? ` (${priceText})` : ""} | Deelzo Marketplace`,
		description: desc,
		alternates: {
			canonical: canonicalUrl,
		},
		openGraph: {
			type: "website",
			siteName: "Deelzo",
			url: canonicalUrl,
			title: `${listing.title}${priceText ? ` — ${priceText}` : ""}`,
			description: desc,
			images: [{ url: ogImage, width: 1200, height: 630, alt: listing.title }],
		},
		twitter: {
			card: "summary_large_image",
			title: `${listing.title}${priceText ? ` — ${priceText}` : ""}`,
			description: desc,
			images: [ogImage],
		},
	};
}

export default async function ListingPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const listing = await getListing(slug);

	if (!listing) {
		notFound();
	}

	// Server-side auth check so assetLink is never leaked to unauthenticated visitors
	let isRegisteredUser = false;
	try {
		const cookieStore = await cookies();
		const token = cookieStore.get("token")?.value;
		if (token) {
			await adminAuth.verifyIdToken(token);
			isRegisteredUser = true;
		}
	} catch {
		isRegisteredUser = false;
	}

	const hasAssetLink = Boolean(listing.metrics?.assetLink);
	const safeListing = isRegisteredUser
		? { ...listing, hasAssetLink }
		: {
				...listing,
				hasAssetLink,
				metrics: {
					...(listing.metrics || {}),
					assetLink: "",
				},
		  };

	// Non-blocking view increment so SSR TTFB stays fast
	listingService
		.updateListing(listing._id, { views: (listing.views || 0) + 1 })
		.catch((e) => console.error("Failed to increment views", e));

	// Fetch latest active listings (excluding current listing)
	let latestListings: any[] = [];
	try {
		const res = await listingService.getListings({
			status: "active",
			limit: 8,
		});
		latestListings = (res.listings || [])
			.filter((item: any) => item._id !== listing._id)
			.slice(0, 4);
	} catch (e) {
		console.error("Failed to fetch latest listings", e);
	}

	const sold = listing.status === "sold";
	const multiple =
		listing.metrics?.monthlyRevenue > 0 && listing.price
			? (listing.price / (listing.metrics.monthlyRevenue * 12)).toFixed(1)
			: null;

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-24 md:pb-12'>
			{/* Dark Navy Hero Header */}
			<section className='bg-[#0b1220] text-white border-b border-white/10'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8'>
					{/* Top Bar: Single-line Breadcrumb + Compact Back Button */}
					<div className='flex items-center justify-between gap-2 mb-3 sm:mb-4'>
						<nav className='flex items-center text-[11px] sm:text-xs md:text-sm text-slate-400 gap-1 sm:gap-1.5 min-w-0 flex-1'>
							<Link
								href='/'
								className='hover:text-white transition-colors whitespace-nowrap shrink-0'>
								Home
							</Link>
							<ChevronRight
								size={13}
								className='text-slate-600 shrink-0'
							/>
							<Link
								href='/marketplace'
								className='hover:text-white transition-colors whitespace-nowrap shrink-0'>
								Marketplace
							</Link>
							<ChevronRight
								size={13}
								className='text-slate-600 shrink-0'
							/>
							<span className='text-slate-200 font-medium truncate min-w-0'>
								{listing.title}
							</span>
						</nav>
						<Link
							href='/marketplace'
							className='inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 sm:px-3 sm:py-1.5 transition-colors shrink-0 whitespace-nowrap'>
							<ArrowLeft size={12} />
							<span className='sm:hidden'>Back</span>
							<span className='hidden sm:inline'>
								Back to Marketplace
							</span>
						</Link>
					</div>

					{/* Title & Badges */}
					<div className='flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2.5 sm:mb-3'>
						{listing.category && (
							<span className='rounded-md bg-white/10 border border-white/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-medium text-sky-300'>
								{listing.category}
							</span>
						)}
						<span
							className={`rounded-md px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-semibold capitalize ${
								sold
									? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
									: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
							}`}>
							{sold ? "Sold" : "Available"}
						</span>
						{listing.featured && (
							<span className='inline-flex items-center gap-1 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-semibold'>
								<Star size={11} fill='currentColor' />
								Featured
							</span>
						)}
						{multiple && (
							<span className='rounded-md bg-white/5 border border-white/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-medium text-slate-300'>
								{multiple}x Annual Revenue
							</span>
						)}
					</div>

					<h1 className='text-xl sm:text-2xl md:text-4xl font-semibold tracking-tight text-white max-w-4xl leading-snug sm:leading-tight'>
						{listing.title}
					</h1>

					{/* Quick Meta Strip */}
					<div className='mt-3 sm:mt-4 flex flex-wrap items-center gap-x-3.5 sm:gap-x-6 gap-y-1.5 text-[11px] sm:text-xs md:text-sm text-slate-400'>
						{listing.metrics?.country && (
							<span className='inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap'>
								<MapPin size={13} className='text-orange-400 shrink-0' />
								{listing.metrics.country}
							</span>
						)}
						<span className='inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap'>
							<Eye size={13} className='text-sky-400 shrink-0' />
							{(listing.views || 0).toLocaleString()} views
						</span>
						{listing.createdAt && (
							<span className='inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap'>
								<Calendar size={13} className='text-slate-400 shrink-0' />
								Listed {new Date(listing.createdAt).toLocaleDateString()}
							</span>
						)}
						<span className='inline-flex items-center gap-1 sm:gap-1.5 text-emerald-400 whitespace-nowrap'>
							<ShieldCheck size={13} className='shrink-0' />
							Escrow Protected
						</span>
					</div>
				</div>
			</section>

			{/* Main Body */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8'>
				<div className='grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8'>
					{/* Main Content */}
					<div className='lg:col-span-2 space-y-4 sm:space-y-6 min-w-0'>
						<ListingGalleryWrapper listing={safeListing}>
							<ListingMobilePrice listing={safeListing} />
							<ListingInfo listing={safeListing} isRegistered={isRegisteredUser} />
						</ListingGalleryWrapper>
					</div>

					{/* Sticky Sidebar */}
					<div className='lg:col-span-1'>
						<div className='sticky top-24'>
							<ListingSidebar listing={safeListing} />
						</div>
					</div>
				</div>

				{/* Latest Listings Section */}
				{latestListings.length > 0 && (
					<section className='mt-8 sm:mt-14 pt-7 sm:pt-10 border-t border-slate-200/80'>
						<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 mb-4 sm:mb-6'>
							<div>
								<p className='text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-orange-600 mb-0.5 sm:mb-1'>
									Fresh on Deelzo
								</p>
								<h2 className='text-xl sm:text-2xl font-semibold tracking-tight text-slate-900'>
									Latest Listings
								</h2>
								<p className='text-xs sm:text-sm text-slate-500 mt-0.5'>
									Explore recently listed verified digital assets on the marketplace.
								</p>
							</div>
							<Link
								href='/marketplace'
								className='inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-orange-600 hover:text-orange-700 shrink-0'>
								Browse all listings
								<ArrowRight size={14} />
							</Link>
						</div>

						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'>
							{latestListings.map((item: any) => {
								const img = item.thumbnail || item.images?.[0];
								const m = item.metrics || {};
								const itemMultiple =
									m.monthlyRevenue > 0 && item.price
										? (item.price / (m.monthlyRevenue * 12)).toFixed(1)
										: null;
								return (
									<Link
										key={item._id}
										href={`/marketplace/${item.slug || item._id}`}
										className='group'>
										<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
											<div className='relative h-40 bg-slate-100 overflow-hidden'>
												{img ? (
													<img
														src={img}
														alt={item.title}
														className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
													/>
												) : (
													<div className='w-full h-full flex items-center justify-center'>
														<TrendingUp className='text-slate-300' size={32} />
													</div>
												)}
												{item.featured && (
													<span className='absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-orange-500 text-white text-[10px] font-semibold px-2 py-0.5 shadow'>
														<Star size={9} fill='currentColor' />
														Featured
													</span>
												)}
												<span className='absolute top-2.5 right-2.5 rounded-full bg-emerald-500/95 text-white text-[10px] font-semibold px-2 py-0.5 capitalize shadow'>
													Available
												</span>
											</div>

											<div className='p-4 flex-1 flex flex-col'>
												<p className='text-[11px] font-semibold uppercase tracking-wide text-orange-600'>
													{item.category}
												</p>
												<h3 className='mt-1 font-semibold text-slate-900 text-sm line-clamp-2 leading-snug group-hover:text-orange-600 transition-colors'>
													{item.title}
												</h3>

												<div className='mt-3 grid grid-cols-2 gap-2 text-center'>
													<div className='rounded-lg bg-slate-50 py-1.5 px-2 border border-slate-100'>
														<p className='text-[10px] text-slate-500'>Rev / mo</p>
														<p className='text-xs font-semibold text-slate-900 truncate'>
															{m.monthlyRevenue != null
																? `$${Number(m.monthlyRevenue).toLocaleString()}`
																: "—"}
														</p>
													</div>
													<div className='rounded-lg bg-slate-50 py-1.5 px-2 border border-slate-100'>
														<p className='text-[10px] text-slate-500'>
															{m.monthlyTraffic ? "Traffic / mo" : "Followers"}
														</p>
														<p className='text-xs font-semibold text-slate-900 truncate'>
															{m.monthlyTraffic
																? Number(m.monthlyTraffic).toLocaleString()
																: m.followers
																? Number(m.followers).toLocaleString()
																: "—"}
														</p>
													</div>
												</div>

												<div className='mt-auto pt-3.5 mt-3.5 border-t border-slate-100 flex items-end justify-between'>
													<div>
														<p className='text-[10px] text-slate-500'>Asking price</p>
														<p className='text-lg font-semibold text-slate-900'>
															${Number(item.price || 0).toLocaleString()}
														</p>
														{itemMultiple && (
															<p className='text-[10px] text-slate-500'>
																{itemMultiple}x annual rev
															</p>
														)}
													</div>
													<div className='flex flex-col items-end gap-0.5 text-[11px] text-slate-500'>
														{m.country && (
															<span className='inline-flex items-center gap-1'>
																<MapPin size={10} /> {m.country}
															</span>
														)}
														<span className='inline-flex items-center gap-1'>
															<Eye size={10} /> {item.views || 0}
														</span>
													</div>
												</div>
											</div>
										</article>
									</Link>
								);
							})}
						</div>
					</section>
				)}
			</div>
		</div>
	);
}
