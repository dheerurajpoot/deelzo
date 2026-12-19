"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	Plus,
	Eye,
	TrendingUp,
	BookOpen,
	Loader2,
	FileText,
	ShoppingBag,
	Star,
	Package,
	BarChart3,
	Wallet,
	Target,
	RefreshCw,
	ExternalLink,
	ShieldCheck,
	Clock,
	Edit,
	Globe,
	Award,
	Gavel,
	Check,
	X,
} from "lucide-react";
import {
	DashboardShell,
	Hero,
	StatCard,
	Panel,
	StatusBadge,
	EmptyState,
	thCls,
	tdCls,
} from "@/components/dashboard-ui";
import { userContext } from "@/context/userContext";
import { userService } from "@/services/userService";
import { listingService } from "@/services/listingService";
import { orderService } from "@/services/orderService";
import { blogService } from "@/services/blogService";
import { bidService } from "@/services/bidService";
import { convertPrice } from "@/lib/currencyUtils";
import { toast } from "sonner";
import Image from "next/image";

const sanitizeUrl = (url?: string) => {
	if (!url) return "";
	const s = url.trim();
	if (/^https?:\/\//i.test(s)) return s;
	if (/^www\./i.test(s)) return `https://${s}`;
	return `https://${s}`;
};

export default function Dashboard() {
	const { user } = userContext();
	const [profile, setProfile] = useState<any>(null);
	const [listings, setListings] = useState<any[]>([]);
	const [orders, setOrders] = useState<any[]>([]);
	const [blogs, setBlogs] = useState<any[]>([]);
	const [bids, setBids] = useState<any[]>([]);
	const [updatingBidId, setUpdatingBidId] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	const loadData = useCallback(
		async (isManual = false) => {
			try {
				if (!user?._id) return;
				if (isManual) setRefreshing(true);
				else setLoading(true);

				const [userData, userListings, userOrders, allBlogs, allBids] = await Promise.all([
					userService.getUser(user._id).catch(() => null),
					listingService.getListings({ seller: user._id, limit: 500 }).catch(() => ({ listings: [] })),
					orderService.getUserOrders(user._id).catch(() => []),
					blogService.getBlogs().catch(() => []),
					bidService.getAllBids().catch(() => []),
				]);

				const listingsArr = Array.isArray(userListings?.listings) ? userListings.listings : [];
				const myListingIds = new Set(listingsArr.map((l: any) => l._id));
				const incomingBids = (Array.isArray(allBids) ? allBids : []).filter(
					(b: any) =>
						b.sellerId === user._id ||
						b.listingObj?.seller === user._id ||
						b.listingObj?.seller?._id === user._id ||
						myListingIds.has(typeof b.listing === "string" ? b.listing : b.listing?._id)
				);

				setProfile(userData);
				setListings(listingsArr);
				setOrders(Array.isArray(userOrders) ? userOrders : []);
				setBids(incomingBids);
				const userBlogs = (Array.isArray(allBlogs) ? allBlogs : []).filter(
					(b: any) => b.author === user._id || b.author?._id === user._id
				);
				setBlogs(userBlogs);

				if (isManual) toast.success("Workspace refreshed");
			} catch (error) {
				console.error("Failed to fetch dashboard data:", error);
				toast.error("Failed to load workspace data");
			} finally {
				setLoading(false);
				setRefreshing(false);
			}
		},
		[user?._id]
	);

	useEffect(() => {
		loadData(false);
	}, [loadData]);

	if (loading) {
		return (
			<DashboardShell role='user' title='Dashboard' breadcrumb={["Workspace", "Dashboard"]}>
				<div className='flex items-center justify-center py-32'>
					<Loader2 className='animate-spin w-8 h-8 text-orange-500' />
				</div>
			</DashboardShell>
		);
	}

	const sortedListings = [...listings].sort(
		(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
	);
	const sortedOrders = [...orders].sort(
		(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
	);
	const sortedBlogs = [...blogs].sort(
		(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
	);

	const totalListings = listings.length;
	const activeListings = listings.filter((l) => l.status === "active").length;
	const pendingListings = listings.filter((l) => l.status === "pending").length;
	const draftListings = listings.filter((l) => l.status === "draft").length;
	const soldListings = listings.filter((l) => l.status === "sold").length;
	const rejectedListings = listings.filter((l) => l.status === "rejected").length;
	const featuredListings = listings.filter((l) => l.featured).length;

	const totalViews = listings.reduce((s, l) => s + (Number(l.views) || 0), 0);
	const totalBids = bids.length;
	const pendingBids = bids.filter((b) => (b.status || "pending") === "pending").length;
	const totalValue = listings.reduce((s, l) => s + (Number(l.price) || 0), 0);

	const handleUpdateBidStatus = async (bidId: string, status: "accepted" | "rejected") => {
		setUpdatingBidId(bidId);
		try {
			await bidService.updateBidStatus(bidId, status);
			setBids((prev) => prev.map((b) => (b._id === bidId ? { ...b, status } : b)));
			toast.success(`Offer ${status}`);
		} catch (err) {
			console.error("Failed to update bid status:", err);
			toast.error("Failed to update offer");
		} finally {
			setUpdatingBidId(null);
		}
	};
	const avgListingPrice = totalListings > 0 ? Math.round(totalValue / totalListings) : 0;
	const totalMonthlyRev = listings.reduce(
		(s, l) => s + (Number(l.metrics?.monthlyRevenue) || 0),
		0
	);

	const completedOrders = orders.filter((o) => o.paymentStatus === "completed" || o.status === "completed");
	const totalSpentINR = completedOrders.reduce(
		(s, o) => s + convertPrice(o.finalAmount || 0, o.currency || "INR", "INR"),
		0
	);

	const publishedBlogs = blogs.filter((b) => b.status === "published").length;
	const pendingBlogs = blogs.filter((b) => b.status === "draft" || b.status === "pending").length;

	// Category distribution
	const catMap = new Map<string, number>();
	listings.forEach((l) => {
		const cat = l.category || "Other";
		catMap.set(cat, (catMap.get(cat) || 0) + 1);
	});
	const categories = Array.from(catMap.entries())
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count)
		.slice(0, 5);

	const recentListings = sortedListings.slice(0, 6);
	const recentBlogs = sortedBlogs.slice(0, 4);
	const recentOrders = sortedOrders.slice(0, 5);

	const planRaw = profile?.currentPlan || profile?.plan || user?.currentPlan || "free";
	const planLabel = planRaw && planRaw !== "free" ? planRaw.charAt(0).toUpperCase() + planRaw.slice(1) : "Free";
	const isVerified = Boolean(profile?.verified ?? (user as any)?.verified);
	const rating = Number(profile?.rating || 0).toFixed(1);
	const reviewsCount = Number(profile?.reviews || 0);

	return (
		<DashboardShell
			role='user'
			title='My Workspace'
			breadcrumb={["Workspace", "Dashboard"]}
			description='Monitor your digital asset portfolio, incoming bids, shop purchases, and editorial articles.'
			actions={
				<>
					<Button
						variant='outline'
						size='sm'
						onClick={() => loadData(true)}
						disabled={refreshing}
						className='gap-2 cursor-pointer'>
						<RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
						Refresh
					</Button>
					<Link href='/dashboard/add-blog'>
						<Button variant='outline' size='sm' className='gap-2 cursor-pointer'>
							<BookOpen size={14} /> Write blog
						</Button>
					</Link>
					<Link href='/dashboard/create-listing'>
						<Button size='sm' className='gap-2 bg-orange-600 hover:bg-orange-700 text-white cursor-pointer'>
							<Plus size={14} /> Create listing
						</Button>
					</Link>
				</>
			}>
			<Hero
				chips={[
					"SELLER WORKSPACE",
					`${planLabel} Plan`,
					isVerified ? "Verified Seller" : "Standard Account",
					`${activeListings} Live Assets`,
				]}
				title={
					<>
						Welcome back,{" "}
						<span className='text-orange-400'>{user?.name?.split(" ")[0] || "Creator"}</span>
					</>
				}
				subtitle='Track your live marketplace listings, inspect site performance, manage shop orders, and publish articles from one unified dashboard.'>
				<Link href='/dashboard/create-listing'>
					<Button className='bg-orange-600 hover:bg-orange-700 text-white gap-2 cursor-pointer'>
						<Plus size={14} /> New Listing
					</Button>
				</Link>
				<Link href='/dashboard/listings'>
					<Button
						variant='outline'
						className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white cursor-pointer'>
						Manage Listings
					</Button>
				</Link>
				<Link href={`/profile/${user?._id}`}>
					<Button
						variant='outline'
						className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white cursor-pointer'>
						Public Profile
					</Button>
				</Link>
			</Hero>

			{/* Primary KPIs */}
			<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4'>
				<StatCard
					label='Portfolio Value'
					value={`$${totalValue.toLocaleString()}`}
					icon={Wallet}
					tone='emerald'
					hint={`Avg $${avgListingPrice.toLocaleString()} · $${totalMonthlyRev.toLocaleString()}/mo rev`}
					href='/dashboard/listings'
				/>
				<StatCard
					label='My Listings'
					value={totalListings}
					icon={Package}
					tone='sky'
					hint={`${activeListings} active · ${pendingListings} pending · ${featuredListings} featured`}
					href='/dashboard/listings'
				/>
				<StatCard
					label='Total Views & Bids'
					value={totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}K` : totalViews.toLocaleString()}
					icon={Eye}
					tone='violet'
					hint={`${totalBids} bids received · ${soldListings} sold`}
					href='/dashboard/listings'
				/>
				<StatCard
					label='Shop Orders'
					value={orders.length}
					icon={ShoppingBag}
					tone='amber'
					hint={`${completedOrders.length} completed · ₹${Math.round(totalSpentINR).toLocaleString("en-IN")} spent`}
					href='/dashboard/orders'
				/>
			</div>

			{/* Secondary Account & Content KPIs */}
			<div className='grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6'>
				<StatCard
					label='Active Listings'
					value={activeListings}
					icon={TrendingUp}
					tone='emerald'
					hint={`${totalListings ? Math.round((activeListings / totalListings) * 100) : 0}% live rate`}
					href='/dashboard/listings'
				/>
				<StatCard
					label='Pending Review'
					value={pendingListings}
					icon={Clock}
					tone='amber'
					hint={`${draftListings} drafts · ${rejectedListings} rejected`}
					href='/dashboard/listings'
				/>
				<StatCard
					label='Published Blogs'
					value={publishedBlogs}
					icon={BookOpen}
					tone='sky'
					hint={`${blogs.length} total · ${pendingBlogs} draft/pending`}
					href='/dashboard/blogs'
				/>
				<StatCard
					label='Seller Rating'
					value={`${rating} ★`}
					icon={Award}
					tone='violet'
					hint={`${reviewsCount} reviews · ${isVerified ? "Verified" : "Unverified"}`}
					href='/dashboard/profile'
				/>
			</div>

			<div className='grid gap-6 lg:grid-cols-3'>
				{/* Left 2 Columns */}
				<div className='lg:col-span-2 space-y-6 min-w-0'>
					{/* Recent Listings */}
					<Panel
						title='Your Recent Listings'
						subtitle={`Showing latest ${recentListings.length} of ${totalListings} assets`}
						action={{ label: "Manage all", href: "/dashboard/listings" }}
						flush>
						{recentListings.length === 0 ? (
							<div>
								<EmptyState
									icon={FileText}
									title='No listings yet'
									text='Create your first listing to start selling on Deelzo.'
								/>
								<div className='pb-8 text-center'>
									<Link href='/dashboard/create-listing'>
										<Button size='sm' className='bg-orange-600 hover:bg-orange-700 text-white cursor-pointer'>
											<Plus size={14} className='mr-1.5' /> Create listing
										</Button>
									</Link>
								</div>
							</div>
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[640px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Asset</th>
											<th className={thCls}>Site URL</th>
											<th className={thCls}>Price &amp; Rev</th>
											<th className={thCls}>Engagement</th>
											<th className={thCls}>Status</th>
											<th className={`${thCls} text-right`}>Actions</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentListings.map((l) => {
											const siteUrl = l.metrics?.assetLink;
											const bidsCount = l.bids?.length ?? l.bidsCount ?? 0;
											return (
												<tr key={l._id} className='hover:bg-orange-50/30 transition-colors'>
													<td className={tdCls}>
														<div className='flex items-center gap-3 min-w-0'>
															<Image
																src={l.thumbnail || l.images?.[0] || "/deelzobanner.png"}
																alt={l.title}
																width={40}
																height={40}
																className='w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0'
															/>
															<div className='min-w-0'>
																<div className='flex items-center gap-1'>
																	<p className='font-semibold text-slate-900 truncate max-w-[180px]'>
																		{l.title}
																	</p>
																	{l.featured && (
																		<Star
																			size={11}
																			className='text-orange-500 fill-orange-500 shrink-0'
																		/>
																	)}
																</div>
																<p className='text-[11px] text-slate-500'>
																	{l.category} ·{" "}
																	{l.createdAt
																		? new Date(l.createdAt).toLocaleDateString("en-IN")
																		: "N/A"}
																</p>
															</div>
														</div>
													</td>
													<td className={tdCls}>
														{siteUrl ? (
															<a
																href={sanitizeUrl(siteUrl)}
																target='_blank'
																rel='noopener noreferrer'
																className='inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline max-w-[150px] truncate'>
																<Globe size={11} className='shrink-0' />
																<span className='truncate'>
																	{siteUrl.replace(/^https?:\/\/(www\.)?/i, "")}
																</span>
															</a>
														) : (
															<span className='text-xs text-slate-400'>—</span>
														)}
													</td>
													<td className={`${tdCls} whitespace-nowrap`}>
														<p className='font-semibold text-slate-900'>
															${Number(l.price || 0).toLocaleString()}
														</p>
														{l.metrics?.monthlyRevenue ? (
															<p className='text-[11px] text-emerald-700 font-medium'>
																${Number(l.metrics.monthlyRevenue).toLocaleString()}/mo
															</p>
														) : null}
													</td>
													<td className={`${tdCls} whitespace-nowrap text-xs text-slate-600`}>
														<span className='inline-flex items-center gap-1 mr-2'>
															<Eye size={12} className='text-slate-400' />
															{(l.views || 0).toLocaleString()}
														</span>
														<span className='text-slate-400'>· {bids.filter((b) => (typeof b.listing === "string" ? b.listing : b.listing?._id) === l._id).length || bidsCount} bids</span>
													</td>
													<td className={tdCls}>
														<StatusBadge status={l.status} />
													</td>
													<td className={`${tdCls} text-right whitespace-nowrap`}>
														<div className='inline-flex items-center gap-1'>
															<Link
																href={`/dashboard/edit-listing/${l._id}`}
																className='rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:border-orange-300 hover:text-orange-600 inline-flex items-center gap-1'>
																<Edit size={11} /> Edit
															</Link>
															<Link
																href={`/marketplace/${l.slug || l._id}`}
																target='_blank'
																className='rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 inline-flex items-center gap-1'>
																<ExternalLink size={11} />
															</Link>
														</div>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
						)}
					</Panel>

					{/* Incoming Bids & Offers */}
					<Panel
						title='Incoming Bids & Offers'
						subtitle={`${pendingBids} pending · ${bids.length} total offers received`}
						flush>
						{bids.length === 0 ? (
							<EmptyState
								icon={Gavel}
								title='No offers received yet'
								text='When buyers submit offers on your listings, they will appear here.'
							/>
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[600px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Listing</th>
											<th className={thCls}>Bidder</th>
											<th className={thCls}>Offer</th>
											<th className={thCls}>Status</th>
											<th className={`${thCls} text-right`}>Action</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{bids.slice(0, 8).map((b) => {
											const status = b.status || "pending";
											const listingSlug = b.listingObj?.slug || (typeof b.listing === "string" ? b.listing : b.listing?._id);
											return (
												<tr key={b._id} className='hover:bg-orange-50/30 transition-colors'>
													<td className={tdCls}>
														<Link
															href={`/marketplace/${listingSlug}`}
															target='_blank'
															className='font-semibold text-slate-900 hover:text-orange-600 truncate max-w-[180px] block'>
															{b.listingObj?.title || "Listing"}
														</Link>
														{b.message && (
															<p className='text-[11px] text-slate-500 truncate max-w-[200px]'>
																&ldquo;{b.message}&rdquo;
															</p>
														)}
													</td>
													<td className={tdCls}>
														<p className='text-xs font-medium text-slate-800'>
															{b.bidder?.name || b.bidderName || "Buyer"}
														</p>
														<p className='text-[11px] text-slate-400'>
															{b.bidder?.phone && b.bidder.phone !== "Hidden"
																? b.bidder.phone
																: b.bidder?.email || new Date(b.createdAt).toLocaleDateString("en-IN")}
														</p>
													</td>
													<td className={`${tdCls} whitespace-nowrap`}>
														<p className='font-bold text-slate-900'>
															${Number(b.amount || 0).toLocaleString()}
														</p>
														{b.listingObj?.price && (
															<p className='text-[11px] text-slate-400'>
																Ask: ${Number(b.listingObj.price).toLocaleString()}
															</p>
														)}
													</td>
													<td className={tdCls}>
														<StatusBadge status={status} />
													</td>
													<td className={`${tdCls} text-right whitespace-nowrap`}>
														{status === "pending" ? (
															<div className='inline-flex items-center gap-1'>
																<button
																	type='button'
																	disabled={updatingBidId === b._id}
																	onClick={() => handleUpdateBidStatus(b._id, "accepted")}
																	className='inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50'>
																	<Check size={11} /> Accept
																</button>
																<button
																	type='button'
																	disabled={updatingBidId === b._id}
																	onClick={() => handleUpdateBidStatus(b._id, "rejected")}
																	className='inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50'>
																	<X size={11} /> Decline
																</button>
															</div>
														) : (
															<span className='text-xs text-slate-400'>
																{new Date(b.createdAt).toLocaleDateString("en-IN")}
															</span>
														)}
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
						)}
					</Panel>

					{/* Recent Orders */}
					<Panel
						title='Recent Purchases & Orders'
						subtitle={`Showing latest ${recentOrders.length} of ${orders.length} orders`}
						action={{ label: "View all", href: "/dashboard/orders" }}
						flush>
						{recentOrders.length === 0 ? (
							<EmptyState
								icon={ShoppingBag}
								title='No orders yet'
								text='Digital products and services you purchase will appear here.'
							/>
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[540px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Order</th>
											<th className={thCls}>Amount</th>
											<th className={thCls}>Payment</th>
											<th className={thCls}>Status</th>
											<th className={`${thCls} text-right`}>Date</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentOrders.map((o) => (
											<tr key={o._id} className='hover:bg-orange-50/30 transition-colors'>
												<td className={tdCls}>
													<p className='font-semibold text-slate-900 truncate max-w-[220px]'>
														{o.productSnapshot?.title || `Order #${o.orderId}`}
													</p>
													<p className='text-[11px] text-slate-500'>#{o.orderId}</p>
												</td>
												<td className={`${tdCls} font-semibold text-slate-900 whitespace-nowrap`}>
													{o.currency === "USD" ? "$" : "₹"}
													{(o.finalAmount || 0).toLocaleString()}
												</td>
												<td className={tdCls}>
													<StatusBadge status={o.paymentStatus || "pending"} />
												</td>
												<td className={tdCls}>
													<StatusBadge status={o.status} />
												</td>
												<td className={`${tdCls} text-right text-xs text-slate-500 whitespace-nowrap`}>
													{new Date(o.createdAt).toLocaleDateString("en-IN")}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>
				</div>

				{/* Right Column */}
				<div className='space-y-6'>
					{/* Listing Breakdown */}
					<Panel title='Portfolio Status' subtitle={`${totalListings} total listings`}>
						<div className='space-y-3.5'>
							{[
								{ l: "Active", n: activeListings, c: "bg-emerald-500" },
								{ l: "Pending Review", n: pendingListings, c: "bg-amber-500" },
								{ l: "Draft", n: draftListings, c: "bg-slate-400" },
								{ l: "Sold", n: soldListings, c: "bg-violet-500" },
								{ l: "Rejected", n: rejectedListings, c: "bg-rose-500" },
							].map((r) => (
								<div key={r.l}>
									<div className='flex justify-between text-xs sm:text-sm mb-1'>
										<span className='text-slate-600 font-medium'>{r.l}</span>
										<span className='font-semibold text-slate-900'>
											{r.n}{" "}
											<span className='text-[11px] font-normal text-slate-400'>
												({totalListings ? Math.round((r.n / totalListings) * 100) : 0}%)
											</span>
										</span>
									</div>
									<div className='h-2 rounded-full bg-slate-100 overflow-hidden'>
										<div
											className={`h-full rounded-full ${r.c}`}
											style={{ width: `${totalListings ? (r.n / totalListings) * 100 : 0}%` }}
										/>
									</div>
								</div>
							))}
						</div>
					</Panel>

					{/* Portfolio Categories */}
					{categories.length > 0 && (
						<Panel title='Asset Categories' subtitle='Your listings by asset type'>
							<div className='space-y-3'>
								{categories.map((cat) => {
									const pct = totalListings ? Math.round((cat.count / totalListings) * 100) : 0;
									return (
										<div key={cat.name}>
											<div className='flex justify-between text-xs mb-1'>
												<span className='font-medium text-slate-700 truncate max-w-[160px]'>
													{cat.name}
												</span>
												<span className='text-slate-500'>
													<strong className='text-slate-900'>{cat.count}</strong> ({pct}%)
												</span>
											</div>
											<div className='h-1.5 rounded-full bg-slate-100 overflow-hidden'>
												<div
													className='h-full rounded-full bg-[#0b1220]'
													style={{ width: `${pct}%` }}
												/>
											</div>
										</div>
									);
								})}
							</div>
						</Panel>
					)}

					{/* Your Blogs */}
					<Panel
						title='Your Blog Articles'
						subtitle={`${publishedBlogs} of ${blogs.length} published`}
						action={{ label: "Manage", href: "/dashboard/blogs" }}
						flush>
						{recentBlogs.length === 0 ? (
							<EmptyState icon={BookOpen} title='No posts yet' />
						) : (
							<ul className='divide-y divide-slate-100'>
								{recentBlogs.map((b) => (
									<li key={b._id} className='px-5 py-3 flex items-center justify-between gap-3'>
										<div className='min-w-0'>
											<p className='text-xs font-semibold text-slate-900 truncate'>{b.title}</p>
											<p className='text-[11px] text-slate-500'>
												{new Date(b.createdAt).toLocaleDateString("en-IN")}
											</p>
										</div>
										<StatusBadge status={b.status} />
									</li>
								))}
							</ul>
						)}
					</Panel>

					{/* Quick Links */}
					<Panel title='Quick Actions'>
						<div className='grid grid-cols-2 gap-2'>
							{[
								{ l: "New listing", h: "/dashboard/create-listing", i: Plus },
								{ l: "My listings", h: "/dashboard/listings", i: Package },
								{ l: "My orders", h: "/dashboard/orders", i: ShoppingBag },
								{ l: "Edit profile", h: "/dashboard/profile", i: BarChart3 },
								{ l: "Browse market", h: "/marketplace", i: Star },
								{ l: "Verified status", h: "/dashboard/profile", i: ShieldCheck },
							].map((a) => (
								<Link
									key={a.l}
									href={a.h}
									className='flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 hover:border-orange-300 hover:bg-orange-50/50 hover:text-orange-700 transition'>
									<a.i size={15} className='text-orange-600 shrink-0' />
									<span className='truncate'>{a.l}</span>
								</Link>
							))}
						</div>
					</Panel>
				</div>
			</div>
		</DashboardShell>
	);
}
