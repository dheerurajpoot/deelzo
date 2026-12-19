"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
	DashboardShell,
	StatCard,
	StatusBadge,
	EmptyState,
	TableCard,
	thCls,
	tdCls,
} from "@/components/dashboard-ui";
import {
	Package,
	Edit,
	Eye,
	CheckCircle,
	Clock,
	TrendingUp,
	Search,
	Trash2,
	Plus,
	CheckCheck,
	ChevronDown,
	DollarSign,
	Activity,
	Tag,
	HardDrive,
	Layers,
	Globe,
	Calendar,
	Users,
	Star,
	ExternalLink,
	X,
	AlertTriangle,
	Maximize2,
	Wallet,
	Copy,
	Gavel,
	Check,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { userContext } from "@/context/userContext";
import { listingService } from "@/services/listingService";
import { bidService } from "@/services/bidService";

interface Listing {
	_id: string;
	title: string;
	description: string;
	category: string;
	price: number;
	images?: string[];
	thumbnail?: string;
	status: "active" | "sold" | "draft" | "pending" | "rejected";
	featured?: boolean;
	allowBidding?: boolean;
	minBidAmount?: number;
	createdAt: string;
	updatedAt?: string;
	views?: number;
	bidsCount?: number;
	bids?: any[];
	slug?: string;
	salesCount?: number;
	metrics?: {
		monthlyRevenue?: number;
		monthlyTraffic?: number;
		followers?: number;
		age?: number;
		country?: string;
		assetLink?: string;
	};
	details?: {
		niche?: string;
		monetization?: string;
		trafficSource?: string;
		growthPotential?: string;
		paymentReceived?: string;
		adManager?: string;
		domainProvider?: string;
		domainExpiry?: string;
		platform?: string;
		issue?: string;
	};
}

const STATUS_TABS = [
	{ key: "all", label: "All" },
	{ key: "active", label: "Active" },
	{ key: "pending", label: "Pending" },
	{ key: "draft", label: "Draft" },
	{ key: "sold", label: "Sold" },
	{ key: "rejected", label: "Rejected" },
] as const;

const fmt = (n: any) => Number(n || 0).toLocaleString();

const sanitizeUrl = (url?: string) => {
	if (!url) return "";
	const s = url.trim();
	if (/^https?:\/\//i.test(s)) return s;
	if (/^www\./i.test(s)) return `https://${s}`;
	return `https://${s}`;
};

export default function ListingsPage() {
	const { user } = userContext();
	const [listings, setListings] = useState<Listing[]>([]);
	const [loading, setLoading] = useState(true);
	const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [filterStatus, setFilterStatus] = useState("all");
	const [sortBy, setSortBy] = useState("newest");
	const [inspectingListing, setInspectingListing] = useState<Listing | null>(null);
	const [activeModalImg, setActiveModalImg] = useState<string>("");
	const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
	const [openMenuId, setOpenMenuId] = useState<string | null>(null);
	const router = useRouter();

	const modalImages = useMemo(() => {
		if (!inspectingListing) return [];
		return Array.from(
			new Set(
				[
					inspectingListing.thumbnail,
					...(inspectingListing.images || []),
				].filter(Boolean) as string[]
			)
		);
	}, [inspectingListing]);

	useEffect(() => {
		setActiveModalImg(modalImages[0] || "/deelzobanner.png");
		setLightboxIdx(null);
	}, [inspectingListing, modalImages]);

	useEffect(() => {
		if (lightboxIdx === null) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setLightboxIdx(null);
			else if (e.key === "ArrowRight")
				setLightboxIdx((i) => (i === null ? null : (i + 1) % modalImages.length));
			else if (e.key === "ArrowLeft")
				setLightboxIdx((i) =>
					i === null ? null : (i - 1 + modalImages.length) % modalImages.length
				);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [lightboxIdx, modalImages.length]);

	useEffect(() => {
		const fetchListings = async () => {
			try {
				if (!user?._id) return;
				setLoading(true);
				const [result, allBids] = await Promise.all([
					listingService.getListings({ seller: user._id }),
					bidService.getAllBids().catch(() => []),
				]);
				const bidsByListing = new Map<string, any[]>();
				(Array.isArray(allBids) ? allBids : []).forEach((b: any) => {
					const lid = typeof b.listing === "string" ? b.listing : b.listing?._id;
					if (!lid) return;
					const arr = bidsByListing.get(lid) || [];
					arr.push(b);
					bidsByListing.set(lid, arr);
				});
				const enriched = ((result.listings as Listing[]) || []).map((l) => {
					const lBids = bidsByListing.get(l._id) || l.bids || [];
					return { ...l, bids: lBids, bidsCount: lBids.length };
				});
				setListings(enriched);
			} catch (error) {
				console.error("Error fetching listings:", error);
				toast.error("Failed to load listings");
			} finally {
				setLoading(false);
			}
		};

		if (user?._id) fetchListings();
	}, [user?._id]);

	const handleUpdateBidStatus = async (
		listingId: string,
		bidId: string,
		status: "accepted" | "rejected"
	) => {
		try {
			await bidService.updateBidStatus(bidId, status);
			setListings((prev) =>
				prev.map((l) =>
					l._id === listingId
						? {
								...l,
								bids: (l.bids || []).map((b: any) =>
									b._id === bidId ? { ...b, status } : b
								),
						  }
						: l
				)
			);
			setInspectingListing((prev) =>
				prev && prev._id === listingId
					? {
							...prev,
							bids: (prev.bids || []).map((b: any) =>
								b._id === bidId ? { ...b, status } : b
							),
					  }
					: prev
			);
			toast.success(`Offer ${status}`);
		} catch (err) {
			console.error("Failed to update bid status:", err);
			toast.error("Failed to update offer");
		}
	};

	const formatDate = (dateString?: string) => {
		if (!dateString) return "N/A";
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const handleDeleteListing = async (listingId: string) => {
		if (
			!window.confirm(
				"Are you sure you want to delete this listing? This action cannot be undone."
			)
		) {
			return;
		}

		try {
			setUpdatingStatus(listingId);
			await listingService.deleteListing(listingId);
			setListings((prev) => prev.filter((l) => l._id !== listingId));
			if (inspectingListing?._id === listingId) setInspectingListing(null);
			toast.success("Listing deleted successfully");
		} catch (error: any) {
			console.error("Error deleting listing:", error);
			toast.error("Failed to delete listing");
		} finally {
			setUpdatingStatus(null);
		}
	};

	const updateListingStatus = async (
		listingId: string,
		newStatus: "draft" | "sold" | "pending"
	) => {
		try {
			setUpdatingStatus(listingId);
			await listingService.updateListing(listingId, { status: newStatus });

			setListings((prev) =>
				prev.map((listing) =>
					listing._id === listingId
						? {
								...listing,
								status: newStatus,
								updatedAt: new Date().toISOString(),
						  }
						: listing
				)
			);
			setInspectingListing((prev) =>
				prev && prev._id === listingId
					? { ...prev, status: newStatus, updatedAt: new Date().toISOString() }
					: prev
			);
			toast.success(`Listing status updated to ${newStatus}`);
		} catch {
			toast.error("Failed to update status");
		} finally {
			setUpdatingStatus(null);
		}
	};

	const statusCounts = useMemo(() => {
		const counts: Record<string, number> = {
			all: listings.length,
			active: 0,
			pending: 0,
			draft: 0,
			sold: 0,
			rejected: 0,
		};
		for (const l of listings) {
			if (counts[l.status] !== undefined) counts[l.status]++;
		}
		return counts;
	}, [listings]);

	const filteredListings = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();
		const out = listings.filter((l) => {
			const matchesStatus = filterStatus === "all" || l.status === filterStatus;
			const matchesSearch =
				!q ||
				l.title?.toLowerCase().includes(q) ||
				l.category?.toLowerCase().includes(q) ||
				l.details?.niche?.toLowerCase().includes(q) ||
				l.description?.toLowerCase().includes(q);
			return matchesStatus && matchesSearch;
		});

		const comparators: Record<string, (a: Listing, b: Listing) => number> = {
			newest: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
			oldest: (a, b) => +new Date(a.createdAt) - +new Date(b.createdAt),
			"price-high": (a, b) => (b.price || 0) - (a.price || 0),
			"price-low": (a, b) => (a.price || 0) - (b.price || 0),
			views: (a, b) => (b.views || 0) - (a.views || 0),
		};
		return out.sort(comparators[sortBy] || comparators.newest);
	}, [listings, filterStatus, searchTerm, sortBy]);

	const totalViews = useMemo(
		() => listings.reduce((s, l) => s + (l.views || 0), 0),
		[listings]
	);
	const totalPortfolioValue = useMemo(
		() => listings.reduce((s, l) => s + (l.price || 0), 0),
		[listings]
	);

	return (
		<DashboardShell
			role='user'
			title='My Listings'
			breadcrumb={["Workspace", "My Listings"]}
			description='Monitor performance, financials, and status across all your digital assets'
			actions={
				<Link href='/dashboard/create-listing'>
					<Button className='bg-orange-600 hover:bg-orange-700 text-white gap-2 cursor-pointer'>
						<Plus size={16} />
						Create Listing
					</Button>
				</Link>
			}>
			{/* Summary Stat Cards */}
			<div className='grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6'>
				<StatCard
					label='Total Listings'
					value={statusCounts.all}
					icon={Package}
					tone='slate'
					hint='All submissions'
				/>
				<StatCard
					label='Active'
					value={statusCounts.active}
					icon={CheckCircle}
					tone='emerald'
					hint='Live on marketplace'
				/>
				<StatCard
					label='Pending Review'
					value={statusCounts.pending}
					icon={Clock}
					tone='amber'
					hint='Awaiting approval'
				/>
				<StatCard
					label='Total Views'
					value={fmt(totalViews)}
					icon={Eye}
					tone='sky'
					hint={`${statusCounts.sold} sold`}
				/>
				<StatCard
					label='Portfolio Value'
					value={`$${fmt(totalPortfolioValue)}`}
					icon={Wallet}
					tone='violet'
					hint='Combined asking price'
				/>
			</div>

			{/* Filter & Search Toolbar */}
			<TableCard>
				<div className='flex flex-col gap-3 border-b border-slate-100 p-4'>
					<div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
						<div className='relative w-full md:w-80'>
							<Search
								className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
								size={16}
							/>
							<input
								type='text'
								placeholder='Search title, category, niche...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className='h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500'
							/>
						</div>

						<div className='flex items-center gap-2'>
							<select
								value={sortBy}
								onChange={(e) => setSortBy(e.target.value)}
								className='h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-400'>
								<option value='newest'>Newest first</option>
								<option value='oldest'>Oldest first</option>
								<option value='price-high'>Price: high to low</option>
								<option value='price-low'>Price: low to high</option>
								<option value='views'>Most viewed</option>
							</select>
						</div>
					</div>

					<div className='flex items-center gap-2 overflow-x-auto'>
						{STATUS_TABS.map((tab) => {
							const active = filterStatus === tab.key;
							return (
								<button
									key={tab.key}
									onClick={() => setFilterStatus(tab.key)}
									className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
										active
											? "border-orange-500 bg-orange-50 text-orange-700"
											: "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
									}`}>
									<span>{tab.label}</span>
									<span
										className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
											active
												? "bg-orange-500 text-white"
												: "bg-slate-100 text-slate-500"
										}`}>
										{statusCounts[tab.key] ?? 0}
									</span>
								</button>
							);
						})}
					</div>
				</div>

				{/* Table */}
				{loading ? (
					<div className='divide-y divide-slate-100'>
						{[...Array(5)].map((_, index) => (
							<div
								key={index}
								className='flex items-center gap-4 px-4 py-3.5 animate-pulse'>
								<div className='w-12 h-10 bg-slate-200 rounded-lg shrink-0' />
								<div className='flex-1 space-y-2'>
									<div className='h-4 w-48 bg-slate-200 rounded' />
									<div className='h-3 w-32 bg-slate-100 rounded' />
								</div>
								<div className='hidden sm:block h-4 w-24 bg-slate-200 rounded' />
								<div className='h-4 w-20 bg-slate-200 rounded' />
								<div className='h-6 w-20 bg-slate-200 rounded-full' />
								<div className='h-8 w-28 bg-slate-200 rounded-lg' />
							</div>
						))}
					</div>
				) : filteredListings.length === 0 ? (
					<div className='px-4 pb-10'>
						<EmptyState
							icon={Package}
							title='No listings found'
							text={
								searchTerm || filterStatus !== "all"
									? "Try adjusting your search query or status filter."
									: "Get started by creating your first digital asset listing."
							}
						/>
						{!searchTerm && filterStatus === "all" && (
							<div className='flex justify-center -mt-4'>
								<Button
									onClick={() => router.push("/dashboard/create-listing")}
									className='bg-orange-600 hover:bg-orange-700 text-white rounded-lg px-4 py-2 text-sm font-medium cursor-pointer'>
									<Plus size={16} className='mr-1.5' />
									Create Your First Listing
								</Button>
							</div>
						)}
					</div>
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full border-collapse'>
							<thead className='border-b border-slate-200'>
								<tr>
									<th className={`${thCls} !px-3`}>Listing</th>
									<th className={`${thCls} !px-3 hidden md:table-cell`}>Site URL</th>
									<th className={`${thCls} !px-3`}>Financials</th>
									<th className={`${thCls} !px-3 hidden xl:table-cell`}>Monetization</th>
									<th className={`${thCls} !px-3 hidden lg:table-cell`}>Engagement</th>
									<th className={`${thCls} !px-3 hidden lg:table-cell`}>Country</th>
									<th className={`${thCls} !px-3`}>Status</th>
									<th className={`${thCls} !px-3 hidden sm:table-cell`}>Created</th>
									<th className={`${thCls} !px-3 text-right`}>Actions</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{filteredListings.map((listing) => {
									const thumb =
										listing.thumbnail ||
										(listing.images && listing.images.length > 0
											? listing.images[0]
											: "");
									const isBusy = updatingStatus === listing._id;
									const rev = listing.metrics?.monthlyRevenue;
									const multiple =
										rev && rev > 0 && listing.price
											? (listing.price / (rev * 12)).toFixed(1)
											: null;
									const bidsCount =
										listing.bids?.length ?? listing.bidsCount ?? 0;

									return (
										<tr
											key={listing._id}
											className='hover:bg-orange-50/20 transition-colors'>
												{/* Listing */}
												<td className={`${tdCls} !px-3`}>
													<div className='flex items-center gap-2.5 min-w-0'>
														{thumb ? (
															<img
																src={thumb}
																alt={listing.title}
																className='w-10 h-9 rounded-lg object-cover border border-slate-200 shrink-0'
															/>
														) : (
															<div className='w-10 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0'>
																<Package className='text-slate-400' size={15} />
															</div>
														)}
														<div className='min-w-0'>
															<div className='flex items-center gap-1'>
																<button
																	type='button'
																	onClick={() => setInspectingListing(listing)}
																	className='font-semibold text-slate-900 hover:text-orange-600 truncate max-w-[155px] xl:max-w-[185px] text-left cursor-pointer'>
																	{listing.title}
																</button>
																{listing.featured && (
																	<Star
																		size={11}
																		className='text-amber-500 fill-amber-500 shrink-0'
																	/>
																)}
															</div>
															<p className='text-[11px] text-slate-400 truncate max-w-[175px]'>
																{listing.category}
																{listing.details?.niche ? ` · ${listing.details.niche}` : ""}
															</p>
														</div>
													</div>
												</td>

												{/* Site URL */}
												<td className={`${tdCls} !px-3 hidden md:table-cell`}>
													{listing.metrics?.assetLink ? (
														<div className='flex items-center gap-1 max-w-[140px]'>
															<a
																href={sanitizeUrl(listing.metrics.assetLink)}
																target='_blank'
																rel='noopener noreferrer'
																title={listing.metrics.assetLink}
																className='inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700 hover:underline truncate'>
																<ExternalLink size={11} className='shrink-0' />
																<span className='truncate'>
																	{listing.metrics.assetLink.replace(/^https?:\/\/(www\.)?/i, "")}
																</span>
															</a>
															<button
																type='button'
																title='Copy Site URL'
																onClick={() => {
																	navigator.clipboard.writeText(
																		listing.metrics?.assetLink || ""
																	);
																	toast.success("Site URL copied");
																}}
																className='p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer'>
																<Copy size={11} />
															</button>
														</div>
													) : (
														<span className='text-xs text-slate-400'>—</span>
													)}
												</td>

												{/* Financials */}
												<td className={`${tdCls} !px-3 whitespace-nowrap`}>
													<p className='font-semibold text-slate-900'>
														${fmt(listing.price)}
													</p>
													<div className='flex items-center gap-1 text-[11px] text-slate-500 mt-0.5'>
														<span>
															{rev != null ? `$${fmt(rev)}/mo` : "$0/mo"}
														</span>
														{multiple && (
															<span className='rounded bg-emerald-50 px-1 py-0.5 text-[10px] font-medium text-emerald-700'>
																{multiple}x
															</span>
														)}
													</div>
												</td>

												{/* Monetization & Source */}
												<td className={`${tdCls} !px-3 hidden xl:table-cell`}>
													<div className='space-y-0.5 text-xs max-w-[130px]'>
														<p className='font-medium text-slate-800 truncate'>
															{listing.details?.monetization || "—"}
														</p>
														<p className='text-[11px] text-slate-500 truncate'>
															{listing.details?.trafficSource || "—"}
														</p>
													</div>
												</td>

												{/* Traffic & Engagement */}
												<td className={`${tdCls} !px-3 hidden lg:table-cell whitespace-nowrap`}>
													<div className='text-xs text-slate-700 space-y-0.5'>
														<p className='flex items-center gap-1'>
															<Eye size={11} className='text-slate-400' />
															<span>{fmt(listing.views)}</span>
															<span className='text-slate-300'>·</span>
															<span>{bidsCount} bids</span>
														</p>
														<p className='text-[11px] text-slate-500'>
															{listing.metrics?.monthlyTraffic
																? `${fmt(listing.metrics.monthlyTraffic)} trf`
																: listing.metrics?.followers
																? `${fmt(listing.metrics.followers)} fol`
																: "—"}
														</p>
													</div>
												</td>

												{/* Country */}
												<td className={`${tdCls} !px-3 hidden lg:table-cell text-xs text-slate-700 whitespace-nowrap`}>
													<span className='truncate max-w-[100px] block'>
														{listing.metrics?.country || "—"}
													</span>
												</td>

												{/* Status */}
												<td className={`${tdCls} !px-3`}>
													<StatusBadge status={listing.status} />
												</td>

												{/* Date */}
												<td className={`${tdCls} !px-3 hidden sm:table-cell text-xs text-slate-500 whitespace-nowrap`}>
													<p>{formatDate(listing.createdAt)}</p>
													{listing.details?.paymentReceived && (
														<p className='text-[11px] text-slate-400 mt-0.5'>
															Pay: {listing.details.paymentReceived}
														</p>
													)}
												</td>

												{/* Actions */}
												<td className={`${tdCls} !px-3 text-right whitespace-nowrap`}>
													<div className='relative inline-flex items-center justify-end'>
														<button
															type='button'
															onClick={() =>
																setOpenMenuId(openMenuId === listing._id ? null : listing._id)
															}
															className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-300 hover:bg-orange-50/60 hover:text-orange-700 transition cursor-pointer'>
															<span>Manage</span>
															<ChevronDown
																size={13}
																className={`transition-transform ${
																	openMenuId === listing._id ? "rotate-180" : ""
																}`}
															/>
														</button>

														{openMenuId === listing._id && (
															<>
																<div
																	className='fixed inset-0 z-10'
																	onClick={() => setOpenMenuId(null)}
																/>
																<div className='absolute right-0 top-full z-20 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl'>
																	<button
																		type='button'
																		onClick={() => {
																			setOpenMenuId(null);
																			setInspectingListing(listing);
																		}}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-700 cursor-pointer'>
																		<Maximize2 size={13} className='text-orange-600' />
																		Inspect Full Details
																	</button>
																	<Link
																		href={`/marketplace/${listing.slug || listing._id}`}
																		target='_blank'
																		onClick={() => setOpenMenuId(null)}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100'>
																		<Eye size={13} className='text-slate-500' />
																		View Live Listing
																	</Link>
																	<Link
																		href={`/dashboard/edit-listing/${listing._id}`}
																		onClick={() => setOpenMenuId(null)}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100'>
																		<Edit size={13} className='text-slate-500' />
																		Edit Listing
																	</Link>

																	<div className='my-1 border-t border-slate-100' />
																	<p className='px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
																		Update Status
																	</p>
																	{listing.status !== "sold" && (
																		<button
																			type='button'
																			disabled={isBusy}
																			onClick={() => {
																				setOpenMenuId(null);
																				updateListingStatus(listing._id, "sold");
																			}}
																			className='flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 cursor-pointer'>
																			<CheckCheck size={13} />
																			Mark as Sold
																		</button>
																	)}
																	{listing.status !== "draft" && (
																		<button
																			type='button'
																			disabled={isBusy}
																			onClick={() => {
																				setOpenMenuId(null);
																				updateListingStatus(listing._id, "draft");
																			}}
																			className='flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer'>
																			<Clock size={13} />
																			Move to Draft
																		</button>
																	)}
																	{listing.status !== "pending" && (
																		<button
																			type='button'
																			disabled={isBusy}
																			onClick={() => {
																				setOpenMenuId(null);
																				updateListingStatus(listing._id, "pending");
																			}}
																			className='flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50 cursor-pointer'>
																			<Clock size={13} />
																			Submit for Review
																		</button>
																	)}
																	<div className='my-1 border-t border-slate-100' />
																	<button
																		type='button'
																		disabled={isBusy}
																		onClick={() => {
																			setOpenMenuId(null);
																			handleDeleteListing(listing._id);
																		}}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer'>
																		<Trash2 size={13} />
																		Delete Listing
																	</button>
																</div>
															</>
														)}
													</div>
												</td>
											</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</TableCard>

			{/* Full Listing Inspector Modal */}
			{inspectingListing && (
				<div
					className='fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4'
					onClick={() => setInspectingListing(null)}>
					<div
						className='w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl'
						onClick={(e) => e.stopPropagation()}>
						{/* Modal Header */}
						<div className='sticky top-0 z-10 flex items-center justify-between gap-4 bg-[#0b1220] text-white px-6 py-4'>
							<div className='min-w-0'>
								<div className='flex items-center gap-2 mb-1'>
									<span className='rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-orange-300 capitalize'>
										{inspectingListing.category}
									</span>
									<StatusBadge status={inspectingListing.status} />
								</div>
								<h2 className='text-lg font-semibold truncate'>
									{inspectingListing.title}
								</h2>
							</div>
							<button
								type='button'
								onClick={() => setInspectingListing(null)}
								className='p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer'>
								<X size={18} />
							</button>
						</div>

						<div className='p-6 space-y-6'>
							{/* Media + Overview */}
							<div className='grid md:grid-cols-3 gap-5'>
								<div className='md:col-span-1 space-y-2.5'>
									<div className='relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100'>
										<img
											src={activeModalImg || "/deelzobanner.png"}
											alt={inspectingListing.title}
											onClick={() => {
												if (modalImages.length > 0) {
													const idx = modalImages.indexOf(activeModalImg);
													setLightboxIdx(idx >= 0 ? idx : 0);
												}
											}}
											className='w-full h-48 object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]'
										/>
										{modalImages.length > 0 && (
											<button
												type='button'
												onClick={() => {
													const idx = modalImages.indexOf(activeModalImg);
													setLightboxIdx(idx >= 0 ? idx : 0);
												}}
												className='absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-[#0b1220]/80 backdrop-blur-xs px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#0b1220] cursor-pointer'>
												<Maximize2 size={11} />
												View Full ({modalImages.length})
											</button>
										)}
									</div>
									{modalImages.length > 1 && (
										<div className='grid grid-cols-4 gap-1.5'>
											{modalImages.map((img, i) => (
												<button
													key={i}
													type='button'
													onClick={() => setActiveModalImg(img)}
													className={`h-12 w-full overflow-hidden rounded-md border-2 transition cursor-pointer ${
														activeModalImg === img
															? "border-orange-500 ring-2 ring-orange-500/20"
															: "border-slate-200 opacity-75 hover:opacity-100"
													}`}>
													<img
														src={img}
														alt={`Image ${i + 1}`}
														className='h-full w-full object-cover'
													/>
												</button>
											))}
										</div>
									)}
								</div>

								<div className='md:col-span-2 space-y-4'>
									<div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
										<div className='rounded-lg bg-slate-50 border border-slate-200 p-3'>
											<p className='text-[11px] text-slate-500'>Asking Price</p>
											<p className='text-lg font-semibold text-slate-900'>
												${fmt(inspectingListing.price)}
											</p>
										</div>
										<div className='rounded-lg bg-emerald-50/70 border border-emerald-200 p-3'>
											<p className='text-[11px] text-emerald-700'>Monthly Revenue</p>
											<p className='text-lg font-semibold text-emerald-800'>
												{inspectingListing.metrics?.monthlyRevenue != null
													? `$${fmt(inspectingListing.metrics.monthlyRevenue)}`
													: "N/A"}
											</p>
										</div>
										<div className='rounded-lg bg-slate-50 border border-slate-200 p-3'>
											<p className='text-[11px] text-slate-500'>Views / Bids</p>
											<p className='text-lg font-semibold text-slate-900'>
												{fmt(inspectingListing.views)} /{" "}
												{inspectingListing.bids?.length ??
													inspectingListing.bidsCount ??
													0}
											</p>
										</div>
									</div>

									<div>
										<p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Description
										</p>
										<p className='text-sm text-slate-700 leading-relaxed whitespace-pre-line'>
											{inspectingListing.description}
										</p>
									</div>

									{inspectingListing.metrics?.assetLink && (
										<a
											href={sanitizeUrl(inspectingListing.metrics.assetLink)}
											target='_blank'
											rel='noopener noreferrer'
											className='inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700'>
											<Globe size={13} />
											{inspectingListing.metrics.assetLink}
											<ExternalLink size={12} />
										</a>
									)}
								</div>
							</div>

							{/* Metrics & Specifications */}
							<div className='grid md:grid-cols-2 gap-5 pt-4 border-t border-slate-100'>
								<div className='rounded-xl border border-slate-200 overflow-hidden'>
									<div className='bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600'>
										Metrics &amp; Bidding
									</div>
									<div className='divide-y divide-slate-100 text-sm'>
										{[
											["Monthly Traffic", inspectingListing.metrics?.monthlyTraffic ? fmt(inspectingListing.metrics.monthlyTraffic) : "N/A"],
											["Followers", inspectingListing.metrics?.followers ? fmt(inspectingListing.metrics.followers) : "N/A"],
											["Asset Age", inspectingListing.metrics?.age ? `${inspectingListing.metrics.age} months` : "N/A"],
											["Primary Country", inspectingListing.metrics?.country || "N/A"],
											["Bidding Enabled", inspectingListing.allowBidding ? "Yes" : "No"],
											["Minimum Bid", inspectingListing.minBidAmount ? `$${fmt(inspectingListing.minBidAmount)}` : "N/A"],
										].map(([k, v]) => (
											<div key={k} className='flex justify-between px-4 py-2.5'>
												<span className='text-slate-500'>{k}</span>
												<span className='font-medium text-slate-900'>{v}</span>
											</div>
										))}
									</div>
								</div>

								<div className='rounded-xl border border-slate-200 overflow-hidden'>
									<div className='bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600'>
										Operational Details
									</div>
									<div className='divide-y divide-slate-100 text-sm'>
										{[
											["Niche", inspectingListing.details?.niche || "N/A"],
											["Monetization", inspectingListing.details?.monetization || "N/A"],
											["Traffic Source", inspectingListing.details?.trafficSource || "N/A"],
											["Growth Potential", inspectingListing.details?.growthPotential || "N/A"],
											["Payment Received", inspectingListing.details?.paymentReceived || "N/A"],
											["Ad Manager", inspectingListing.details?.adManager || "N/A"],
											["Domain Provider", inspectingListing.details?.domainProvider || "N/A"],
											["Domain Expiry", inspectingListing.details?.domainExpiry || "N/A"],
											["Platform", inspectingListing.details?.platform || "N/A"],
										].map(([k, v]) => (
											<div key={k} className='flex justify-between px-4 py-2.5'>
												<span className='text-slate-500'>{k}</span>
												<span className='font-medium text-slate-900 text-right'>{v}</span>
											</div>
										))}
									</div>
								</div>
							</div>

							{inspectingListing.details?.issue && (
								<div className='rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3'>
									<AlertTriangle size={16} className='text-amber-600 shrink-0 mt-0.5' />
									<div>
										<p className='text-xs font-semibold uppercase text-amber-800'>
											Known Issues / Notes
										</p>
										<p className='text-sm text-amber-900 mt-0.5'>
											{inspectingListing.details.issue}
										</p>
									</div>
								</div>
							)}

							{/* Bids & Offers Section */}
							<div className='rounded-xl border border-slate-200 overflow-hidden'>
								<div className='bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between'>
									<span className='inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600'>
										<Gavel size={13} className='text-orange-600' />
										Bids &amp; Offers ({inspectingListing.bids?.length || 0})
									</span>
								</div>
								{!inspectingListing.bids || inspectingListing.bids.length === 0 ? (
									<div className='p-5 text-center text-xs text-slate-500'>
										No offers placed on this listing yet.
									</div>
								) : (
									<div className='divide-y divide-slate-100 max-h-64 overflow-y-auto'>
										{inspectingListing.bids.map((b: any) => {
											const bStatus = b.status || "pending";
											return (
												<div key={b._id} className='p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
													<div className='min-w-0'>
														<div className='flex flex-wrap items-center gap-2'>
															<p className='text-sm font-semibold text-slate-900'>
																{b.bidder?.name || b.bidderName || "Buyer"}
															</p>
															<StatusBadge status={bStatus} />
															<span className='text-[11px] text-slate-400'>
																{b.createdAt ? formatDate(b.createdAt) : ""}
															</span>
														</div>
														{(b.bidder?.phone || b.bidder?.email) && (
															<p className='text-xs text-slate-500 mt-0.5'>
																{b.bidder?.phone && b.bidder.phone !== "Hidden" ? b.bidder.phone : ""}
																{b.bidder?.phone && b.bidder.phone !== "Hidden" && b.bidder?.email ? " · " : ""}
																{b.bidder?.email || ""}
															</p>
														)}
														{b.message && (
															<p className='text-xs text-slate-600 mt-1 bg-slate-50 border border-slate-100 rounded px-2.5 py-1.5'>
																&ldquo;{b.message}&rdquo;
															</p>
														)}
													</div>
													<div className='flex items-center gap-3 shrink-0'>
														<p className='text-base font-bold text-slate-900'>
															${fmt(b.amount)}
														</p>
														{bStatus === "pending" && (
															<div className='flex items-center gap-1.5'>
																<button
																	type='button'
																	onClick={() =>
																		handleUpdateBidStatus(inspectingListing._id, b._id, "accepted")
																	}
																	className='inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-xs font-semibold cursor-pointer'>
																	<Check size={12} /> Accept
																</button>
																<button
																	type='button'
																	onClick={() =>
																		handleUpdateBidStatus(inspectingListing._id, b._id, "rejected")
																	}
																	className='inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1 text-xs font-semibold cursor-pointer'>
																	<X size={12} /> Decline
																</button>
															</div>
														)}
													</div>
												</div>
											);
										})}
									</div>
								)}
							</div>

							{/* Modal Footer Actions */}
							<div className='flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100'>
								<div className='flex items-center gap-2 text-xs text-slate-500'>
									<Calendar size={13} />
									<span>Created {formatDate(inspectingListing.createdAt)}</span>
									{inspectingListing.updatedAt && (
										<span>· Updated {formatDate(inspectingListing.updatedAt)}</span>
									)}
								</div>
								<div className='flex flex-wrap items-center gap-2'>
									<Link
										href={`/marketplace/${inspectingListing.slug || inspectingListing._id}`}
										target='_blank'>
										<Button variant='outline' size='sm' className='gap-1.5 cursor-pointer'>
											<ExternalLink size={14} />
											View Live
										</Button>
									</Link>
									<Link href={`/dashboard/edit-listing/${inspectingListing._id}`}>
										<Button variant='outline' size='sm' className='gap-1.5 cursor-pointer'>
											<Edit size={14} />
											Edit Listing
										</Button>
									</Link>
									{inspectingListing.status !== "sold" && (
										<Button
											size='sm'
											onClick={() => updateListingStatus(inspectingListing._id, "sold")}
											className='bg-orange-600 hover:bg-orange-700 text-white gap-1.5 cursor-pointer'>
											<CheckCheck size={14} />
											Mark as Sold
										</Button>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
			)}
			{/* Full-Screen Image Lightbox */}
			{lightboxIdx !== null && modalImages[lightboxIdx] && (
				<div
					className='fixed inset-0 z-[60] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4'
					onClick={() => setLightboxIdx(null)}>
					<button
						type='button'
						onClick={(e) => {
							e.stopPropagation();
							setLightboxIdx(null);
						}}
						className='absolute top-4 right-4 bg-white text-slate-900 hover:bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold shadow-xl flex items-center gap-1.5 cursor-pointer'>
						<X size={15} />
						Close
					</button>

					{modalImages.length > 1 && (
						<>
							<button
								type='button'
								onClick={(e) => {
									e.stopPropagation();
									setLightboxIdx(
										(lightboxIdx - 1 + modalImages.length) % modalImages.length
									);
								}}
								className='absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-900 rounded-full p-2.5 shadow-xl cursor-pointer'>
								<ChevronLeft size={20} />
							</button>
							<button
								type='button'
								onClick={(e) => {
									e.stopPropagation();
									setLightboxIdx((lightboxIdx + 1) % modalImages.length);
								}}
								className='absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-900 rounded-full p-2.5 shadow-xl cursor-pointer'>
								<ChevronRight size={20} />
							</button>
						</>
					)}

					<div
						className='flex flex-col items-center gap-3'
						onClick={(e) => e.stopPropagation()}>
						<img
							src={modalImages[lightboxIdx]}
							alt={`Preview ${lightboxIdx + 1}`}
							className='max-w-[92vw] max-h-[82vh] object-contain rounded-lg shadow-2xl'
						/>
						<span className='text-xs text-slate-300 font-medium'>
							Image {lightboxIdx + 1} of {modalImages.length}
						</span>
					</div>
				</div>
			)}
		</DashboardShell>
	);
}
