"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
	CheckCircle,
	XCircle,
	Clock,
	Users,
	TrendingUp,
	AlertCircle,
	DollarSign,
	BarChart3,
	Shield,
	Zap,
	Activity,
	Package,
	Newspaper,
	ExternalLink,
	RefreshCw,
	ArrowRight,
	Edit3,
	Eye,
	Star,
	Ban,
	Tag,
	Layers,
	ShoppingBag,
	Globe,
	UserCheck,
	Gavel,
	Check,
	X,
} from "lucide-react";
import {
	Hero,
	DashboardShell,
	StatCard,
	Panel,
	StatusBadge,
	EmptyState,
	thCls,
	tdCls,
} from "@/components/dashboard-ui";
import { listingService } from "@/services/listingService";
import { userService } from "@/services/userService";
import { blogService } from "@/services/blogService";
import { orderService } from "@/services/orderService";
import { productService } from "@/services/productService";
import { bidService } from "@/services/bidService";
import { userContext } from "@/context/userContext";
import { convertPrice } from "@/lib/currencyUtils";
import { toast } from "sonner";
import Link from "next/link";

interface Listing {
	_id: string;
	title: string;
	description: string;
	price: number;
	status: "pending" | "active" | "rejected" | "sold";
	category: string;
	featured?: boolean;
	views?: number;
	seller?: { name?: string; email?: string };
	createdAt: string;
	slug?: string;
	thumbnail?: string;
	metrics?: {
		monthlyRevenue?: number;
		monthlyTraffic?: number;
		followers?: number;
		age?: number;
		assetLink?: string;
	};
}

interface Order {
	_id: string;
	orderId: string;
	finalAmount: number;
	currency: string;
	paymentStatus: string;
	paymentMethod?: string;
	status: string;
	createdAt: string;
	user?: { name?: string; email?: string };
	productSnapshot?: { title?: string };
}

interface Blog {
	_id: string;
	title: string;
	excerpt?: string;
	category?: string;
	status: "draft" | "published" | "pending";
	author?: { name?: string };
	createdAt: string;
	slug?: string;
}

interface UserRecord {
	_id: string;
	name?: string;
	email?: string;
	avatar?: string;
	role?: string;
	verified?: boolean;
	isBlocked?: boolean;
	isPremium?: boolean;
	plan?: string;
	currentPlan?: string;
	createdAt?: string;
}

export default function AdminPanel() {
	const { user } = userContext();
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [listings, setListings] = useState<Listing[]>([]);
	const [recentOrders, setRecentOrders] = useState<Order[]>([]);
	const [recentUsers, setRecentUsers] = useState<UserRecord[]>([]);
	const [recentBlogs, setRecentBlogs] = useState<Blog[]>([]);
	const [recentBids, setRecentBids] = useState<any[]>([]);
	const [updatingBidId, setUpdatingBidId] = useState<string | null>(null);
	const [categoryBreakdown, setCategoryBreakdown] = useState<
		{ name: string; count: number; value: number }[]
	>([]);
	const [stats, setStats] = useState({
		totalListings: 0,
		activeListings: 0,
		pendingListings: 0,
		rejectedListings: 0,
		soldListings: 0,
		featuredListings: 0,
		totalViews: 0,
		avgListingPrice: 0,
		totalMarketplaceValue: 0,
		totalMonthlyRevListed: 0,
		totalUsers: 0,
		verifiedUsers: 0,
		blockedUsers: 0,
		premiumUsers: 0,
		adminUsers: 0,
		newUsers7d: 0,
		totalRevenueINR: 0,
		totalRevenueUSD: 0,
		avgOrderValueINR: 0,
		totalBlogs: 0,
		publishedBlogs: 0,
		pendingBlogs: 0,
		totalProducts: 0,
		publishedProducts: 0,
		draftProducts: 0,
		orderStats: {
			pending: 0,
			processing: 0,
			completed: 0,
			cancelled: 0,
		},
	});

	const fetchData = useCallback(
		async (isManual = false) => {
			try {
				if (!user) return;
				if (isManual) setRefreshing(true);
				else setLoading(true);

				const [allListingsRes, allUsers, allBlogs, allOrders, allProductsRes, allBids] =
					await Promise.all([
						listingService.getListings({ limit: 1000 }),
						userService.getAllUsers(),
						blogService.getBlogs(),
						orderService.getAllOrders(),
						productService.getProducts({ limit: 1000 }),
						bidService.getAllBids().catch(() => []),
					]);

				setRecentBids(Array.isArray(allBids) ? allBids : []);

				const allListings: Listing[] = Array.isArray(allListingsRes?.listings)
					? allListingsRes.listings
					: [];
				const usersList: UserRecord[] = Array.isArray(allUsers) ? allUsers : [];
				const blogsList: Blog[] = Array.isArray(allBlogs) ? allBlogs : [];
				const ordersList: Order[] = Array.isArray(allOrders) ? allOrders : [];
				const productsList: any[] = Array.isArray(allProductsRes?.products)
					? allProductsRes.products
					: [];

				const activeListings = allListings.filter((l) => l.status === "active");
				const pendingListings = allListings.filter((l) => l.status === "pending");
				const rejectedListings = allListings.filter((l) => l.status === "rejected");
				const soldListings = allListings.filter((l) => l.status === "sold");
				const featuredListings = allListings.filter((l) => l.featured);

				const totalViews = allListings.reduce((acc, l) => acc + (Number(l.views) || 0), 0);
				const totalMarketplaceValue = allListings.reduce(
					(acc, l) => acc + (Number(l.price) || 0),
					0
				);
				const avgListingPrice =
					allListings.length > 0 ? Math.round(totalMarketplaceValue / allListings.length) : 0;
				const totalMonthlyRevListed = allListings.reduce(
					(acc, l) => acc + (Number(l.metrics?.monthlyRevenue) || 0),
					0
				);

				// Category distribution
				const catMap = new Map<string, { count: number; value: number }>();
				allListings.forEach((l) => {
					const cat = l.category || "Other";
					const prev = catMap.get(cat) || { count: 0, value: 0 };
					catMap.set(cat, {
						count: prev.count + 1,
						value: prev.value + (Number(l.price) || 0),
					});
				});
				const catSorted = Array.from(catMap.entries())
					.map(([name, data]) => ({ name, ...data }))
					.sort((a, b) => b.count - a.count)
					.slice(0, 6);
				setCategoryBreakdown(catSorted);

				// Users metrics
				const now = Date.now();
				const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
				const verifiedUsers = usersList.filter((u) => u.verified);
				const blockedUsers = usersList.filter((u) => u.isBlocked);
				const premiumUsers = usersList.filter(
					(u) => u.isPremium || (u.plan && u.plan !== "free") || (u.currentPlan && u.currentPlan !== "free")
				);
				const adminUsers = usersList.filter((u) => u.role === "admin");
				const newUsers7d = usersList.filter((u) => {
					if (!u.createdAt) return false;
					const ts = new Date(u.createdAt).getTime();
					return !Number.isNaN(ts) && now - ts <= sevenDaysMs;
				});

				// Orders & Revenue
				const completedPaidOrders = ordersList.filter((o) => o.paymentStatus === "completed");
				const totalRevenueINR = completedPaidOrders.reduce(
					(acc, o) => acc + convertPrice(o.finalAmount || 0, o.currency || "INR", "INR"),
					0
				);
				const totalRevenueUSD = completedPaidOrders.reduce(
					(acc, o) => acc + convertPrice(o.finalAmount || 0, o.currency || "INR", "USD"),
					0
				);
				const avgOrderValueINR =
					completedPaidOrders.length > 0
						? Math.round(totalRevenueINR / completedPaidOrders.length)
						: 0;

				// Sort recents by createdAt desc
				const sortedListings = [...allListings].sort(
					(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
				);
				const sortedOrders = [...ordersList].sort(
					(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
				);
				const sortedUsers = [...usersList].sort(
					(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
				);
				const sortedBlogs = [...blogsList].sort(
					(a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
				);

				setListings(sortedListings.slice(0, 8));
				setRecentOrders(sortedOrders.slice(0, 6));
				setRecentUsers(sortedUsers.slice(0, 6));
				setRecentBlogs(sortedBlogs.slice(0, 5));

				setStats({
					totalListings: allListings.length,
					activeListings: activeListings.length,
					pendingListings: pendingListings.length,
					rejectedListings: rejectedListings.length,
					soldListings: soldListings.length,
					featuredListings: featuredListings.length,
					totalViews,
					avgListingPrice,
					totalMarketplaceValue,
					totalMonthlyRevListed,
					totalUsers: usersList.length,
					verifiedUsers: verifiedUsers.length,
					blockedUsers: blockedUsers.length,
					premiumUsers: premiumUsers.length,
					adminUsers: adminUsers.length,
					newUsers7d: newUsers7d.length,
					totalRevenueINR,
					totalRevenueUSD,
					avgOrderValueINR,
					totalBlogs: blogsList.length,
					publishedBlogs: blogsList.filter((b) => b.status === "published").length,
					pendingBlogs: blogsList.filter((b) => b.status === "draft" || b.status === "pending").length,
					totalProducts: allProductsRes?.total ?? productsList.length,
					publishedProducts: productsList.filter((p) => p.status !== "draft").length,
					draftProducts: productsList.filter((p) => p.status === "draft").length,
					orderStats: {
						pending: ordersList.filter((o) => o.status === "pending").length,
						processing: ordersList.filter((o) => o.status === "processing").length,
						completed: ordersList.filter((o) => o.status === "completed").length,
						cancelled: ordersList.filter((o) => o.status === "cancelled").length,
					},
				});

				if (isManual) toast.success("Dashboard metrics refreshed");
			} catch (error) {
				console.error("Failed to fetch dashboard data:", error);
				toast.error("Error loading dashboard metrics");
			} finally {
				setLoading(false);
				setRefreshing(false);
			}
		},
		[user]
	);

	useEffect(() => {
		fetchData(false);
	}, [fetchData]);

	const pendingItemsCount = stats.pendingListings + stats.pendingBlogs;
	const orderTotal = Object.values(stats.orderStats).reduce((a, b) => a + b, 0);
	const approvalRate =
		stats.totalListings > 0 ? Math.round((stats.activeListings / stats.totalListings) * 100) : 0;
	const verifiedRate =
		stats.totalUsers > 0 ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100) : 0;
	const orderCompletionRate =
		orderTotal > 0 ? Math.round((stats.orderStats.completed / orderTotal) * 100) : 0;
	const pendingBidsCount = recentBids.filter((b) => (b.status || "pending") === "pending").length;
	const handleUpdateBidStatus = async (bidId: string, status: "accepted" | "rejected") => {
		setUpdatingBidId(bidId);
		try {
			await bidService.updateBidStatus(bidId, status);
			setRecentBids((prev) => prev.map((b) => (b._id === bidId ? { ...b, status } : b)));
			toast.success(`Bid ${status}`);
		} catch (err) {
			console.error("Failed to update bid status:", err);
			toast.error("Failed to update bid");
		} finally {
			setUpdatingBidId(null);
		}
	};
	const money = (o: Order) =>
		`${o.currency === "USD" ? "$" : "₹"}${(o.finalAmount || 0).toLocaleString()}`;

	return (
		<DashboardShell
			role='admin'
			title='Admin Command Center'
			breadcrumb={["Admin", "Overview"]}
			description={`Welcome back${user?.name ? ", " + user.name : ""}. Live platform telemetry across marketplace listings, users, orders, shop products, and editorial content.`}
			actions={
				<>
					<Button
						variant='outline'
						size='sm'
						onClick={() => fetchData(true)}
						disabled={refreshing}
						className='gap-2 cursor-pointer'>
						<RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
						{refreshing ? "Refreshing..." : "Refresh"}
					</Button>
					<Link href='/'>
						<Button size='sm' className='gap-2 bg-[#0b1220] hover:bg-slate-800 text-white cursor-pointer'>
							View site <ExternalLink size={14} />
						</Button>
					</Link>
				</>
			}>
			<Hero
				chips={[
					"DEELZO COMMAND CENTER",
					"Platform operational",
					`${stats.totalUsers} members`,
					`${stats.activeListings} live assets`,
				]}
				title={
					<>
						Welcome back,{" "}
						<span className='text-orange-400'>{user?.name?.split(" ")[0] || "Admin"}</span>
					</>
				}
				subtitle='Monitor real-time marketplace liquidity, review pending asset submissions, inspect orders, and manage members from one unified console.'>
				<Link href='/admin/listings?filter=pending'>
					<Button className='bg-orange-600 hover:bg-orange-700 text-white gap-2 cursor-pointer'>
						Review pending ({pendingItemsCount}) <ArrowRight size={14} />
					</Button>
				</Link>
				<Link href='/admin/users'>
					<Button
						variant='outline'
						className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white cursor-pointer'>
						Manage Users
					</Button>
				</Link>
				<Link href='/admin/orders'>
					<Button
						variant='outline'
						className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white cursor-pointer'>
						Orders
					</Button>
				</Link>
			</Hero>

			{pendingItemsCount > 0 && (
				<Link
					href='/admin/listings?filter=pending'
					className='mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 hover:bg-amber-100/70 transition'>
					<AlertCircle size={18} className='text-amber-600 shrink-0' />
					<span className='flex-1 min-w-[220px]'>
						<strong>{pendingItemsCount} items</strong> awaiting moderation ({stats.pendingListings} pending listings,{" "}
						{stats.pendingBlogs} draft/pending blogs).
					</span>
					<span className='font-semibold inline-flex items-center gap-1 text-amber-800'>
						Open review queue <ArrowRight size={14} />
					</span>
				</Link>
			)}

			{/* Primary Executive KPIs (Row 1) */}
			<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4'>
				<StatCard
					label='Shop Revenue'
					value={`₹${Math.round(stats.totalRevenueINR).toLocaleString("en-IN")}`}
					icon={DollarSign}
					tone='emerald'
					hint={`~$${Math.round(stats.totalRevenueUSD).toLocaleString()} USD · Avg ₹${stats.avgOrderValueINR.toLocaleString("en-IN")}`}
					href='/admin/orders'
				/>
				<StatCard
					label='Marketplace Inventory'
					value={`$${stats.totalMarketplaceValue.toLocaleString()}`}
					icon={TrendingUp}
					tone='sky'
					hint={`Avg $${stats.avgListingPrice.toLocaleString()} · $${stats.totalMonthlyRevListed.toLocaleString()}/mo rev`}
					href='/admin/listings'
				/>
				<StatCard
					label='Registered Members'
					value={stats.totalUsers.toLocaleString()}
					icon={Users}
					tone='violet'
					hint={`${stats.verifiedUsers} verified (${verifiedRate}%) · +${stats.newUsers7d} in 7d`}
					href='/admin/users'
				/>
				<StatCard
					label='Total Orders'
					value={orderTotal.toLocaleString()}
					icon={ShoppingBag}
					tone='amber'
					hint={`${stats.orderStats.completed} completed (${orderCompletionRate}%) · ${stats.orderStats.pending} pending`}
					href='/admin/orders'
				/>
			</div>

			{/* Secondary Operational KPIs (Row 2) */}
			<div className='grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 mb-6'>
				<StatCard
					label='Live Listings'
					value={stats.activeListings.toLocaleString()}
					icon={CheckCircle}
					tone='emerald'
					hint={`${stats.totalListings} total · ${stats.featuredListings} featured`}
					href='/admin/listings?filter=active'
				/>
				<StatCard
					label='Pending Queue'
					value={stats.pendingListings.toLocaleString()}
					icon={Clock}
					tone='amber'
					hint={`${stats.rejectedListings} rejected · ${stats.soldListings} sold`}
					href='/admin/listings?filter=pending'
				/>
				<StatCard
					label='Views & Bids'
					value={stats.totalViews.toLocaleString()}
					icon={Eye}
					tone='sky'
					hint={`${recentBids.length} bids (${pendingBidsCount} pending)`}
					href='/admin/listings'
				/>
				<StatCard
					label='Premium & Admins'
					value={stats.premiumUsers.toLocaleString()}
					icon={Shield}
					tone='violet'
					hint={`${stats.adminUsers} admins · ${stats.blockedUsers} blocked`}
					href='/admin/users'
				/>
				<StatCard
					label='Shop Products'
					value={stats.totalProducts.toLocaleString()}
					icon={Zap}
					tone='sky'
					hint={`${stats.publishedProducts} live · ${stats.draftProducts} drafts`}
					href='/admin/products'
				/>
				<StatCard
					label='Editorial Blogs'
					value={stats.totalBlogs.toLocaleString()}
					icon={Newspaper}
					tone='emerald'
					hint={`${stats.publishedBlogs} published · ${stats.pendingBlogs} pending`}
					href='/admin/blogs'
				/>
			</div>

			{/* Main 3-Column Operational Grid */}
			<div className='grid gap-6 lg:grid-cols-3'>
				{/* Left 2 Columns: Tables */}
				<div className='lg:col-span-2 space-y-6 min-w-0'>
					{/* Recent Listings */}
					<Panel
						title='Recent Marketplace Listings'
						subtitle={`Showing latest ${listings.length} of ${stats.totalListings} asset submissions`}
						action={{ label: "Manage all", href: "/admin/listings" }}
						flush>
						{loading ? (
							<div className='p-6 space-y-3'>
								{Array.from({ length: 4 }).map((_, i) => (
									<div key={i} className='h-12 bg-slate-100 rounded-lg animate-pulse' />
								))}
							</div>
						) : listings.length === 0 ? (
							<EmptyState
								icon={Package}
								title='No listings yet'
								text='New submissions will appear here.'
							/>
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[640px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Asset</th>
											<th className={thCls}>Seller</th>
											<th className={thCls}>Price &amp; Rev</th>
											<th className={thCls}>Views</th>
											<th className={thCls}>Status</th>
											<th className={`${thCls} text-right`}>Inspect</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{listings.map((l) => (
											<tr key={l._id} className='hover:bg-orange-50/30 transition-colors'>
												<td className={tdCls}>
													<div className='flex items-center gap-3 min-w-0'>
														<img
															src={l.thumbnail || "/deelzobanner.png"}
															alt=''
															className='w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0'
														/>
														<div className='min-w-0'>
															<div className='flex items-center gap-1.5'>
																<p className='font-semibold text-slate-900 truncate max-w-[200px]'>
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
																{l.category} · {new Date(l.createdAt).toLocaleDateString("en-IN")}
															</p>
														</div>
													</div>
												</td>
												<td className={tdCls}>
													<p className='text-xs font-medium text-slate-700 truncate max-w-[120px]'>
														{l.seller?.name || "—"}
													</p>
												</td>
												<td className={tdCls}>
													<p className='font-semibold text-slate-900'>
														${(l.price || 0).toLocaleString()}
													</p>
													{l.metrics?.monthlyRevenue ? (
														<p className='text-[11px] text-emerald-700 font-medium'>
															${Number(l.metrics.monthlyRevenue).toLocaleString()}/mo
														</p>
													) : null}
												</td>
												<td className={tdCls}>
													<span className='inline-flex items-center gap-1 text-xs text-slate-600'>
														<Eye size={12} className='text-slate-400' />
														{(l.views || 0).toLocaleString()}
													</span>
												</td>
												<td className={tdCls}>
													<StatusBadge status={l.status} />
												</td>
												<td className={`${tdCls} text-right`}>
													<Link
														href={`/marketplace/${l.slug || l._id}`}
														target='_blank'
														className='inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-orange-300 hover:text-orange-600 transition-colors'>
														View <ExternalLink size={11} />
													</Link>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>

					{/* Recent Marketplace Bids & Offers */}
					<Panel
						title='Marketplace Bids & Offers'
						subtitle={`${pendingBidsCount} pending · ${recentBids.length} total offers across listings`}
						action={{ label: "Listings", href: "/admin/listings" }}
						flush>
						{loading ? (
							<div className='p-6 space-y-3'>
								{Array.from({ length: 4 }).map((_, i) => (
									<div key={i} className='h-11 bg-slate-100 rounded-lg animate-pulse' />
								))}
							</div>
						) : recentBids.length === 0 ? (
							<EmptyState
								icon={Gavel}
								title='No bids placed yet'
								text='Buyer offers on marketplace listings will appear here.'
							/>
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[640px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Asset &amp; Message</th>
											<th className={thCls}>Bidder</th>
											<th className={thCls}>Offer</th>
											<th className={thCls}>Status</th>
											<th className={`${thCls} text-right`}>Action</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentBids.slice(0, 8).map((b) => {
											const status = b.status || "pending";
											const listingSlug =
												b.listingObj?.slug || (typeof b.listing === "string" ? b.listing : b.listing?._id);
											return (
												<tr key={b._id} className='hover:bg-orange-50/30 transition-colors'>
													<td className={tdCls}>
														<Link
															href={`/marketplace/${listingSlug}`}
															target='_blank'
															className='font-semibold text-slate-900 hover:text-orange-600 truncate max-w-[200px] block'>
															{b.listingObj?.title || "Listing"}
														</Link>
														{b.message ? (
															<p className='text-[11px] text-slate-500 truncate max-w-[220px]'>
																&ldquo;{b.message}&rdquo;
															</p>
														) : (
															<p className='text-[11px] text-slate-400'>
																{new Date(b.createdAt).toLocaleDateString("en-IN")}
															</p>
														)}
													</td>
													<td className={tdCls}>
														<p className='text-xs font-medium text-slate-800'>
															{b.bidder?.name || b.bidderName || "Member"}
														</p>
														<p className='text-[11px] text-slate-400 truncate max-w-[150px]'>
															{b.bidder?.email ||
																(b.bidder?.phone && b.bidder.phone !== "Hidden"
																	? b.bidder.phone
																	: "—")}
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
						title='Recent Shop Orders'
						subtitle={`Latest ${recentOrders.length} of ${orderTotal} platform transactions`}
						action={{ label: "Manage all", href: "/admin/orders" }}
						flush>
						{loading ? (
							<div className='p-6 space-y-3'>
								{Array.from({ length: 4 }).map((_, i) => (
									<div key={i} className='h-11 bg-slate-100 rounded-lg animate-pulse' />
								))}
							</div>
						) : recentOrders.length === 0 ? (
							<EmptyState icon={BarChart3} title='No transactions yet' />
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[600px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Order &amp; Customer</th>
											<th className={thCls}>Product</th>
											<th className={thCls}>Amount</th>
											<th className={thCls}>Payment</th>
											<th className={thCls}>Fulfillment</th>
											<th className={`${thCls} text-right`}>Date</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentOrders.map((o) => (
											<tr key={o._id} className='hover:bg-orange-50/30 transition-colors'>
												<td className={tdCls}>
													<p className='font-semibold text-slate-900 text-xs'>#{o.orderId}</p>
													<p className='text-[11px] text-slate-500 truncate max-w-[140px]'>
														{o.user?.name || o.user?.email || "Member"}
													</p>
												</td>
												<td className={tdCls}>
													<p className='text-xs text-slate-700 truncate max-w-[180px]'>
														{o.productSnapshot?.title || "—"}
													</p>
												</td>
												<td className={tdCls}>
													<p className='font-semibold text-slate-900'>{money(o)}</p>
													{o.paymentMethod && (
														<p className='text-[10px] uppercase text-slate-400'>
															{o.paymentMethod}
														</p>
													)}
												</td>
												<td className={tdCls}>
													<StatusBadge status={o.paymentStatus} />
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

					{/* Newest Members */}
					<Panel
						title='Newest Registered Members'
						subtitle={`Latest ${recentUsers.length} signups out of ${stats.totalUsers} total accounts`}
						action={{ label: "All users", href: "/admin/users" }}
						flush>
						{loading ? (
							<div className='p-6 space-y-3'>
								{Array.from({ length: 4 }).map((_, i) => (
									<div key={i} className='h-11 bg-slate-100 rounded-lg animate-pulse' />
								))}
							</div>
						) : recentUsers.length === 0 ? (
							<EmptyState icon={Users} title='No users yet' />
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm border-collapse min-w-[540px]'>
									<thead>
										<tr className='border-b border-slate-200'>
											<th className={thCls}>Member</th>
											<th className={thCls}>Role</th>
											<th className={thCls}>Verification</th>
											<th className={thCls}>Account</th>
											<th className={`${thCls} text-right`}>Joined</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentUsers.map((u) => (
											<tr key={u._id} className='hover:bg-orange-50/30 transition-colors'>
												<td className={tdCls}>
													<div className='flex items-center gap-2.5'>
														<div className='w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 overflow-hidden shrink-0'>
															{u.avatar ? (
																<img
																	src={u.avatar}
																	alt={u.name || "User"}
																	className='w-full h-full object-cover'
																/>
															) : (
																u.name?.charAt(0).toUpperCase() || "U"
															)}
														</div>
														<div className='min-w-0'>
															<p className='text-xs font-semibold text-slate-900 truncate max-w-[160px]'>
																{u.name || "Unknown User"}
															</p>
															<p className='text-[11px] text-slate-500 truncate max-w-[180px]'>
																{u.email || "—"}
															</p>
														</div>
													</div>
												</td>
												<td className={tdCls}>
													<span
														className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
															u.role === "admin"
																? "bg-orange-50 text-orange-700 border border-orange-200"
																: "bg-slate-100 text-slate-700"
														}`}>
														{u.role === "admin" ? "Admin" : "User"}
													</span>
												</td>
												<td className={tdCls}>
													{u.verified ? (
														<span className='inline-flex items-center gap-1 text-xs font-medium text-emerald-700'>
															<UserCheck size={12} /> Verified
														</span>
													) : (
														<span className='text-xs text-slate-400'>Unverified</span>
													)}
												</td>
												<td className={tdCls}>
													<StatusBadge status={u.isBlocked ? "rejected" : "active"} />
												</td>
												<td className={`${tdCls} text-right text-xs text-slate-500 whitespace-nowrap`}>
													{u.createdAt
														? new Date(u.createdAt).toLocaleDateString("en-IN")
														: "N/A"}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>
				</div>

				{/* Right Column: Analytics, Health, Blogs & Quick Actions */}
				<div className='space-y-6'>
					{/* Order Pipeline */}
					<Panel title='Order Pipeline' subtitle={`${orderTotal} total orders`}>
						<div className='space-y-3.5'>
							{[
								{ label: "Pending", n: stats.orderStats.pending, c: "bg-amber-500" },
								{ label: "Processing", n: stats.orderStats.processing, c: "bg-sky-500" },
								{ label: "Completed", n: stats.orderStats.completed, c: "bg-emerald-500" },
								{ label: "Cancelled", n: stats.orderStats.cancelled, c: "bg-rose-500" },
							].map((r) => (
								<div key={r.label}>
									<div className='flex justify-between text-xs sm:text-sm mb-1'>
										<span className='text-slate-600 font-medium'>{r.label}</span>
										<span className='font-semibold text-slate-900'>
											{r.n}{" "}
											<span className='text-[11px] font-normal text-slate-400'>
												({orderTotal ? Math.round((r.n / orderTotal) * 100) : 0}%)
											</span>
										</span>
									</div>
									<div className='h-2 rounded-full bg-slate-100 overflow-hidden'>
										<div
											className={`h-full rounded-full ${r.c} transition-all duration-500`}
											style={{ width: `${orderTotal ? (r.n / orderTotal) * 100 : 0}%` }}
										/>
									</div>
								</div>
							))}
						</div>
					</Panel>

					{/* Category Breakdown */}
					<Panel
						title='Asset Categories'
						subtitle='Distribution across marketplace inventory'
						action={{ label: "Listings", href: "/admin/listings" }}>
						{categoryBreakdown.length === 0 ? (
							<p className='text-xs text-slate-500'>No category data yet.</p>
						) : (
							<div className='space-y-3.5'>
								{categoryBreakdown.map((cat) => {
									const pct =
										stats.totalListings > 0
											? Math.round((cat.count / stats.totalListings) * 100)
											: 0;
									return (
										<div key={cat.name}>
											<div className='flex items-center justify-between text-xs mb-1'>
												<span className='font-medium text-slate-700 truncate max-w-[140px]'>
													{cat.name}
												</span>
												<span className='text-slate-500'>
													<strong className='text-slate-900'>{cat.count}</strong> ({pct}%) · $
													{cat.value.toLocaleString()}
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
						)}
					</Panel>

					{/* Platform Health */}
					<Panel title='Platform Health & Trust' subtitle='Moderation & verification ratios'>
						<div className='space-y-4'>
							<div>
								<div className='flex justify-between text-xs sm:text-sm mb-1'>
									<span className='text-slate-600'>Listings live rate</span>
									<span className='font-semibold text-slate-900'>{approvalRate}%</span>
								</div>
								<div className='h-2 rounded-full bg-slate-100 overflow-hidden'>
									<div
										className='h-full bg-orange-500 rounded-full'
										style={{ width: `${approvalRate}%` }}
									/>
								</div>
							</div>
							<div>
								<div className='flex justify-between text-xs sm:text-sm mb-1'>
									<span className='text-slate-600'>Verified user rate</span>
									<span className='font-semibold text-slate-900'>{verifiedRate}%</span>
								</div>
								<div className='h-2 rounded-full bg-slate-100 overflow-hidden'>
									<div
										className='h-full bg-emerald-500 rounded-full'
										style={{ width: `${verifiedRate}%` }}
									/>
								</div>
							</div>
							<div>
								<div className='flex justify-between text-xs sm:text-sm mb-1'>
									<span className='text-slate-600'>Order completion rate</span>
									<span className='font-semibold text-slate-900'>{orderCompletionRate}%</span>
								</div>
								<div className='h-2 rounded-full bg-slate-100 overflow-hidden'>
									<div
										className='h-full bg-sky-500 rounded-full'
										style={{ width: `${orderCompletionRate}%` }}
									/>
								</div>
							</div>
							<div className='pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs'>
								<div className='rounded-lg bg-slate-50 border border-slate-100 p-2.5'>
									<p className='text-slate-500 text-[11px]'>Blocked Users</p>
									<p className='font-semibold text-rose-600 text-sm mt-0.5 flex items-center gap-1'>
										<Ban size={12} /> {stats.blockedUsers}
									</p>
								</div>
								<div className='rounded-lg bg-slate-50 border border-slate-100 p-2.5'>
									<p className='text-slate-500 text-[11px]'>Sold Assets</p>
									<p className='font-semibold text-emerald-700 text-sm mt-0.5 flex items-center gap-1'>
										<Globe size={12} /> {stats.soldListings}
									</p>
								</div>
							</div>
						</div>
					</Panel>

					{/* Recent Blog Posts */}
					<Panel
						title='Recent Editorial Blogs'
						subtitle={`${stats.publishedBlogs} published · ${stats.pendingBlogs} draft/pending`}
						action={{ label: "All blogs", href: "/admin/blogs" }}>
						{recentBlogs.length === 0 ? (
							<p className='text-xs text-slate-500'>No blog posts yet.</p>
						) : (
							<div className='divide-y divide-slate-100'>
								{recentBlogs.map((b) => (
									<div key={b._id} className='py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2'>
										<div className='min-w-0'>
											<p className='text-xs font-semibold text-slate-900 truncate'>
												{b.title}
											</p>
											<p className='text-[11px] text-slate-500 mt-0.5'>
												{b.author?.name || "Editorial"} ·{" "}
												{new Date(b.createdAt).toLocaleDateString("en-IN")}
											</p>
										</div>
										<StatusBadge status={b.status} />
									</div>
								))}
							</div>
						)}
					</Panel>

					{/* Quick Actions */}
					<Panel title='Quick Command Actions'>
						<div className='grid grid-cols-2 gap-2'>
							{[
								{ l: "Review listings", h: "/admin/listings?filter=pending", i: Package },
								{ l: "Manage orders", h: "/admin/orders", i: BarChart3 },
								{ l: "Manage users", h: "/admin/users", i: Users },
								{ l: "Shop products", h: "/admin/products", i: Layers },
								{ l: "Promo coupons", h: "/admin/coupons", i: Tag },
								{ l: "Write blog", h: "/admin/add-blog", i: Edit3 },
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
