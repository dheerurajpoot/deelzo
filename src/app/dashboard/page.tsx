"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	Plus,
	Eye,
	DollarSign,
	TrendingUp,
	BookOpen,
	Loader2,
	FileText,
	CheckCircle,
	Clock,
	ShoppingBag,
	Star,
	ArrowUpRight,
	Package,
	BarChart3,
	Wallet,
	Sparkles,
	Target,
} from "lucide-react";
import { userContext } from "@/context/userContext";
import { userService } from "@/services/userService";
import { listingService } from "@/services/listingService";
import { orderService } from "@/services/orderService";
import { blogService } from "@/services/blogService";
import Image from "next/image";
import { DashboardShell, Hero, StatCard, Panel, StatusBadge, EmptyState, thCls, tdCls } from "@/components/dashboard-ui";

export default function Dashboard() {
	const { user } = userContext();
	const [profile, setProfile] = useState<any>();
	const [listings, setListings] = useState([]);
	const [orders, setOrders] = useState([]);
	const [blogs, setBlogs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [recentActivity, setRecentActivity] = useState<any[]>([]);

	const fetchDashboardData = async () => {
		try {
			if (!user) return;

            const [userData, userListings, userOrders] = await Promise.all([
                userService.getUser(user._id),
                listingService.getListings({ seller: user._id }),
                orderService.getUserOrders(user._id)
            ]);
			setProfile(userData);
			setListings(userListings.listings as any || []);
            setOrders(userOrders as any || []);
		} catch (error) {
			console.error("Failed to fetch dashboard data:", error);
		}
	};

	const fetchBlogs = async () => {
		try {
			if (!user) return;
            const allBlogs = await blogService.getBlogs();
            const userBlogs = allBlogs.filter(b => b.author === user._id || b.author?._id === user._id);
			setBlogs(userBlogs as any);
		} catch (err) {
			console.log(err);
		}
	};

	const fetchRecentActivity = async () => {
		try {
			if (!user) return;
            // Activity logic can be expanded here if we add an activity service
            setRecentActivity([]);
		} catch (error) {
			console.log("No recent activity");
		}
	};

	useEffect(() => {
		const loadData = async () => {
			await Promise.all([
				fetchDashboardData(),
				fetchBlogs(),
				fetchRecentActivity(),
			]);
			setLoading(false);
		};
		loadData();
	}, [user?._id]);


	if (loading) {
		return (
			<DashboardShell role='user' title='Dashboard' breadcrumb={["Workspace", "Dashboard"]}>
				<div className='flex items-center justify-center py-32'>
					<Loader2 className='animate-spin w-8 h-8 text-orange-500' />
				</div>
			</DashboardShell>
		);
	}

	const L: any[] = listings;
	const B: any[] = blogs;
	const O: any[] = orders;
	const totalListings = L.length;
	const activeListings = L.filter((l) => l.status === "active").length;
	const pendingListings = L.filter((l) => l.status === "pending").length;
	const soldListings = L.filter((l) => l.status === "sold").length;
	const totalViews = L.reduce((s, l) => s + (l.views || 0), 0);
	const totalBids = L.reduce((s, l) => s + (l.bids?.length || 0), 0);
	const totalValue = L.reduce((s, l) => s + (l.price || 0), 0);
	const publishedBlogs = B.filter((b) => b.status === "published").length;
	const recentListings = L.slice(0, 5);
	const recentBlogs = B.slice(0, 4);
	const recentOrders = O.slice(0, 5);
	const plan = user?.currentPlan && user.currentPlan !== "free" ? user.currentPlan : null;

	return (
		<DashboardShell
			role='user'
			title='My Dashboard'
			breadcrumb={["Workspace", "Dashboard"]}
			description="Track your listings, orders and content performance in one place."
			actions={
				<>
					<Link href='/dashboard/add-blog'>
						<Button variant='outline' size='sm' className='gap-2'><BookOpen size={14} /> Write blog</Button>
					</Link>
					<Link href='/dashboard/create-listing'>
						<Button size='sm' className='gap-2 bg-orange-600 hover:bg-orange-700 text-white'><Plus size={14} /> Create listing</Button>
					</Link>
				</>
			}>
			<Hero
				chips={[
					"MY WORKSPACE",
					plan ? `${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan` : "Free Plan",
					`${activeListings} Active Listings`,
				]}
				title={<>Welcome back, <span className='text-orange-400'>{user?.name?.split(" ")[0] || "there"}</span></>}
				subtitle='Manage your digital asset listings, monitor incoming bids, track your orders and publish blog articles from one workspace.'>
				<Link href='/dashboard/create-listing'>
					<Button className='bg-blue-600 hover:bg-blue-700 text-white gap-2'><Plus size={14} /> New listing</Button>
				</Link>
				<Link href='/dashboard/profile'>
					<Button variant='outline' className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white'>Profile</Button>
				</Link>
			</Hero>

			<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6'>
				<StatCard label='Total listings' value={totalListings} icon={Package} tone='sky' hint={`${activeListings} active · ${pendingListings} pending`} href='/dashboard/listings' />
				<StatCard label='Total views' value={totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}K` : totalViews} icon={Eye} tone='emerald' hint='All time' />
				<StatCard label='Bids received' value={totalBids} icon={Target} tone='violet' hint={`${soldListings} sold`} />
				<StatCard label='Portfolio value' value={`$${totalValue.toLocaleString()}`} icon={Wallet} tone='amber' hint='Sum of your listing prices' />
			</div>

			<div className='grid gap-6 lg:grid-cols-3'>
				<div className='lg:col-span-2 space-y-6'>
					<Panel title='Your listings' subtitle='Most recent assets' action={{ label: "Manage all", href: "/dashboard/listings" }} flush>
						{recentListings.length === 0 ? (
							<div>
								<EmptyState icon={FileText} title='No listings yet' text='Create your first listing to start selling.' />
								<div className='pb-8 text-center'>
									<Link href='/dashboard/create-listing'><Button size='sm' className='bg-emerald-600 hover:bg-emerald-700 text-white'>Create listing</Button></Link>
								</div>
							</div>
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm'>
									<thead>
										<tr>
											<th className={thCls}>Listing</th>
											<th className={`${thCls} hidden sm:table-cell`}>Category</th>
											<th className={thCls}>Price</th>
											<th className={`${thCls} hidden md:table-cell`}>Engagement</th>
											<th className={thCls}>Status</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentListings.map((l) => (
											<tr key={l._id} className='hover:bg-slate-50/70 transition-colors'>
												<td className={tdCls}>
													<div className='flex items-center gap-3 min-w-0'>
														<Image src={l.thumbnail || "/deelzobanner.png"} alt={l.title} width={40} height={40} className='w-10 h-10 rounded-lg object-cover border border-slate-100 shrink-0' />
														<span className='font-medium text-slate-900 truncate max-w-[200px]'>{l.title}</span>
													</div>
												</td>
												<td className={`${tdCls} hidden sm:table-cell text-slate-500`}>{l.category}</td>
												<td className={`${tdCls} font-semibold text-slate-900`}>${l.price?.toLocaleString()}</td>
												<td className={`${tdCls} hidden md:table-cell text-xs text-slate-500`}>
													<span className='inline-flex items-center gap-1 mr-3'><Eye size={12} /> {l.views || 0}</span>
													<span>{l.bids?.length || 0} bids</span>
												</td>
												<td className={tdCls}><StatusBadge status={l.status} /></td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>

					<Panel title='Recent orders' subtitle='Your latest purchases' action={{ label: "View all", href: "/dashboard/orders" }} flush>
						{recentOrders.length === 0 ? (
							<EmptyState icon={ShoppingBag} title='No orders yet' text='Purchases you make will show up here.' />
						) : (
							<div className='overflow-x-auto'>
								<table className='w-full text-sm'>
									<thead>
										<tr>
											<th className={thCls}>Order</th>
											<th className={thCls}>Amount</th>
											<th className={thCls}>Status</th>
											<th className={`${thCls} hidden sm:table-cell`}>Date</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{recentOrders.map((o) => (
											<tr key={o._id} className='hover:bg-slate-50/70 transition-colors'>
												<td className={tdCls}>
													<p className='font-medium text-slate-900 truncate max-w-[220px]'>{o.productSnapshot?.title || `Order #${o.orderId}`}</p>
													<p className='text-xs text-slate-500'>#{o.orderId}</p>
												</td>
												<td className={`${tdCls} font-semibold text-slate-900`}>{o.currency === "USD" ? "$" : "₹"}{(o.finalAmount || 0).toLocaleString()}</td>
												<td className={tdCls}><StatusBadge status={o.status} /></td>
												<td className={`${tdCls} hidden sm:table-cell text-slate-500`}>{new Date(o.createdAt).toLocaleDateString()}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</Panel>
				</div>

				<div className='space-y-6'>
					<Panel title='Listing breakdown'>
						<div className='space-y-4'>
							{[
								{ l: "Active", n: activeListings, c: "bg-emerald-500" },
								{ l: "Pending review", n: pendingListings, c: "bg-amber-500" },
								{ l: "Sold", n: soldListings, c: "bg-violet-500" },
							].map((r) => (
								<div key={r.l}>
									<div className='flex justify-between text-sm mb-1.5'>
										<span className='text-slate-600'>{r.l}</span>
										<span className='font-medium text-slate-900'>{r.n}</span>
									</div>
									<div className='h-1.5 rounded-full bg-slate-100 overflow-hidden'>
										<div className={`h-full rounded-full ${r.c}`} style={{ width: `${totalListings ? (r.n / totalListings) * 100 : 0}%` }} />
									</div>
								</div>
							))}
						</div>
					</Panel>

					<Panel title='Your blogs' subtitle={`${publishedBlogs} of ${B.length} published`} action={{ label: "Manage", href: "/dashboard/blogs" }} flush>
						{recentBlogs.length === 0 ? (
							<EmptyState icon={BookOpen} title='No posts yet' />
						) : (
							<ul className='divide-y divide-slate-100'>
								{recentBlogs.map((b) => (
									<li key={b._id} className='px-5 py-3 flex items-center justify-between gap-3'>
										<div className='min-w-0'>
											<p className='text-sm font-medium text-slate-900 truncate'>{b.title}</p>
											<p className='text-xs text-slate-500'>{new Date(b.createdAt).toLocaleDateString()}</p>
										</div>
										<StatusBadge status={b.status} />
									</li>
								))}
							</ul>
						)}
					</Panel>

					<Panel title='Quick links'>
						<div className='grid grid-cols-2 gap-2'>
							{[
								{ l: "Browse market", h: "/marketplace", i: Star },
								{ l: "My profile", h: "/dashboard/profile", i: BarChart3 },
								{ l: "Orders", h: "/dashboard/orders", i: ShoppingBag },
								{ l: "New listing", h: "/dashboard/create-listing", i: Plus },
							].map((a) => (
								<Link key={a.l} href={a.h} className='flex flex-col gap-2 rounded-lg border border-slate-200 p-3 text-sm font-medium text-slate-700 hover:border-orange-300 hover:bg-orange-50/50 transition'>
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
