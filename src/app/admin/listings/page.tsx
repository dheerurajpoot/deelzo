"use client";

import { useState, useEffect, useMemo } from "react";
import {
	Trash2, Edit2, Eye, FileText, CheckCircle, XCircle, Clock, ShoppingBag, Search,
	DollarSign, TrendingUp, Globe, ChevronLeft, ChevronRight, ChevronDown, Tag, Activity,
	Layers, HardDrive, MoreHorizontal, Inbox, Star, ExternalLink, Copy, Check, Users,
	Calendar, ShieldCheck, AlertTriangle, Gavel, Maximize2, X, Mail, Phone, MapPin,
	Sparkles, CreditCard, BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import { userContext } from "@/context/userContext";
import { listingService } from "@/services/listingService";
import { bidService } from "@/services/bidService";
import { sendListingStatusEmail } from "@/app/actions/emailActions";
import Link from "next/link";
import Image from "next/image";
import {
	DashboardShell, StatCard, StatusBadge, EmptyState, TableCard, thCls, tdCls,
} from "@/components/dashboard-ui";

function formatNumber(val: any): string {
	const num = Number(val);
	if (!val && val !== 0) return "N/A";
	if (Number.isNaN(num)) return String(val);
	return num.toLocaleString();
}

function formatCurrency(val: any): string {
	const num = Number(val);
	if (val === undefined || val === null || val === "" || Number.isNaN(num)) return "N/A";
	return `$${num.toLocaleString()}`;
}

function getRevenueMultiple(price: any, monthlyRevenue: any): string | null {
	const p = Number(price);
	const r = Number(monthlyRevenue);
	if (!p || !r || r <= 0) return null;
	return `${(p / (r * 12)).toFixed(1)}x`;
}

function getSeller(listing: any) {
	if (listing?.seller && typeof listing.seller === "object") return listing.seller;
	if (listing?.userId && typeof listing.userId === "object") return listing.userId;
	return null;
}

export default function AdminListingsPage() {
	const { user } = userContext();
	const [listings, setListings] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [filter, setFilter] = useState("all");
	const [searchTerm, setSearchTerm] = useState("");
	const [currentPage, setCurrentPage] = useState(1);
	const [paginationData, setPaginationData] = useState<any>(null);
	const [statsData, setStatsData] = useState<any>(null);

	const [sort, setSort] = useState("newest");
	const [menuOpen, setMenuOpen] = useState<string | null>(null);
	const [inspectingListing, setInspectingListing] = useState<any | null>(null);
	const [activeImage, setActiveImage] = useState<string | null>(null);
	const [copiedField, setCopiedField] = useState<string | null>(null);

	useEffect(() => {
		const f = new URLSearchParams(window.location.search).get("filter");
		if (f && ["all", "active", "pending", "rejected", "sold", "draft"].includes(f)) setFilter(f);
	}, []);

	useEffect(() => {
		if (!inspectingListing) {
			setActiveImage(null);
			return;
		}
		setActiveImage(inspectingListing.thumbnail || inspectingListing.images?.[0] || "/deelzobanner.png");
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setInspectingListing(null);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [inspectingListing]);

	const fetchListings = async () => {
		try {
			if (!user) return;
			setLoading(true);

			const filters: any = {
				page: currentPage,
				limit: 15,
				search: searchTerm,
			};
			if (filter !== "all") filters.status = filter;

			const [result, allBids] = await Promise.all([
				listingService.getListings(filters),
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
			const enriched = (result.listings || []).map((l: any) => {
				const lBids = bidsByListing.get(l._id) || l.bids || [];
				return { ...l, bids: lBids, bidsCount: lBids.length };
			});
			setListings(enriched);
			setPaginationData(result.pagination);

			const all = await listingService.getListings({ limit: 1000 });
			setStatsData({
				totalListings: all.total,
				activeListings: all.listings.filter((l: any) => l.status === "active").length,
				pendingListings: all.listings.filter((l: any) => l.status === "pending").length,
				rejectedListings: all.listings.filter((l: any) => l.status === "rejected").length,
				soldListings: all.listings.filter((l: any) => l.status === "sold").length,
				draftListings: all.listings.filter((l: any) => l.status === "draft").length,
				totalMarketplaceValue: all.listings.reduce((acc: number, l: any) => acc + (Number(l.price) || 0), 0),
			});
		} catch (error) {
			console.error("Failed to fetch listings:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchListings();
	}, [user, currentPage, searchTerm, filter]);

	useEffect(() => {
		currentPage !== 1 && setCurrentPage(1);
	}, [searchTerm, filter]);

	const handleDeleteListing = async (listingId: string) => {
		if (!window.confirm("Are you sure you want to delete this listing?"))
			return;
		try {
			await listingService.deleteListing(listingId);
			toast.success("Listing deleted successfully");
			if (inspectingListing?._id === listingId) setInspectingListing(null);
			await fetchListings();
		} catch (error) {
			console.error("Delete error:", error);
			toast.error("Error deleting listing");
		}
	};

	const handleUpdateStatus = async (listingId: string, newStatus: string) => {
		try {
			const listing = listings.find((l) => l._id === listingId) || (inspectingListing?._id === listingId ? inspectingListing : null);
			await listingService.updateListing(listingId, { status: newStatus as any });

			if (listing && (listing.seller?.email || listing.userId?.email)) {
				await sendListingStatusEmail(
					{
						title: listing.title,
						sellerEmail: listing.seller?.email || listing.userId?.email,
					},
					newStatus
				);
			}

			if (inspectingListing?._id === listingId) {
				setInspectingListing((prev: any) => (prev ? { ...prev, status: newStatus } : null));
			}

			toast.success("Status updated successfully");
			await fetchListings();
		} catch (error) {
			console.error("Update error:", error);
			toast.error("Error updating status");
		}
	};

	const handleCopy = (value: string, key: string) => {
		if (!value) return;
		navigator.clipboard.writeText(value);
		setCopiedField(key);
		toast.success("Copied to clipboard");
		setTimeout(() => setCopiedField((curr) => (curr === key ? null : curr)), 1800);
	};

	const statusIcons: any = { active: CheckCircle, sold: ShoppingBag, pending: Clock, rejected: XCircle, draft: FileText };
	const totalListingsCount = statsData?.totalListings || 0;
	const activeListingsCount = statsData?.activeListings || 0;
	const pendingListingsCount = statsData?.pendingListings || 0;
	const rejectedListingsCount = statsData?.rejectedListings || 0;
	const soldListingsCount = statsData?.soldListings || 0;
	const draftListingsCount = statsData?.draftListings || 0;
	const totalMarketplaceValue = statsData?.totalMarketplaceValue || 0;
	const counts: any = {
		all: totalListingsCount,
		active: activeListingsCount,
		pending: pendingListingsCount,
		rejected: rejectedListingsCount,
		sold: soldListingsCount,
		draft: draftListingsCount,
	};

	const filteredListings = useMemo(() => {
		const arr = [...listings];
		const cmp: any = {
			newest: (a: any, b: any) => +new Date(b.createdAt) - +new Date(a.createdAt),
			oldest: (a: any, b: any) => +new Date(a.createdAt) - +new Date(b.createdAt),
			"price-high": (a: any, b: any) => (Number(b.price) || 0) - (Number(a.price) || 0),
			"price-low": (a: any, b: any) => (Number(a.price) || 0) - (Number(b.price) || 0),
			title: (a: any, b: any) => (a.title || "").localeCompare(b.title || ""),
		};
		return arr.sort(cmp[sort]);
	}, [listings, sort]);

	const total = paginationData?.total ?? paginationData?.totalListings ?? filteredListings.length;
	const totalPages = paginationData?.pages ?? paginationData?.totalPages ?? 1;
	const from = filteredListings.length ? (currentPage - 1) * 15 + 1 : 0;
	const to = (currentPage - 1) * 15 + filteredListings.length;

	return (
		<DashboardShell
			role='admin'
			title='Manage Listings'
			breadcrumb={["Admin", "Listings"]}
			description='Inspect, verify, and manage all marketplace listings with complete financial, traffic, and seller telemetry'
			actions={
				pendingListingsCount > 0 ? (
					<button onClick={() => setFilter("pending")} className='inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-orange-600'>
						<Clock size={14} /> Review {pendingListingsCount} pending
					</button>
				) : undefined
			}>
			<div className='mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5'>
				<StatCard label='Market Value' value={`$${totalMarketplaceValue.toLocaleString()}`} icon={DollarSign} tone='indigo' hint='Combined listing value' />
				<StatCard label='Active' value={activeListingsCount} icon={Globe} tone='emerald' hint='Publicly visible' />
				<StatCard label='Pending Review' value={pendingListingsCount} icon={Clock} tone='amber' hint='Needs approval' />
				<StatCard label='Sold' value={soldListingsCount} icon={ShoppingBag} tone='violet' hint='Transferred' />
				<StatCard label='Total Listings' value={totalListingsCount} icon={FileText} tone='slate' hint='All requests' />
			</div>

			<TableCard>
				<div className='flex flex-col gap-3 border-b border-slate-100 p-4'>
					<div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
						<div className='relative w-full md:w-80'>
							<Search size={16} className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400' />
							<input
								type='text'
								placeholder='Search listings...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className='h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-500/20'
							/>
						</div>
						<select
							value={sort}
							onChange={(e) => setSort(e.target.value)}
							className='h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-400'>
							<option value='newest'>Newest first</option>
							<option value='oldest'>Oldest first</option>
							<option value='price-high'>Price: high to low</option>
							<option value='price-low'>Price: low to high</option>
							<option value='title'>Title A–Z</option>
						</select>
					</div>
					<div className='flex items-center gap-2 overflow-x-auto'>
						{["all", "active", "pending", "rejected", "sold", "draft"].map((status) => {
							const active = filter === status;
							return (
								<button
									key={status}
									onClick={() => setFilter(status)}
									className={`flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
										active ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
									}`}>
									<span className='capitalize'>{status}</span>
									<span className={`rounded-md px-1.5 py-0.5 text-[11px] ${active ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-500"}`}>{counts[status]}</span>
								</button>
							);
						})}
					</div>
				</div>

				<div className='overflow-x-auto'>
					<table className='w-full border-collapse'>
						<thead>
							<tr>
								<th className={`${thCls} !px-3`}>Listing</th>
								<th className={`${thCls} !px-3 hidden md:table-cell`}>Seller</th>
								<th className={`${thCls} !px-3 hidden lg:table-cell`}>Site URL</th>
								<th className={`${thCls} !px-3`}>Financials</th>
								<th className={`${thCls} !px-3 hidden 2xl:table-cell`}>Monetization</th>
								<th className={`${thCls} !px-3 hidden xl:table-cell`}>Metrics</th>
								<th className={`${thCls} !px-3 hidden lg:table-cell`}>Country</th>
								<th className={`${thCls} !px-3`}>Status</th>
								<th className={`${thCls} !px-3 hidden md:table-cell`}>Created</th>
								<th className={`${thCls} !px-3 text-right`}>Actions</th>
							</tr>
						</thead>
						<tbody className='divide-y divide-slate-100'>
							{loading ? (
								Array.from({ length: 6 }).map((_, i) => (
									<tr key={i}>
										{Array.from({ length: 10 }).map((__, k) => (
											<td key={k} className={tdCls}><div className='h-4 w-full max-w-[140px] animate-pulse rounded bg-slate-100' /></td>
										))}
									</tr>
								))
							) : filteredListings.length === 0 ? (
								<tr>
									<td colSpan={10}>
										<EmptyState
											icon={Inbox}
											title={searchTerm ? "No listings found" : "No listings available"}
											text={searchTerm ? "Try adjusting your search or filter criteria" : undefined}
										/>
									</td>
								</tr>
							) : (
								filteredListings.map((listing: any) => {
									const seller = getSeller(listing);
									const monthlyRevenue = Number(listing.metrics?.monthlyRevenue || 0);
									const multiple = getRevenueMultiple(listing.price, monthlyRevenue);
									const bidsCount = Array.isArray(listing.bids) ? listing.bids.length : Number(listing.bids || 0);

									return (
										<tr key={listing._id} className='transition hover:bg-orange-50/20'>
												<td className={`${tdCls} !px-3`}>
													<div className='flex items-center gap-2.5 min-w-0'>
														<div className='relative shrink-0'>
															<Image
																width={56}
																height={40}
																src={listing.thumbnail || "/deelzobanner.png"}
																alt={listing.title || "Listing thumbnail"}
																className='h-10 w-14 rounded-lg border border-slate-200 object-cover'
															/>
															{listing.featured && (
																<span
																	title='Featured listing'
																	className='absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-orange-500 text-white shadow-sm'>
																	<Star size={9} className='fill-current' />
																</span>
															)}
														</div>
														<div className='min-w-0'>
															<div className='flex items-center gap-1.5'>
																<button
																	onClick={() => setInspectingListing(listing)}
																	className='max-w-[165px] xl:max-w-[195px] truncate text-left font-semibold text-slate-900 hover:text-orange-600 cursor-pointer'
																	title={listing.title}>
																	{listing.title}
																</button>
															</div>
															<div className='mt-0.5 flex items-center gap-1.5 max-w-[175px]'>
																<span className='rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600 shrink-0'>
																	{listing.category || "Asset"}
																</span>
																<p className='truncate font-mono text-[11px] text-slate-400' title={listing.slug || listing._id}>
																	{listing.slug || listing._id}
																</p>
															</div>
														</div>
													</div>
												</td>

												<td className={`${tdCls} !px-3 hidden md:table-cell`}>
													<div className='min-w-0 max-w-[145px]'>
														<div className='flex items-center gap-1'>
															<span className='truncate font-medium text-slate-800'>{seller?.name || "Anonymous"}</span>
															{(seller?.verified || seller?.isVerified) && (
																<ShieldCheck size={12} className='shrink-0 text-emerald-500' aria-label='Verified seller' />
															)}
														</div>
														{seller?.email && (
															<p className='truncate text-xs text-slate-500' title={seller.email}>{seller.email}</p>
														)}
													</div>
												</td>

												<td className={`${tdCls} !px-3 hidden lg:table-cell`}>
													{listing.metrics?.assetLink ? (
														<div className='flex items-center gap-1 max-w-[140px]'>
															<a
																href={listing.metrics.assetLink}
																target='_blank'
																rel='noopener noreferrer'
																title={listing.metrics.assetLink}
																className='inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700 hover:underline truncate'>
																<ExternalLink size={12} className='shrink-0' />
																<span className='truncate'>
																	{listing.metrics.assetLink.replace(/^https?:\/\/(www\.)?/i, "")}
																</span>
															</a>
															<button
																type='button'
																title='Copy Site URL'
																onClick={() => {
																	navigator.clipboard.writeText(listing.metrics.assetLink);
																	toast.success("Site URL copied");
																}}
																className='p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer'>
																<Copy size={12} />
															</button>
														</div>
													) : (
														<span className='text-xs text-slate-400'>—</span>
													)}
												</td>

												<td className={`${tdCls} !px-3`}>
													<div className='whitespace-nowrap'>
														<div className='flex items-center gap-1'>
															<span className='font-semibold text-slate-900'>{formatCurrency(listing.price)}</span>
															{multiple && (
																<span className='rounded bg-orange-50 px-1 py-0.5 text-[10px] font-semibold text-orange-700 ring-1 ring-inset ring-orange-600/20'>
																	{multiple}
																</span>
															)}
														</div>
														<p className='mt-0.5 text-xs text-slate-500'>
															{monthlyRevenue > 0 ? `$${monthlyRevenue.toLocaleString()}/mo` : "$0/mo"}
														</p>
													</div>
												</td>

												<td className={`${tdCls} !px-3 hidden 2xl:table-cell`}>
													<div className='space-y-0.5 text-xs max-w-[135px]'>
														<p className='font-medium text-slate-800 truncate'>
															{listing.details?.monetization || "—"}
														</p>
														<p className='text-[11px] text-slate-500 truncate'>
															{listing.details?.niche || "—"}
														</p>
													</div>
												</td>

												<td className={`${tdCls} !px-3 hidden xl:table-cell`}>
													<div className='grid grid-cols-2 gap-x-2.5 gap-y-0.5 text-xs whitespace-nowrap'>
														<span className='text-slate-600' title='Monthly Traffic'>
															<span className='text-slate-400'>Trf:</span> {formatNumber(listing.metrics?.monthlyTraffic)}
														</span>
														<span className='text-slate-600' title='Followers'>
															<span className='text-slate-400'>Fol:</span> {formatNumber(listing.metrics?.followers)}
														</span>
														<span className='text-slate-600' title='Views'>
															<span className='text-slate-400'>Views:</span> {formatNumber(listing.views || 0)}
														</span>
														<span className='text-slate-600' title='Bids'>
															<span className='text-slate-400'>Bids:</span> {bidsCount}
														</span>
													</div>
												</td>

												<td className={`${tdCls} !px-3 hidden lg:table-cell whitespace-nowrap text-xs text-slate-700`}>
													<span className='truncate max-w-[100px] block'>
														{listing.metrics?.country || "—"}
													</span>
												</td>

												<td className={`${tdCls} !px-3`}><StatusBadge status={listing.status} /></td>

												<td className={`${tdCls} !px-3 hidden md:table-cell whitespace-nowrap text-xs text-slate-500`}>
													{listing.createdAt ? new Date(listing.createdAt).toLocaleDateString() : "N/A"}
												</td>

												<td className={`${tdCls} !px-3 text-right`}>
													<div className='relative inline-flex items-center justify-end'>
														<button
															type='button'
															onClick={() => setMenuOpen(menuOpen === listing._id ? null : listing._id)}
															className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-300 hover:bg-orange-50/60 hover:text-orange-700 transition cursor-pointer'>
															<span>Manage</span>
															<ChevronDown size={13} className={`transition-transform ${menuOpen === listing._id ? "rotate-180" : ""}`} />
														</button>

														{menuOpen === listing._id && (
															<>
																<div
																	className='fixed inset-0 z-10'
																	onClick={() => setMenuOpen(null)}
																/>
																<div className='absolute right-0 top-full z-20 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl'>
																	<button
																		type='button'
																		onClick={() => { setMenuOpen(null); setInspectingListing(listing); }}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-700 cursor-pointer'>
																		<Maximize2 size={13} className='text-orange-600' />
																		Inspect Full Details
																	</button>
																	<Link
																		target='_blank'
																		href={`/marketplace/${listing.slug || listing._id}`}
																		onClick={() => setMenuOpen(null)}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100'>
																		<Eye size={13} className='text-slate-500' />
																		View Live Listing
																	</Link>
																	<Link
																		href={`/dashboard/edit-listing/${listing._id}`}
																		onClick={() => setMenuOpen(null)}
																		className='flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100'>
																		<Edit2 size={13} className='text-slate-500' />
																		Edit Listing
																	</Link>

																	<div className='my-1 border-t border-slate-100' />
																	<p className='px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
																		Set Status
																	</p>
																	{["active", "pending", "sold", "draft", "rejected"].map((status) => {
																		const Icon = statusIcons[status];
																		return (
																			<button
																				key={status}
																				type='button'
																				onClick={() => { setMenuOpen(null); handleUpdateStatus(listing._id, status); }}
																				className='flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-orange-50 hover:text-orange-700 cursor-pointer'>
																				<span className='flex items-center gap-2 capitalize'><Icon size={12} />{status}</span>
																				{listing.status === status && <CheckCircle size={12} className='text-emerald-500' />}
																			</button>
																		);
																	})}

																	<div className='my-1 border-t border-slate-100' />
																	<button
																		type='button'
																		onClick={() => { setMenuOpen(null); handleDeleteListing(listing._id); }}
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
								})
							)}
						</tbody>
					</table>
				</div>

				<div className='flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row'>
					<p className='text-xs text-slate-500'>
						Showing <span className='font-semibold text-slate-800'>{from}–{to}</span> of <span className='font-semibold text-slate-800'>{total}</span> listings
					</p>
					{totalPages > 1 && (
						<div className='flex items-center gap-1'>
							<button
								onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
								disabled={currentPage === 1}
								className='flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40'>
								<ChevronLeft size={16} />
							</button>
							{Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
								let pageNum;
								if (totalPages <= 5) pageNum = i + 1;
								else if (currentPage <= 3) pageNum = i + 1;
								else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
								else pageNum = currentPage - 2 + i;
								const active = currentPage === pageNum;
								return (
									<button
										key={pageNum}
										onClick={() => setCurrentPage(pageNum)}
										className={`h-8 w-8 rounded-lg text-sm font-medium ${active ? "bg-orange-500 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
										{pageNum}
									</button>
								);
							})}
							<button
								onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
								disabled={currentPage === totalPages}
								className='flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40'>
								<ChevronRight size={16} />
							</button>
						</div>
					)}
				</div>
			</TableCard>

			{/* Full Listing Inspector Modal */}
			{inspectingListing && (() => {
				const l = inspectingListing;
				const seller = getSeller(l);
				const monthlyRev = Number(l.metrics?.monthlyRevenue || 0);
				const annualizedRev = monthlyRev > 0 ? monthlyRev * 12 : 0;
				const multiple = getRevenueMultiple(l.price, monthlyRev);
				const bidsCount = Array.isArray(l.bids) ? l.bids.length : Number(l.bids || 0);
				const gallery = Array.from(
					new Set([l.thumbnail, ...(Array.isArray(l.images) ? l.images : [])].filter(Boolean))
				) as string[];

				return (
					<div
						className='fixed inset-0 z-50 flex items-center justify-center bg-[#0b1220]/70 p-4 backdrop-blur-sm'
						onClick={() => setInspectingListing(null)}>
						<div
							className='relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#fdf8f1] shadow-2xl'
							onClick={(e) => e.stopPropagation()}>
							{/* Modal Header (Navy) */}
							<div className='flex items-start justify-between gap-4 bg-[#0b1220] px-6 py-5 text-white'>
								<div className='min-w-0 flex-1'>
									<div className='mb-1.5 flex flex-wrap items-center gap-2'>
										<StatusBadge status={l.status} />
										{l.featured && (
											<span className='inline-flex items-center gap-1 rounded-full bg-orange-500/20 px-2.5 py-0.5 text-xs font-semibold text-orange-300 ring-1 ring-inset ring-orange-400/30'>
												<Star size={11} className='fill-current' /> Featured
											</span>
										)}
										<span className='rounded-md bg-white/10 px-2 py-0.5 text-xs capitalize text-slate-300'>
											{l.category || "Uncategorized"}
										</span>
										<span className='font-mono text-xs text-slate-400'>ID: {l._id}</span>
									</div>
									<h2 className='truncate text-xl font-semibold tracking-tight text-white'>{l.title}</h2>
									<p className='mt-0.5 truncate font-mono text-xs text-slate-400'>
										Slug: {l.slug || "N/A"} · Created: {l.createdAt ? new Date(l.createdAt).toLocaleString() : "N/A"}
									</p>
								</div>
								<button
									onClick={() => setInspectingListing(null)}
									className='rounded-lg bg-white/10 p-2 text-slate-300 transition hover:bg-white/20 hover:text-white'
									aria-label='Close inspector'>
									<X size={18} />
								</button>
							</div>

							{/* Modal Body */}
							<div className='flex-1 space-y-6 overflow-y-auto p-6'>
								{/* Media & Quick Financials */}
								<div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
									<div className='space-y-3 lg:col-span-6'>
										<div className='overflow-hidden rounded-xl border border-slate-200 bg-white'>
											<Image
												width={720}
												height={420}
												src={activeImage || l.thumbnail || "/deelzobanner.png"}
												alt={l.title || "Listing image"}
												className='h-64 w-full object-cover'
											/>
										</div>
										{gallery.length > 0 && (
											<div className='flex flex-wrap gap-2'>
												{gallery.map((img, idx) => (
													<button
														key={idx}
														onClick={() => setActiveImage(img)}
														className={`overflow-hidden rounded-lg border-2 transition ${
															(activeImage || l.thumbnail) === img
																? "border-orange-500 ring-2 ring-orange-500/20"
																: "border-slate-200 opacity-80 hover:opacity-100"
														}`}>
														<Image width={72} height={48} src={img} alt={`Thumb ${idx + 1}`} className='h-12 w-18 object-cover' />
													</button>
												))}
											</div>
										)}
									</div>

									<div className='flex flex-col justify-between gap-4 lg:col-span-6'>
										<div className='rounded-xl border border-slate-200 bg-white p-5'>
											<div className='flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4'>
												<div>
													<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>Asking Price</p>
													<p className='mt-1 text-3xl font-bold text-slate-900'>{formatCurrency(l.price)}</p>
												</div>
												{multiple && (
													<span className='rounded-lg bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700 ring-1 ring-inset ring-orange-600/20'>
														{multiple} Annual Multiple
													</span>
												)}
											</div>

											<div className='mt-4 space-y-3'>
												<div>
													<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>Description</p>
													<p className='mt-1 max-h-36 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-slate-700'>
														{l.description || "No description provided."}
													</p>
												</div>

												<div className='pt-2'>
													<p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>Asset Link</p>
													{l.metrics?.assetLink ? (
														<a
															href={l.metrics.assetLink}
															target='_blank'
															rel='noopener noreferrer'
															className='mt-1 inline-flex items-center gap-1.5 break-all text-sm font-medium text-orange-600 hover:text-orange-700 hover:underline'>
															<ExternalLink size={14} className='shrink-0' />
															{l.metrics.assetLink}
														</a>
													) : (
														<p className='mt-1 text-sm text-slate-400'>No asset link provided</p>
													)}
												</div>
											</div>
										</div>
									</div>
								</div>

								{/* All Metrics */}
								<section>
									<h3 className='mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500'>Performance & Bidding Metrics</h3>
									<div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4'>
										{[
											{ label: "Monthly Revenue", value: formatCurrency(l.metrics?.monthlyRevenue), icon: DollarSign },
											{ label: "Annualized Revenue", value: annualizedRev > 0 ? formatCurrency(annualizedRev) : "N/A", icon: BarChart3 },
											{ label: "Revenue Multiple", value: multiple || "N/A", icon: TrendingUp },
											{ label: "Monthly Traffic", value: formatNumber(l.metrics?.monthlyTraffic), icon: Activity },
											{ label: "Followers", value: formatNumber(l.metrics?.followers), icon: Users },
											{ label: "Country", value: l.metrics?.country || "N/A", icon: MapPin },
											{ label: "Age (Months)", value: l.metrics?.age ? `${l.metrics.age} months` : "N/A", icon: Calendar },
											{ label: "Views", value: formatNumber(l.views || 0), icon: Eye },
											{ label: "Bids Count", value: bidsCount, icon: Gavel },
											{ label: "Min Bid Amount", value: formatCurrency(l.minBidAmount), icon: DollarSign },
											{ label: "Allow Bidding", value: l.allowBidding ? "Enabled" : "Disabled", icon: Sparkles },
											{ label: "Featured Listing", value: l.featured ? "Yes" : "No", icon: Star },
										].map((m) => (
											<div key={m.label} className='rounded-xl border border-slate-200 bg-white p-3.5'>
												<p className='flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400'>
													<m.icon size={12} className='text-orange-500' /> {m.label}
												</p>
												<p className='mt-1 truncate text-sm font-semibold text-slate-900' title={String(m.value)}>{m.value}</p>
											</div>
										))}
									</div>
								</section>

								{/* All Details */}
								<section>
									<h3 className='mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500'>Asset & Operational Details</h3>
									<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5'>
										{[
											{ label: "Niche", value: l.details?.niche || "N/A" },
											{ label: "Monetization", value: l.details?.monetization || "N/A" },
											{ label: "Traffic Source", value: l.details?.trafficSource || "N/A" },
											{ label: "Growth Potential", value: l.details?.growthPotential || "N/A" },
											{ label: "Payment Received", value: l.details?.paymentReceived || "N/A" },
											{ label: "Ad Manager", value: l.details?.adManager || "N/A" },
											{ label: "Domain Provider", value: l.details?.domainProvider || "N/A" },
											{ label: "Domain Expiry", value: l.details?.domainExpiry || "N/A" },
											{ label: "Platform", value: l.details?.platform || "N/A" },
											{ label: "Known Issues", value: l.details?.issue || l.details?.knownIssues || "None reported" },
										].map((d) => (
											<div key={d.label} className='rounded-xl border border-slate-200 bg-white p-3.5'>
												<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400'>{d.label}</p>
												<p className='mt-1 break-words text-sm font-medium text-slate-800'>{d.value}</p>
											</div>
										))}
									</div>
								</section>

								{/* Seller Info */}
								<section className='rounded-xl border border-slate-200 bg-white p-5'>
									<h3 className='mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500'>Seller Information</h3>
									<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
										<div>
											<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400'>Name & Verification</p>
											<div className='mt-1 flex items-center gap-2'>
												<span className='text-sm font-semibold text-slate-900'>{seller?.name || "Anonymous"}</span>
												{(seller?.verified || seller?.isVerified) ? (
													<span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700'>
														<ShieldCheck size={12} /> Verified
													</span>
												) : (
													<span className='rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500'>Unverified</span>
												)}
											</div>
										</div>

										<div>
											<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400'>Email</p>
											{seller?.email ? (
												<button
													onClick={() => handleCopy(seller.email, "modal-email")}
													className='mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800 hover:text-orange-600'>
													<span className='truncate max-w-[200px]'>{seller.email}</span>
													{copiedField === "modal-email" ? <Check size={13} className='text-emerald-500' /> : <Copy size={13} className='text-slate-400' />}
												</button>
											) : (
												<p className='mt-1 text-sm text-slate-400'>N/A</p>
											)}
										</div>

										<div>
											<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400'>Phone</p>
											{seller?.phone ? (
												<button
													onClick={() => handleCopy(seller.phone, "modal-phone")}
													className='mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800 hover:text-orange-600'>
													<span>{seller.phone}</span>
													{copiedField === "modal-phone" ? <Check size={13} className='text-emerald-500' /> : <Copy size={13} className='text-slate-400' />}
												</button>
											) : (
												<p className='mt-1 text-sm text-slate-400'>N/A</p>
											)}
										</div>

										<div>
											<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400'>Role</p>
											<p className='mt-1 text-sm font-medium capitalize text-slate-800'>{seller?.role || "user"}</p>
										</div>
									</div>
								</section>

								{/* Bids & Offers */}
								<section className='rounded-xl border border-slate-200 bg-white overflow-hidden'>
									<div className='border-b border-slate-100 bg-slate-50 px-4 py-2.5 flex items-center justify-between'>
										<span className='inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600'>
											<Gavel size={13} className='text-orange-600' />
											Bids &amp; Offers ({Array.isArray(l.bids) ? l.bids.length : 0})
										</span>
									</div>
									{!Array.isArray(l.bids) || l.bids.length === 0 ? (
										<div className='p-5 text-center text-xs text-slate-500'>
											No offers placed on this listing yet.
										</div>
									) : (
										<div className='divide-y divide-slate-100 max-h-64 overflow-y-auto'>
											{l.bids.map((b: any) => {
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
																	{b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ""}
																</span>
															</div>
															{(b.bidder?.email || b.bidder?.phone) && (
																<p className='text-xs text-slate-500 mt-0.5'>
																	{b.bidder?.email || ""}
																	{b.bidder?.email && b.bidder?.phone && b.bidder.phone !== "Hidden" ? " · " : ""}
																	{b.bidder?.phone && b.bidder.phone !== "Hidden" ? b.bidder.phone : ""}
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
																{formatCurrency(b.amount)}
															</p>
															{bStatus === "pending" && (
																<div className='flex items-center gap-1.5'>
																	<button
																		type='button'
																		onClick={async () => {
																			await bidService.updateBidStatus(b._id, "accepted");
																			setListings((prev: any[]) =>
																				prev.map((item) =>
																					item._id === l._id
																						? { ...item, bids: (item.bids || []).map((x: any) => x._id === b._id ? { ...x, status: "accepted" } : x) }
																						: item
																				)
																			);
																			setInspectingListing((prev: any) =>
																				prev ? { ...prev, bids: (prev.bids || []).map((x: any) => x._id === b._id ? { ...x, status: "accepted" } : x) } : prev
																			);
																			toast.success("Offer accepted");
																		}}
																		className='inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-xs font-semibold cursor-pointer'>
																		<Check size={12} /> Accept
																	</button>
																	<button
																		type='button'
																		onClick={async () => {
																			await bidService.updateBidStatus(b._id, "rejected");
																			setListings((prev: any[]) =>
																				prev.map((item) =>
																					item._id === l._id
																						? { ...item, bids: (item.bids || []).map((x: any) => x._id === b._id ? { ...x, status: "rejected" } : x) }
																						: item
																				)
																			);
																			setInspectingListing((prev: any) =>
																				prev ? { ...prev, bids: (prev.bids || []).map((x: any) => x._id === b._id ? { ...x, status: "rejected" } : x) } : prev
																			);
																			toast.success("Offer declined");
																		}}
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
								</section>
							</div>

							{/* Modal Footer Actions */}
							<div className='flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4'>
								<div className='flex flex-wrap items-center gap-2'>
									<button
										onClick={() => handleUpdateStatus(l._id, "active")}
										className='inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700'>
										<CheckCircle size={14} /> Approve
									</button>
									<button
										onClick={() => handleUpdateStatus(l._id, "rejected")}
										className='inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700'>
										<XCircle size={14} /> Reject
									</button>
									<button
										onClick={() => handleUpdateStatus(l._id, "sold")}
										className='inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-700'>
										<ShoppingBag size={14} /> Mark Sold
									</button>
									<button
										onClick={() => handleUpdateStatus(l._id, "draft")}
										className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100'>
										<FileText size={14} /> Draft
									</button>
								</div>

								<div className='flex flex-wrap items-center gap-2'>
									<Link
										href={`/dashboard/edit-listing/${l._id}`}
										className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50'>
										<Edit2 size={14} /> Edit
									</Link>
									<Link
										target='_blank'
										href={`/marketplace/${l.slug || l._id}`}
										className='inline-flex items-center gap-1.5 rounded-lg bg-[#0b1220] px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800'>
										<Eye size={14} /> View Live
									</Link>
									<button
										onClick={() => handleDeleteListing(l._id)}
										className='inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100'>
										<Trash2 size={14} /> Delete
									</button>
								</div>
							</div>
						</div>
					</div>
				);
			})()}
		</DashboardShell>
	);
}
