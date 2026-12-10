"use client";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
	ArrowUpRight,
	Shield,
	Zap,
	Activity,
	Package,
	Newspaper,
	ExternalLink,
	RefreshCw,
	ArrowRight,
	Edit3,
} from "lucide-react";
import { Hero, DashboardShell, StatCard, Panel, StatusBadge, EmptyState } from "@/components/dashboard-ui";
import { listingService } from "@/services/listingService";
import { userService } from "@/services/userService";
import { blogService } from "@/services/blogService";
import { orderService } from "@/services/orderService";
import { productService } from "@/services/productService";
import { userContext } from "@/context/userContext";
import { convertPrice } from "@/lib/currencyUtils";
import { toast } from "sonner";
import Link from "next/link";

interface Listing {
	_id: string;
	title: string;
	description: string;
	price: number;
	status: "pending" | "active" | "rejected";
	category: string;
	seller?: { name: string };
	createdAt: string;
	slug?: string;
	thumbnail?: string;
	metrics?: {
		monthlyRevenue?: number;
		monthlyTraffic?: number;
		followers?: number;
		age?: number;
	};
}

interface Order {
	_id: string;
	orderId: string;
	finalAmount: number;
	currency: string;
	paymentStatus: string;
	status: string;
	createdAt: string;
	user?: { name: string; email: string };
	productSnapshot?: { title: string };
}

interface Blog {
	_id: string;
	title: string;
	excerpt: string;
	status: "draft" | "published" | "pending";
	author?: { name: string };
	createdAt: string;
	slug?: string;
}

export default function AdminPanel() {
	const { user } = userContext();
	const [listings, setListings] = useState<Listing[]>([]);
	const [stats, setStats] = useState({
		totalListings: 0,
		totalUsers: 0,
		pendingListings: 0,
		activeListings: 0,
		rejectedListings: 0,
		totalRevenue: 0,
		totalBlogs: 0,
		pendingBlogs: 0,
		totalProducts: 0,
		draftProducts: 0,
		orderStats: {
			pending: 0,
			processing: 0,
			completed: 0,
			cancelled: 0
		},
		totalMarketplaceValue: 0,
		verifiedUsers: 0,
	});
	const [recentOrders, setRecentOrders] = useState<Order[]>([]);

	const fetchData = async () => {
		try {
			if (!user) return;
			// Fetch all necessary data in parallel using services
			const [allListings, allUsers, allBlogs, allOrders, allProducts] = await Promise.all([
				listingService.getListings({ limit: 500 }),
				userService.getAllUsers(),
				blogService.getBlogs(),
				orderService.getAllOrders(),
				productService.getProducts({ limit: 500 })
			]);

            // Calculate Stats manually (Clean & Simple)
            const activeListings = allListings.listings.filter(l => l.status === 'active');
            const pendingListings = allListings.listings.filter(l => l.status === 'pending');
            const rejectedListings = allListings.listings.filter(l => l.status === 'rejected');
            const verifiedUsers = allUsers.filter(u => u.verified);
            const totalRevenue = allOrders.reduce((acc, o) => {
                if (o.paymentStatus !== 'completed') return acc;
                return acc + convertPrice(o.finalAmount, o.currency || 'INR', 'INR');
            }, 0);
            const totalMarketplaceValue = allListings.listings.reduce((acc, l) => acc + (l.price || 0), 0);

			setListings(allListings.listings.slice(0, 10));
			setRecentOrders(allOrders.slice(0, 5));

			setStats({
				totalListings: allListings.listings.length,
				totalUsers: allUsers.length,
				pendingListings: pendingListings.length,
				activeListings: activeListings.length,
				rejectedListings: rejectedListings.length,
				totalRevenue: totalRevenue,
				totalBlogs: allBlogs.length,
				pendingBlogs: allBlogs.filter((b: any) => b.status === "draft" || b.status === "pending").length,
				totalProducts: allProducts.total,
				draftProducts: allProducts.products.filter((p: any) => p.status === 'draft').length,
				orderStats: {
					pending: allOrders.filter(o => o.status === 'pending').length,
					processing: allOrders.filter(o => o.status === 'processing').length,
					completed: allOrders.filter(o => o.status === 'completed').length,
					cancelled: allOrders.filter(o => o.status === 'cancelled').length
				},
				totalMarketplaceValue: totalMarketplaceValue,
				verifiedUsers: verifiedUsers.length,
			});
		} catch (error) {
			console.error("Failed to fetch dashboard data:", error);
			toast.error("Error loading dashboard metrics");
		}
	};
	useEffect(() => {
		fetchData();
	}, [user]);


	const pendingItemsCount = stats.pendingListings + stats.pendingBlogs;
	const orderTotal = Object.values(stats.orderStats).reduce((a, b) => a + b, 0);
	const approvalRate = stats.totalListings > 0 ? Math.round((stats.activeListings / stats.totalListings) * 100) : 0;
	const verifiedRate = stats.totalUsers > 0 ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100) : 0;
	const money = (o: Order) => `${o.currency === "USD" ? "$" : "₹"}${(o.finalAmount || 0).toLocaleString()}`;

	return (
		<DashboardShell
			role='admin'
			title='Overview'
			breadcrumb={["Admin", "Overview"]}
			description={`Welcome back${user?.name ? ", " + user.name : ""}. Here's what's happening across the platform.`}
			actions={
				<>
					<Button variant='outline' size='sm' onClick={fetchData} className='gap-2'>
						<RefreshCw size={14} /> Refresh
					</Button>
					<Link href='/'>
						<Button size='sm' className='gap-2 bg-slate-900 hover:bg-slate-800 text-white'>
							View site <ExternalLink size={14} />
						</Button>
					</Link>
				</>
			}>
			<Hero
				chips={["DEELZO ADMIN", "Platform operational", `${stats.totalUsers} users`]}
				title={<>Welcome back, <span className='text-orange-400'>{user?.name?.split(" ")[0] || "Admin"}</span></>}
				subtitle='Monitor listings, orders and members, and clear your review queue from one place.'>
				<Link href='/admin/listings?filter=pending'><Button className='bg-blue-600 hover:bg-blue-700 text-white gap-2'>Review pending ({pendingItemsCount}) <ArrowRight size={14} /></Button></Link>
				<Link href='/admin/orders'><Button variant='outline' className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white'>Orders</Button></Link>
			</Hero>
			{pendingItemsCount > 0 && (
				<Link
					href='/admin/listings?filter=pending'
					className='mb-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 hover:bg-amber-100/70 transition'>
					<AlertCircle size={18} className='text-amber-600 shrink-0' />
					<span className='flex-1'>
						<strong>{pendingItemsCount} items</strong> need your review ({stats.pendingListings} listings, {stats.pendingBlogs} blogs).
					</span>
					<span className='font-medium inline-flex items-center gap-1'>
						Review now <ArrowRight size={14} />
					</span>
				</Link>
			)}

			{/* KPIs */}
			<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6'>
				<StatCard label='Total revenue' value={`₹${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} tone='emerald' hint='Completed payments' href='/admin/orders' />
				<StatCard label='Users' value={stats.totalUsers.toLocaleString()} icon={Users} tone='sky' hint={`${stats.verifiedUsers} verified (${verifiedRate}%)`} href='/admin/users' />
				<StatCard label='Listings' value={stats.totalListings.toLocaleString()} icon={Package} tone='sky' hint={`${stats.activeListings} active · ${stats.pendingListings} pending`} href='/admin/listings' />
				<StatCard label='Shop products' value={stats.totalProducts.toLocaleString()} icon={Zap} tone='violet' hint={`${stats.draftProducts} drafts`} href='/admin/products' />
			</div>
			<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6'>
				<StatCard label='Marketplace value' value={`$${stats.totalMarketplaceValue.toLocaleString()}`} icon={TrendingUp} tone='emerald' hint='Sum of all listing prices' />
				<StatCard label='Orders' value={orderTotal} icon={BarChart3} tone='amber' hint={`${stats.orderStats.pending} pending · ${stats.orderStats.processing} processing`} href='/admin/orders' />
				<StatCard label='Blog posts' value={stats.totalBlogs} icon={Newspaper} tone='sky' hint={`${stats.pendingBlogs} awaiting review`} href='/admin/blogs' />
				<StatCard label='Rejected listings' value={stats.rejectedListings} icon={XCircle} tone='rose' hint='Declined submissions' />
			</div>

			<div className='grid gap-6 lg:grid-cols-3'>
				<div className='lg:col-span-2 space-y-6'>
					{/* Recent listings */}
					<Panel title='Recent listings' subtitle='Latest submissions to the marketplace' action={{ label: "View all", href: "/admin/listings" }} flush>
						{listings.length === 0 ? (
							<EmptyState icon={Package} title='No listings yet' text='New submissions will appear here.' />
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm'>
									<thead className='bg-slate-50 text-xs uppercase tracking-wide text-slate-500'>
										<tr>
											<th className='px-5 py-3 text-left font-medium'>Listing</th>
											<th className='px-5 py-3 text-left font-medium hidden md:table-cell'>Seller</th>
											<th className='px-5 py-3 text-left font-medium'>Price</th>
											<th className='px-5 py-3 text-left font-medium'>Status</th>
											<th className='px-5 py-3 text-left font-medium hidden sm:table-cell'>Date</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{listings.slice(0, 6).map((l) => (
											<tr key={l._id} className='hover:bg-slate-50/60'>
												<td className='px-5 py-3'>
													<div className='flex items-center gap-3 min-w-0'>
														<img src={l.thumbnail || "/deelzobanner.png"} alt='' className='w-10 h-10 rounded-lg object-cover border border-slate-100 shrink-0' />
														<div className='min-w-0'>
															<p className='font-medium text-slate-900 truncate max-w-[220px]'>{l.title}</p>
															<p className='text-xs text-slate-500'>{l.category}</p>
														</div>
													</div>
												</td>
												<td className='px-5 py-3 text-slate-600 hidden md:table-cell'>{l.seller?.name || "—"}</td>
												<td className='px-5 py-3 font-medium text-slate-900'>${(l.price || 0).toLocaleString()}</td>
												<td className='px-5 py-3'><StatusBadge status={l.status} /></td>
												<td className='px-5 py-3 text-slate-500 hidden sm:table-cell'>{new Date(l.createdAt).toLocaleDateString()}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>

					{/* Recent orders */}
					<Panel title='Recent orders' subtitle='Latest platform transactions' action={{ label: "View all", href: "/admin/orders" }} flush>
						{recentOrders.length === 0 ? (
							<EmptyState icon={BarChart3} title='No transactions yet' />
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm'>
									<thead className='bg-slate-50 text-xs uppercase tracking-wide text-slate-500'>
										<tr>
											<th className='px-5 py-3 text-left font-medium'>Order</th>
											<th className='px-5 py-3 text-left font-medium hidden md:table-cell'>Item</th>
											<th className='px-5 py-3 text-left font-medium'>Amount</th>
											<th className='px-5 py-3 text-left font-medium'>Payment</th>
											<th className='px-5 py-3 text-left font-medium hidden sm:table-cell'>Date</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentOrders.map((o) => (
											<tr key={o._id} className='hover:bg-slate-50/60'>
												<td className='px-5 py-3'>
													<p className='font-medium text-slate-900'>#{o.orderId}</p>
													<p className='text-xs text-slate-500'>{o.user?.name || "Member"}</p>
												</td>
												<td className='px-5 py-3 text-slate-600 hidden md:table-cell truncate max-w-[200px]'>{o.productSnapshot?.title || "—"}</td>
												<td className='px-5 py-3 font-medium text-slate-900'>{money(o)}</td>
												<td className='px-5 py-3'><StatusBadge status={o.paymentStatus} /></td>
												<td className='px-5 py-3 text-slate-500 hidden sm:table-cell'>{new Date(o.createdAt).toLocaleDateString()}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>
				</div>

				<div className='space-y-6'>
					{/* Order pipeline */}
					<Panel title='Order pipeline' subtitle={`${orderTotal} orders total`}>
						<div className='space-y-4'>
							{[
								{ label: "Pending", n: stats.orderStats.pending, c: "bg-amber-500" },
								{ label: "Processing", n: stats.orderStats.processing, c: "bg-sky-500" },
								{ label: "Completed", n: stats.orderStats.completed, c: "bg-emerald-500" },
								{ label: "Cancelled", n: stats.orderStats.cancelled, c: "bg-rose-500" },
							].map((r) => (
								<div key={r.label}>
									<div className='flex justify-between text-sm mb-1.5'>
										<span className='text-slate-600'>{r.label}</span>
										<span className='font-medium text-slate-900'>{r.n}</span>
									</div>
									<div className='h-1.5 rounded-full bg-slate-100 overflow-hidden'>
										<div className={`h-full rounded-full ${r.c}`} style={{ width: `${orderTotal ? (r.n / orderTotal) * 100 : 0}%` }} />
									</div>
								</div>
							))}
						</div>
					</Panel>

					{/* Health */}
					<Panel title='Marketplace health'>
						<div className='space-y-4'>
							<div>
								<div className='flex justify-between text-sm mb-1.5'>
									<span className='text-slate-600'>Listings live</span>
									<span className='font-medium'>{approvalRate}%</span>
								</div>
								<div className='h-1.5 rounded-full bg-slate-100 overflow-hidden'><div className='h-full bg-orange-500 rounded-full' style={{ width: `${approvalRate}%` }} /></div>
							</div>
							<div>
								<div className='flex justify-between text-sm mb-1.5'>
									<span className='text-slate-600'>Verified users</span>
									<span className='font-medium'>{verifiedRate}%</span>
								</div>
								<div className='h-1.5 rounded-full bg-slate-100 overflow-hidden'><div className='h-full bg-emerald-500 rounded-full' style={{ width: `${verifiedRate}%` }} /></div>
							</div>
						</div>
					</Panel>

					{/* Quick actions */}
					<Panel title='Quick actions'>
						<div className='grid grid-cols-2 gap-2'>
							{[
								{ l: "Review listings", h: "/admin/listings?filter=pending", i: Package },
								{ l: "Manage orders", h: "/admin/orders", i: BarChart3 },
								{ l: "Manage users", h: "/admin/users", i: Users },
								{ l: "Write blog", h: "/admin/add-blog", i: Edit3 },
							].map((a) => (
								<Link key={a.l} href={a.h} className='flex flex-col items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm font-medium text-slate-700 hover:border-orange-300 hover:bg-orange-50/50 transition'>
									<a.i size={16} className='text-orange-600' />
									{a.l}
								</Link>
							))}
						</div>
					</Panel>
				</div>
			</div>
		</DashboardShell>
	);
}
