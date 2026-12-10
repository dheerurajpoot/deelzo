"use client";

import { Fragment, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	TrendingUp,
	Phone,
	Users,
	CheckCircle,
	XCircle,
	Search,
	Edit,
	Trash2,
	Shield,
	ShieldCheck,
	Ban,
	Calendar,
	Star,
	X,
	Save,
	Copy,
	MapPin,
	Zap,
	ChevronLeft,
	ChevronRight,
	ChevronDown,
	Eye,
	Building2,
	FileText,
	ShoppingBag,
	BookOpen,
	UserCog,
	Hash,
	Clock,
	DollarSign,
	Activity,
} from "lucide-react";
import {
	DashboardShell,
	Hero,
	StatCard,
	Panel,
	StatusBadge,
	EmptyState,
	TableCard,
	thCls,
	tdCls,
} from "@/components/dashboard-ui";
import { userContext } from "@/context/userContext";
import { toast } from "sonner";
import { userService } from "@/services/userService";
import { listingService } from "@/services/listingService";
import { orderService } from "@/services/orderService";
import { blogService } from "@/services/blogService";

function formatDate(dateVal?: string | number | null) {
	if (!dateVal) return "N/A";
	const d = new Date(dateVal);
	if (Number.isNaN(d.getTime())) return "N/A";
	return d.toLocaleDateString("en-IN", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

function formatDateTime(dateVal?: string | number | null) {
	if (!dateVal) return "N/A";
	const d = new Date(dateVal);
	if (Number.isNaN(d.getTime())) return "N/A";
	return d.toLocaleString("en-IN", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function copyText(text: string | undefined | null, label: string) {
	if (!text) return;
	navigator.clipboard.writeText(text);
	toast.success(`${label} copied!`);
}

function resolveId(val: any): string | undefined {
	if (!val) return undefined;
	if (typeof val === "string") return val;
	if (typeof val === "object" && typeof val._id === "string") return val._id;
	return undefined;
}

export default function AdminUsersPage() {
	const { user } = userContext();
	const [users, setUsers] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [filterStatus, setFilterStatus] = useState("all");
	const [roleFilter, setRoleFilter] = useState("all");
	const [currentPage, setCurrentPage] = useState(1);
	const [paginationData, setPaginationData] = useState<any>(null);
	const [statsData, setStatsData] = useState<any>(null);
	const [editingUser, setEditingUser] = useState<any>(null);
	const [viewingUser, setViewingUser] = useState<any>(null);
	const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

	useEffect(() => {
		const fetchUsers = async () => {
			try {
				if (!user) return;
				setLoading(true);

				const [allUsers, listingsRes, allOrders, allBlogs] =
					await Promise.all([
						userService.getAllUsers(),
						listingService
							.getListings({ limit: 1000 })
							.catch(() => ({ listings: [] })),
						orderService.getAllOrders().catch(() => []),
						blogService.getBlogs().catch(() => []),
					]);

				const listingsList = Array.isArray(listingsRes?.listings)
					? listingsRes.listings
					: [];
				const ordersList = Array.isArray(allOrders) ? allOrders : [];
				const blogsList = Array.isArray(allBlogs) ? allBlogs : [];

				const listingsCountMap = new Map<string, number>();
				const activeListingsCountMap = new Map<string, number>();
				listingsList.forEach((l: any) => {
					const sellerId =
						resolveId(l.seller) || resolveId(l.userId);
					if (!sellerId) return;
					listingsCountMap.set(
						sellerId,
						(listingsCountMap.get(sellerId) || 0) + 1
					);
					if ((l.status || "").toLowerCase() === "active") {
						activeListingsCountMap.set(
							sellerId,
							(activeListingsCountMap.get(sellerId) || 0) + 1
						);
					}
				});

				const ordersCountMap = new Map<string, number>();
				const totalSpentMap = new Map<string, number>();
				ordersList.forEach((o: any) => {
					const buyerId = resolveId(o.user);
					if (!buyerId) return;
					ordersCountMap.set(
						buyerId,
						(ordersCountMap.get(buyerId) || 0) + 1
					);
					const amount =
						Number(
							o.totalAmount ?? o.total ?? o.amount ?? o.price ?? 0
						) || 0;
					totalSpentMap.set(
						buyerId,
						(totalSpentMap.get(buyerId) || 0) + amount
					);
				});

				const blogsCountMap = new Map<string, number>();
				blogsList.forEach((b: any) => {
					const authorId =
						resolveId(b.author) || resolveId(b.userId);
					if (!authorId) return;
					blogsCountMap.set(
						authorId,
						(blogsCountMap.get(authorId) || 0) + 1
					);
				});

				const enrichedUsers = allUsers.map((u: any) => {
					const listingsCount = listingsCountMap.has(u._id)
						? listingsCountMap.get(u._id)!
						: u.listings?.length || 0;
					const activeListingsCount = activeListingsCountMap.has(
						u._id
					)
						? activeListingsCountMap.get(u._id)!
						: 0;
					const ordersCount = ordersCountMap.has(u._id)
						? ordersCountMap.get(u._id)!
						: u.orderCount || 0;
					const blogsCount = blogsCountMap.has(u._id)
						? blogsCountMap.get(u._id)!
						: u.blogCount || 0;
					const totalSpent = totalSpentMap.has(u._id)
						? totalSpentMap.get(u._id)!
						: u.totalSpent || 0;

					return {
						...u,
						listingsCount,
						activeListingsCount,
						ordersCount,
						blogsCount,
						totalSpent,
					};
				});

				let filtered = enrichedUsers;
				if (searchTerm) {
					const term = searchTerm.toLowerCase();
					filtered = filtered.filter(
						(u: any) =>
							u.name?.toLowerCase().includes(term) ||
							u.email?.toLowerCase().includes(term) ||
							u.phone?.toLowerCase().includes(term) ||
							u.location?.toLowerCase().includes(term) ||
							u.company?.toLowerCase().includes(term) ||
							u._id?.toLowerCase().includes(term)
					);
				}

				if (filterStatus === "premium") {
					filtered = filtered.filter((u: any) => u.isPremium);
				} else if (filterStatus === "verified") {
					filtered = filtered.filter((u: any) => u.verified);
				} else if (filterStatus === "blocked") {
					filtered = filtered.filter((u: any) => u.isBlocked);
				}

				if (roleFilter !== "all") {
					filtered = filtered.filter(
						(u: any) =>
							(u.role || "user").toLowerCase() === roleFilter
					);
				}

				const stats = {
					totalUsers: enrichedUsers.length,
					verifiedUsers: enrichedUsers.filter((u: any) => u.verified)
						.length,
					premiumUsers: enrichedUsers.filter((u: any) => u.isPremium)
						.length,
					blockedUsers: enrichedUsers.filter((u: any) => u.isBlocked)
						.length,
					adminUsers: enrichedUsers.filter(
						(u: any) => u.role === "admin"
					).length,
					totalActiveListings: enrichedUsers.reduce(
						(sum: number, u: any) =>
							sum + (u.activeListingsCount || 0),
						0
					),
					totalPlatformSales: enrichedUsers.reduce(
						(sum: number, u: any) => sum + (u.totalSales || 0),
						0
					),
				};

				// Paginate
				const limit = 15;
				const total = filtered.length;
				const totalPages = Math.ceil(total / limit);
				const offset = (currentPage - 1) * limit;
				const paginatedUsers = filtered.slice(offset, offset + limit);

				setUsers(paginatedUsers);
				setPaginationData({
					totalUsers: total,
					totalPages: totalPages,
					currentPage: currentPage,
				});
				setStatsData(stats);
			} catch (error) {
				console.error("Failed to fetch users:", error);
			} finally {
				setLoading(false);
			}
		};

		fetchUsers();
	}, [user, currentPage, searchTerm, filterStatus, roleFilter]);

	// Reset to page 1 when search or filter changes
	useEffect(() => {
		setCurrentPage(1);
	}, [searchTerm, filterStatus, roleFilter]);

	const filteredUsers = users;

	const [editFormData, setEditFormData] = useState({
		name: "",
		email: "",
		phone: "",
		bio: "",
		location: "",
		company: "",
	});

	const handleEditUser = (targetUser: any) => {
		setViewingUser(null);
		setEditingUser(targetUser);
		setEditFormData({
			name: targetUser.name || "",
			email: targetUser.email || "",
			phone: targetUser.phone || "",
			bio: targetUser.bio || "",
			location: targetUser.location || "",
			company: targetUser.company || "",
		});
	};

	const handleSaveEdit = async () => {
		if (!user || !editingUser) return;
		try {
			await userService.updateUserProfile(editingUser._id, editFormData);
			const updatedAt = new Date().toISOString();
			setUsers((prev: any) =>
				prev.map((u: any) =>
					u._id === editingUser._id
						? { ...u, ...editFormData, updatedAt }
						: u
				)
			);
			setEditingUser(null);
			toast.success("User updated successfully");
		} catch (err) {
			console.error("Failed to update user:", err);
			toast.error("Failed to update user");
		}
	};

	// HANDLERS FOR ACTION BUTTONS
	const handleVerifyUser = async (targetUser: any, verify: boolean) => {
		if (!user) return;
		try {
			await userService.updateUserProfile(targetUser._id, {
				verified: verify,
			});
			setUsers((prev: any) =>
				prev.map((u: any) =>
					u._id === targetUser._id ? { ...u, verified: verify } : u
				)
			);
			setViewingUser((prev: any) =>
				prev && prev._id === targetUser._id
					? { ...prev, verified: verify }
					: prev
			);
			toast.success(
				verify
					? "User verified successfully"
					: "User unverified successfully"
			);
		} catch (err) {
			toast.error("Failed to update verification status");
		}
	};

	const handleRoleChange = async (targetUser: any, newRole: string) => {
		if (!user) return;
		try {
			await userService.updateUserProfile(targetUser._id, {
				role: newRole,
			});
			setUsers((prev: any) =>
				prev.map((u: any) =>
					u._id === targetUser._id ? { ...u, role: newRole } : u
				)
			);
			setViewingUser((prev: any) =>
				prev && prev._id === targetUser._id
					? { ...prev, role: newRole }
					: prev
			);
			toast.success(`User role updated to ${newRole}`);
		} catch (err) {
			toast.error("Failed to update user role");
		}
	};

	const handleBlockUser = async (targetUser: any, block: boolean) => {
		if (!user) return;
		try {
			await userService.updateUserProfile(targetUser._id, {
				isBlocked: block,
			});
			setUsers((prev: any) =>
				prev.map((u: any) =>
					u._id === targetUser._id ? { ...u, isBlocked: block } : u
				)
			);
			setViewingUser((prev: any) =>
				prev && prev._id === targetUser._id
					? { ...prev, isBlocked: block }
					: prev
			);
			toast.success(
				block
					? "User blocked successfully"
					: "User unblocked successfully"
			);
		} catch (err) {
			toast.error(
				block ? "Failed to block user" : "Failed to unblock user"
			);
		}
	};

	const handleDeleteUser = async (targetUser: any) => {
		if (!user) return;
		if (
			!confirm(
				"Are you sure you want to delete this user? This cannot be undone."
			)
		)
			return;
		try {
			const { ref, remove } = await import("firebase/database");
			const { db } = await import("@/lib/firebase");
			await remove(ref(db, `users/${targetUser._id}`));

			setUsers((prev: any) =>
				prev.filter((u: any) => u._id !== targetUser._id)
			);
			if (viewingUser?._id === targetUser._id) {
				setViewingUser(null);
			}
			if (expandedUserId === targetUser._id) {
				setExpandedUserId(null);
			}
			toast.success("User deleted successfully");
		} catch (err) {
			toast.error("Failed to delete user");
		}
	};

	const blockedUsers = statsData?.blockedUsers || 0;
	const verifiedUsers = statsData?.verifiedUsers || 0;
	const premiumUsers = statsData?.premiumUsers || 0;
	const adminUsers = statsData?.adminUsers || 0;
	const totalUsers = statsData?.totalUsers || 0;
	const totalActiveListings = statsData?.totalActiveListings || 0;

	const hasActiveFilters =
		Boolean(searchTerm) || filterStatus !== "all" || roleFilter !== "all";

	const resetFilters = () => {
		setSearchTerm("");
		setFilterStatus("all");
		setRoleFilter("all");
	};

	const getPlanLabel = (u: any) =>
		u.currentPlan || u.plan || (u.isPremium ? "Premium" : "Free");

	return (
		<DashboardShell
			role='admin'
			title='Manage Users'
			description='View, verify, update roles, and moderate registered user accounts.'
			breadcrumb={["Admin", "Users"]}
			actions={
				hasActiveFilters ? (
					<Button
						variant='outline'
						size='sm'
						onClick={resetFilters}
						className='border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'>
						<X size={14} className='mr-1.5' />
						Clear Filters
					</Button>
				) : (
					<span className='inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700'>
						<Users size={14} />
						{totalUsers} Registered
					</span>
				)
			}>
			{/* Compact Dark Navy Hero */}
			<Hero
				title='User Directory & Access Control'
				subtitle='Audit account verification, subscription tiers, activity metrics, and platform permissions from a single dense ledger.'
				chips={[
					`${totalUsers} Total Accounts`,
					`${verifiedUsers} Verified`,
					`${premiumUsers} Premium Plans`,
					`${totalActiveListings} Active Listings`,
				]}
			/>

			{/* Summary StatCards */}
			<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
				<StatCard
					label='Total Users'
					value={totalUsers}
					icon={Users}
					tone='indigo'
					hint={`${premiumUsers} active premium plans`}
				/>
				<StatCard
					label='Verified Accounts'
					value={verifiedUsers}
					icon={CheckCircle}
					tone='emerald'
					hint={
						totalUsers > 0
							? `${Math.round((verifiedUsers / totalUsers) * 100)}% verification rate`
							: "Trusted members"
					}
				/>
				<StatCard
					label='Administrators'
					value={adminUsers}
					icon={ShieldCheck}
					tone='amber'
					hint={`${totalActiveListings} active user listings`}
				/>
				<StatCard
					label='Blocked / Suspended'
					value={blockedUsers}
					icon={Ban}
					tone='rose'
					hint='Restricted platform access'
				/>
			</div>

			{/* Toolbar: Search + Role & Status Filters */}
			<Panel className='mb-6'>
				<div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'>
					<div className='relative w-full lg:max-w-sm'>
						<Search
							className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
							size={16}
						/>
						<Input
							type='text'
							placeholder='Search by name, email, phone, company, or ID...'
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className='pl-9 pr-8 h-10 bg-slate-50/70 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-orange-500/20 text-sm'
						/>
						{searchTerm && (
							<button
								type='button'
								onClick={() => setSearchTerm("")}
								aria-label='Clear search'
								className='absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer'>
								<X size={14} />
							</button>
						)}
					</div>

					<div className='flex flex-wrap items-center gap-2'>
						<div className='flex flex-wrap items-center gap-1.5'>
							{[
								{ id: "all", label: "All", icon: Users },
								{
									id: "verified",
									label: "Verified",
									icon: CheckCircle,
								},
								{ id: "premium", label: "Premium", icon: Zap },
								{ id: "blocked", label: "Blocked", icon: Ban },
							].map((filter) => {
								const active = filterStatus === filter.id;
								return (
									<button
										key={filter.id}
										type='button'
										onClick={() =>
											setFilterStatus(filter.id)
										}
										className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
											active
												? "bg-orange-600 text-white border-orange-600 shadow-sm"
												: "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
										}`}>
										<filter.icon
											size={13}
											className={
												filter.id === "premium" &&
												active
													? "fill-current"
													: ""
											}
										/>
										{filter.label}
									</button>
								);
							})}
						</div>

						<div className='h-5 w-px bg-slate-200 hidden sm:block mx-1' />

						<select
							value={roleFilter}
							onChange={(e) => setRoleFilter(e.target.value)}
							aria-label='Filter by role'
							className='h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 cursor-pointer'>
							<option value='all'>All Roles</option>
							<option value='admin'>Admins</option>
							<option value='user'>Users</option>
						</select>
					</div>
				</div>
			</Panel>

			{/* Dense Responsive Table */}
			<TableCard>
				{loading ? (
					<div className='overflow-x-auto'>
						<table className='w-full border-collapse min-w-[1100px]'>
							<thead>
								<tr className='border-b border-slate-200'>
									<th className={thCls}>User</th>
									<th className={thCls}>
										Contact & Location
									</th>
									<th className={thCls}>Role & Plan</th>
									<th className={thCls}>Activity</th>
									<th className={thCls}>Status & Verified</th>
									<th className={thCls}>Joined</th>
									<th className={`${thCls} text-right`}>
										Actions
									</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{Array.from({ length: 6 }).map((_, idx) => (
									<tr key={idx} className='animate-pulse'>
										<td className={tdCls}>
											<div className='flex items-center gap-3'>
												<div className='w-9 h-9 rounded-full bg-slate-200 shrink-0' />
												<div className='space-y-1.5'>
													<div className='h-3.5 w-32 bg-slate-200 rounded' />
													<div className='h-3 w-44 bg-slate-100 rounded' />
												</div>
											</div>
										</td>
										<td className={tdCls}>
											<div className='space-y-1.5'>
												<div className='h-3 w-28 bg-slate-200 rounded' />
												<div className='h-3 w-24 bg-slate-100 rounded' />
											</div>
										</td>
										<td className={tdCls}>
											<div className='flex gap-1.5'>
												<div className='h-5 w-14 bg-slate-200 rounded-full' />
												<div className='h-5 w-16 bg-slate-100 rounded-md' />
											</div>
										</td>
										<td className={tdCls}>
											<div className='space-y-1.5'>
												<div className='h-3 w-28 bg-slate-200 rounded' />
												<div className='h-3 w-20 bg-slate-100 rounded' />
											</div>
										</td>
										<td className={tdCls}>
											<div className='flex gap-1.5'>
												<div className='h-5 w-16 bg-slate-200 rounded-full' />
												<div className='h-5 w-16 bg-slate-100 rounded-full' />
											</div>
										</td>
										<td className={tdCls}>
											<div className='h-3.5 w-20 bg-slate-200 rounded' />
										</td>
										<td className={`${tdCls} text-right`}>
											<div className='flex justify-end gap-1.5'>
												<div className='h-7 w-7 bg-slate-200 rounded-md' />
												<div className='h-7 w-7 bg-slate-200 rounded-md' />
												<div className='h-7 w-7 bg-slate-200 rounded-md' />
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : filteredUsers.length > 0 ? (
					<>
						<div className='overflow-x-auto'>
							<table className='w-full border-collapse min-w-[1120px]'>
								<thead>
									<tr className='border-b border-slate-200'>
										<th className={thCls}>User</th>
										<th className={thCls}>
											Contact & Location
										</th>
										<th className={thCls}>Role & Plan</th>
										<th className={thCls}>Activity</th>
										<th className={thCls}>
											Status & Verified
										</th>
										<th className={thCls}>Joined</th>
										<th className={`${thCls} text-right`}>
											Actions
										</th>
									</tr>
								</thead>
								<tbody className='divide-y divide-slate-100'>
									{filteredUsers.map((userItem: any) => {
										const isAdmin =
											userItem.role === "admin";
										const planLabel =
											getPlanLabel(userItem);
										const isExpanded =
											expandedUserId === userItem._id;
										const shortId = userItem._id
											? `${userItem._id.slice(0, 8)}...`
											: "N/A";

										return (
											<Fragment key={userItem._id}>
												<tr
													className={`transition-colors group ${
														isExpanded
															? "bg-orange-50/40"
															: "hover:bg-orange-50/30"
													}`}>
													{/* User: Expand + Avatar + Name + Email w/ copy + ID snippet */}
													<td className={tdCls}>
														<div className='flex items-center gap-2.5'>
															<button
																type='button'
																onClick={() =>
																	setExpandedUserId(
																		isExpanded
																			? null
																			: userItem._id
																	)
																}
																title={
																	isExpanded
																		? "Collapse details"
																		: "Expand details"
																}
																aria-label={
																	isExpanded
																		? "Collapse details"
																		: "Expand details"
																}
																className='h-6 w-6 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-orange-600 hover:border-orange-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer'>
																<ChevronDown
																	size={13}
																	className={`transition-transform duration-150 ${
																		isExpanded
																			? "rotate-180 text-orange-600"
																			: ""
																	}`}
																/>
															</button>
															<div className='w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-sm overflow-hidden shrink-0'>
																{userItem.avatar ? (
																	<img
																		src={
																			userItem.avatar
																		}
																		alt={
																			userItem.name
																		}
																		className='w-full h-full object-cover'
																	/>
																) : (
																	userItem.name
																		?.charAt(
																			0
																		)
																		.toUpperCase() ||
																	"U"
																)}
															</div>
															<div className='min-w-0'>
																<button
																	type='button'
																	onClick={() =>
																		setViewingUser(
																			userItem
																		)
																	}
																	className='text-sm font-semibold text-slate-900 hover:text-orange-600 transition-colors truncate block text-left cursor-pointer max-w-[180px]'>
																	{userItem.name ||
																		"Unknown User"}
																</button>
																<div className='flex items-center gap-1.5 mt-0.5'>
																	<button
																		type='button'
																		onClick={() =>
																			copyText(
																				userItem.email,
																				"Email"
																			)
																		}
																		title='Copy email'
																		className='group/copy inline-flex items-center gap-1 text-xs text-slate-500 hover:text-orange-600 transition-colors cursor-pointer'>
																		<span className='truncate max-w-[165px]'>
																			{userItem.email ||
																				"No email"}
																		</span>
																		{userItem.email && (
																			<Copy
																				size={
																					11
																				}
																				className='opacity-0 group-hover/copy:opacity-100 transition-opacity shrink-0'
																			/>
																		)}
																	</button>
																</div>
																<button
																	type='button'
																	onClick={() =>
																		copyText(
																			userItem._id,
																			"User ID"
																		)
																	}
																	title={`Copy full ID: ${userItem._id}`}
																	className='inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-orange-600 mt-0.5 cursor-pointer'>
																	<Hash
																		size={
																			10
																		}
																	/>
																	{shortId}
																</button>
															</div>
														</div>
													</td>

													{/* Contact & Location */}
													<td className={tdCls}>
														<div className='space-y-1 text-xs'>
															{userItem.phone ? (
																<button
																	type='button'
																	onClick={() =>
																		copyText(
																			userItem.phone,
																			"Phone"
																		)
																	}
																	title='Copy phone'
																	className='group/phone inline-flex items-center gap-1.5 text-slate-700 hover:text-orange-600 font-medium cursor-pointer'>
																	<Phone
																		size={
																			11
																		}
																		className='text-slate-400 shrink-0'
																	/>
																	<span>
																		{
																			userItem.phone
																		}
																	</span>
																	<Copy
																		size={
																			10
																		}
																		className='opacity-0 group-hover/phone:opacity-100 transition-opacity shrink-0'
																	/>
																</button>
															) : (
																<span className='inline-flex items-center gap-1.5 text-slate-400'>
																	<Phone
																		size={
																			11
																		}
																	/>
																	No phone
																</span>
															)}
															<div className='flex items-center gap-1.5 text-slate-500'>
																<MapPin
																	size={11}
																	className='text-slate-400 shrink-0'
																/>
																<span className='truncate max-w-[150px]'>
																	{userItem.location ||
																		"—"}
																</span>
															</div>
															{userItem.company && (
																<div className='flex items-center gap-1.5 text-slate-600 font-medium'>
																	<Building2
																		size={
																			11
																		}
																		className='text-slate-400 shrink-0'
																	/>
																	<span className='truncate max-w-[150px]'>
																		{
																			userItem.company
																		}
																	</span>
																</div>
															)}
														</div>
													</td>

													{/* Role & Plan */}
													<td className={tdCls}>
														<div className='flex flex-col items-start gap-1.5'>
															<span
																className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
																	isAdmin
																		? "bg-orange-50 text-orange-700 ring-orange-600/20"
																		: "bg-slate-100 text-slate-700 ring-slate-500/20"
																}`}>
																{isAdmin && (
																	<Shield
																		size={
																			11
																		}
																	/>
																)}
																{isAdmin
																	? "Admin"
																	: "User"}
															</span>

															<div className='flex items-center gap-1.5'>
																{userItem.isPremium ? (
																	<span className='inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-700'>
																		<Zap
																			size={
																				10
																			}
																			className='fill-current'
																		/>
																		{
																			planLabel
																		}
																	</span>
																) : (
																	<span className='inline-flex items-center rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600'>
																		{
																			planLabel
																		}
																	</span>
																)}
															</div>
														</div>
													</td>

													{/* Activity */}
													<td className={tdCls}>
														<div className='space-y-1 text-xs'>
															<div className='flex items-center gap-2.5 text-slate-600'>
																<span
																	title='Listings'
																	className='inline-flex items-center gap-1 font-medium'>
																	<FileText
																		size={
																			11
																		}
																		className='text-slate-400'
																	/>
																	{userItem.listingsCount ??
																		0}
																</span>
																<span
																	title='Orders'
																	className='inline-flex items-center gap-1 font-medium'>
																	<ShoppingBag
																		size={
																			11
																		}
																		className='text-sky-500'
																	/>
																	{userItem.ordersCount ??
																		0}
																</span>
																<span
																	title='Blogs'
																	className='inline-flex items-center gap-1 font-medium'>
																	<BookOpen
																		size={
																			11
																		}
																		className='text-orange-500'
																	/>
																	{userItem.blogsCount ??
																		0}
																</span>
															</div>
															<div className='flex items-center gap-2.5 text-[11px] text-slate-500'>
																<span className='inline-flex items-center gap-0.5 font-medium text-emerald-700'>
																	$
																	{(
																		userItem.totalSales ||
																		0
																	).toLocaleString(
																		"en-IN"
																	)}
																</span>
																<span className='inline-flex items-center gap-0.5 text-amber-600 font-medium'>
																	<Star
																		size={
																			10
																		}
																		className='fill-amber-500 text-amber-500'
																	/>
																	{(
																		userItem.rating ||
																		0
																	).toFixed(
																		1
																	)}
																</span>
															</div>
														</div>
													</td>

													{/* Status + Verified Badge */}
													<td className={tdCls}>
														<div className='flex flex-col items-start gap-1.5'>
															<StatusBadge
																status={
																	userItem.isBlocked
																		? "rejected"
																		: "active"
																}
															/>
															{userItem.verified ? (
																<span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20'>
																	<CheckCircle
																		size={
																			10
																		}
																	/>
																	Verified
																</span>
															) : (
																<span className='inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-inset ring-slate-500/20'>
																	Unverified
																</span>
															)}
														</div>
													</td>

													{/* Joined Date */}
													<td className={tdCls}>
														<div className='flex items-center gap-1.5 text-xs text-slate-600 whitespace-nowrap'>
															<Calendar
																size={12}
																className='text-slate-400 shrink-0'
															/>
															<span>
																{formatDate(
																	userItem.createdAt
																)}
															</span>
														</div>
													</td>

													{/* Actions */}
													<td
														className={`${tdCls} text-right`}>
														<div className='inline-flex items-center justify-end gap-1'>
															<Button
																size='sm'
																variant='ghost'
																title='Inspect full details'
																onClick={() =>
																	setViewingUser(
																		userItem
																	)
																}
																className='h-8 w-8 p-0 text-slate-500 hover:text-orange-600 hover:bg-orange-50 cursor-pointer'>
																<Eye
																	size={14}
																/>
															</Button>
															<Button
																size='sm'
																variant='ghost'
																title='Edit user'
																onClick={() =>
																	handleEditUser(
																		userItem
																	)
																}
																className='h-8 w-8 p-0 text-slate-500 hover:text-orange-600 hover:bg-orange-50 cursor-pointer'>
																<Edit
																	size={14}
																/>
															</Button>
															<Button
																size='sm'
																variant='ghost'
																title={
																	userItem.verified
																		? "Unverify user"
																		: "Verify user"
																}
																disabled={
																	userItem.isBlocked
																}
																onClick={() =>
																	handleVerifyUser(
																		userItem,
																		!userItem.verified
																	)
																}
																className={`h-8 w-8 p-0 cursor-pointer ${
																	userItem.verified
																		? "text-amber-600 hover:bg-amber-50"
																		: "text-emerald-600 hover:bg-emerald-50"
																}`}>
																{userItem.verified ? (
																	<XCircle
																		size={
																			14
																		}
																	/>
																) : (
																	<CheckCircle
																		size={
																			14
																		}
																	/>
																)}
															</Button>
															<Button
																size='sm'
																variant='ghost'
																title={
																	userItem.isBlocked
																		? "Unblock user"
																		: "Block user"
																}
																onClick={() =>
																	handleBlockUser(
																		userItem,
																		!userItem.isBlocked
																	)
																}
																className={`h-8 w-8 p-0 cursor-pointer ${
																	userItem.isBlocked
																		? "text-emerald-600 hover:bg-emerald-50"
																		: "text-rose-600 hover:bg-rose-50"
																}`}>
																<Ban
																	size={14}
																/>
															</Button>
															<Button
																size='sm'
																variant='ghost'
																title='Delete user'
																disabled={
																	userItem.isBlocked
																}
																onClick={() =>
																	handleDeleteUser(
																		userItem
																	)
																}
																className='h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 cursor-pointer disabled:opacity-40'>
																<Trash2
																	size={14}
																/>
															</Button>
														</div>
													</td>
												</tr>

												{/* Expandable Detail Row */}
												{isExpanded && (
													<tr className='bg-[#fdf8f1]/80 border-b border-slate-200'>
														<td
															colSpan={7}
															className='px-6 py-4'>
															<div className='grid grid-cols-1 lg:grid-cols-12 gap-4 items-start'>
																{/* Account & Bio */}
																<div className='lg:col-span-5 space-y-2.5'>
																	<div className='flex flex-wrap items-center gap-2'>
																		<span className='text-[11px] font-semibold uppercase tracking-wider text-slate-400'>
																			User
																			ID:
																		</span>
																		<button
																			type='button'
																			onClick={() =>
																				copyText(
																					userItem._id,
																					"User ID"
																				)
																			}
																			className='inline-flex items-center gap-1 rounded bg-white border border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-700 hover:border-orange-300 hover:text-orange-600 cursor-pointer'>
																			{
																				userItem._id
																			}
																			<Copy
																				size={
																					10
																				}
																			/>
																		</button>
																		<span className='text-[11px] text-slate-400 inline-flex items-center gap-1'>
																			<Clock
																				size={
																					11
																				}
																			/>
																			Updated:{" "}
																			{formatDateTime(
																				userItem.updatedAt
																			)}
																		</span>
																	</div>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-3'>
																		<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
																			Bio
																			/
																			About
																		</p>
																		<p className='text-xs text-slate-600 leading-relaxed'>
																			{userItem.bio ||
																				"No bio provided by this user."}
																		</p>
																	</div>
																</div>

																{/* Activity Metrics Breakdown */}
																<div className='lg:col-span-5 grid grid-cols-3 sm:grid-cols-6 gap-2'>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-2.5 text-center'>
																		<p className='text-sm font-semibold text-slate-900'>
																			{userItem.listingsCount ??
																				0}
																		</p>
																		<p className='text-[10px] text-slate-500'>
																			Listings
																		</p>
																	</div>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-2.5 text-center'>
																		<p className='text-sm font-semibold text-emerald-700'>
																			{userItem.activeListingsCount ??
																				0}
																		</p>
																		<p className='text-[10px] text-slate-500'>
																			Active
																		</p>
																	</div>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-2.5 text-center'>
																		<p className='text-sm font-semibold text-sky-700'>
																			{userItem.ordersCount ??
																				0}
																		</p>
																		<p className='text-[10px] text-slate-500'>
																			Orders
																		</p>
																	</div>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-2.5 text-center'>
																		<p className='text-sm font-semibold text-orange-600'>
																			{userItem.blogsCount ??
																				0}
																		</p>
																		<p className='text-[10px] text-slate-500'>
																			Blogs
																		</p>
																	</div>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-2.5 text-center'>
																		<p className='text-sm font-semibold text-slate-900'>
																			$
																			{(
																				userItem.totalSales ||
																				0
																			).toLocaleString(
																				"en-IN"
																			)}
																		</p>
																		<p className='text-[10px] text-slate-500'>
																			Sales
																		</p>
																	</div>
																	<div className='rounded-lg border border-slate-200/80 bg-white p-2.5 text-center'>
																		<p className='text-sm font-semibold text-slate-900'>
																			$
																			{(
																				userItem.totalSpent ||
																				0
																			).toLocaleString(
																				"en-IN"
																			)}
																		</p>
																		<p className='text-[10px] text-slate-500'>
																			Spent
																		</p>
																	</div>
																</div>

																{/* Quick Actions */}
																<div className='lg:col-span-2 flex flex-row lg:flex-col items-stretch gap-2'>
																	<Button
																		size='sm'
																		onClick={() =>
																			setViewingUser(
																				userItem
																			)
																		}
																		className='bg-[#0b1220] hover:bg-slate-800 text-white text-xs h-8 cursor-pointer'>
																		<Eye
																			size={
																				13
																			}
																			className='mr-1.5'
																		/>
																		Full
																		Inspector
																	</Button>
																	<Button
																		size='sm'
																		variant='outline'
																		onClick={() =>
																			handleEditUser(
																				userItem
																			)
																		}
																		className='border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs h-8 cursor-pointer'>
																		<Edit
																			size={
																				13
																			}
																			className='mr-1.5'
																		/>
																		Edit
																		Profile
																	</Button>
																</div>
															</div>
														</td>
													</tr>
												)}
											</Fragment>
										);
									})}
								</tbody>
							</table>
						</div>

						{/* Pagination Controls */}
						{paginationData && paginationData.totalPages > 1 && (
							<div className='px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row items-center justify-between gap-3'>
								<div className='text-xs font-medium text-slate-500'>
									Showing{" "}
									<span className='text-slate-900 font-semibold'>
										{(currentPage - 1) * 15 + 1}
									</span>{" "}
									to{" "}
									<span className='text-slate-900 font-semibold'>
										{Math.min(
											currentPage * 15,
											paginationData.totalUsers
										)}
									</span>{" "}
									of{" "}
									<span className='text-slate-900 font-semibold'>
										{paginationData.totalUsers}
									</span>{" "}
									users
								</div>
								<div className='flex items-center gap-1.5'>
									<Button
										variant='outline'
										size='sm'
										onClick={() =>
											setCurrentPage((prev) =>
												Math.max(1, prev - 1)
											)
										}
										disabled={currentPage === 1}
										className='h-8 w-8 p-0 rounded-lg border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-white cursor-pointer'>
										<ChevronLeft size={15} />
									</Button>

									<div className='flex items-center gap-1'>
										{Array.from(
											{
												length: Math.min(
													5,
													paginationData.totalPages
												),
											},
											(_, i) => {
												let pageNum;
												if (
													paginationData.totalPages <=
													5
												) {
													pageNum = i + 1;
												} else {
													if (currentPage <= 3)
														pageNum = i + 1;
													else if (
														currentPage >=
														paginationData.totalPages -
															2
													)
														pageNum =
															paginationData.totalPages -
															4 +
															i;
													else
														pageNum =
															currentPage - 2 + i;
												}

												return (
													<button
														key={pageNum}
														type='button'
														onClick={() =>
															setCurrentPage(
																pageNum
															)
														}
														className={`h-8 w-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
															currentPage ===
															pageNum
																? "bg-orange-600 text-white shadow-sm"
																: "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
														}`}>
														{pageNum}
													</button>
												);
											}
										)}
									</div>

									<Button
										variant='outline'
										size='sm'
										onClick={() =>
											setCurrentPage((prev) =>
												Math.min(
													paginationData.totalPages,
													prev + 1
												)
											)
										}
										disabled={
											currentPage ===
											paginationData.totalPages
										}
										className='h-8 w-8 p-0 rounded-lg border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-white cursor-pointer'>
										<ChevronRight size={15} />
									</Button>
								</div>
							</div>
						)}
					</>
				) : (
					<EmptyState
						icon={Users}
						title='No users found'
						text={
							hasActiveFilters
								? "Try adjusting your search or filter criteria."
								: "Registered users will appear here."
						}
					/>
				)}
			</TableCard>

			{/* Full User Inspector Modal */}
			{viewingUser && (
				<div className='fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4'>
					<div className='bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto'>
						{/* Dark Navy Inspector Header */}
						<div className='bg-[#0b1220] text-white px-6 py-5 rounded-t-2xl flex items-start justify-between gap-4'>
							<div className='flex items-center gap-4 min-w-0'>
								<div className='w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold text-xl overflow-hidden shrink-0'>
									{viewingUser.avatar ? (
										<img
											src={viewingUser.avatar}
											alt={viewingUser.name}
											className='w-full h-full object-cover'
										/>
									) : (
										viewingUser.name
											?.charAt(0)
											.toUpperCase() || "U"
									)}
								</div>
								<div className='min-w-0'>
									<div className='flex flex-wrap items-center gap-2'>
										<h2 className='text-lg font-semibold text-white truncate'>
											{viewingUser.name || "Unknown User"}
										</h2>
										<StatusBadge
											status={
												viewingUser.isBlocked
													? "rejected"
													: "active"
											}
										/>
										{viewingUser.verified ? (
											<span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-inset ring-emerald-400/30'>
												<CheckCircle size={11} />
												Verified
											</span>
										) : (
											<span className='inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-slate-300'>
												Unverified
											</span>
										)}
										{viewingUser.isPremium && (
											<span className='inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-inset ring-amber-400/30'>
												<Zap
													size={11}
													className='fill-current'
												/>
												{getPlanLabel(viewingUser)}
											</span>
										)}
									</div>
									<div className='flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-300'>
										<button
											type='button'
											onClick={() =>
												copyText(
													viewingUser.email,
													"Email"
												)
											}
											className='inline-flex items-center gap-1 hover:text-orange-400 transition-colors cursor-pointer'>
											<span className='truncate'>
												{viewingUser.email || "No email"}
											</span>
											{viewingUser.email && (
												<Copy size={11} />
											)}
										</button>
										<span className='text-white/20'>•</span>
										<button
											type='button'
											onClick={() =>
												copyText(
													viewingUser._id,
													"User ID"
												)
											}
											className='inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 hover:text-orange-400 transition-colors cursor-pointer'>
											<Hash size={11} />
											{viewingUser._id}
											<Copy size={10} />
										</button>
									</div>
								</div>
							</div>
							<Button
								variant='ghost'
								size='icon'
								onClick={() => setViewingUser(null)}
								className='text-slate-300 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer'>
								<X size={18} />
							</Button>
						</div>

						<div className='p-6 space-y-6'>
							{/* Contact, Identity & Dates */}
							<div>
								<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5'>
									Profile & Account Metadata
								</p>
								<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm'>
									<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
										<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Phone
										</p>
										{viewingUser.phone ? (
											<button
												type='button'
												onClick={() =>
													copyText(
														viewingUser.phone,
														"Phone"
													)
												}
												className='text-slate-800 font-medium flex items-center gap-1.5 hover:text-orange-600 cursor-pointer'>
												<Phone
													size={13}
													className='text-slate-400'
												/>
												{viewingUser.phone}
												<Copy
													size={11}
													className='text-slate-400'
												/>
											</button>
										) : (
											<p className='text-slate-400 font-medium flex items-center gap-1.5'>
												<Phone size={13} />
												Not provided
											</p>
										)}
									</div>
									<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
										<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Location
										</p>
										<p className='text-slate-800 font-medium flex items-center gap-1.5'>
											<MapPin
												size={13}
												className='text-slate-400 shrink-0'
											/>
											<span className='truncate'>
												{viewingUser.location ||
													"Not provided"}
											</span>
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
										<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Company / Business
										</p>
										<p className='text-slate-800 font-medium flex items-center gap-1.5'>
											<Building2
												size={13}
												className='text-slate-400 shrink-0'
											/>
											<span className='truncate'>
												{viewingUser.company ||
													"Not provided"}
											</span>
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
										<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Plan & Tier
										</p>
										<p className='text-slate-800 font-medium flex items-center gap-1.5'>
											<Zap
												size={13}
												className={
													viewingUser.isPremium
														? "text-amber-500 fill-amber-500"
														: "text-slate-400"
												}
											/>
											{getPlanLabel(viewingUser)}
											{viewingUser.isPremium
												? " (Premium)"
												: " (Standard)"}
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
										<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Joined Date
										</p>
										<p className='text-slate-800 font-medium flex items-center gap-1.5'>
											<Calendar
												size={13}
												className='text-slate-400 shrink-0'
											/>
											{formatDateTime(
												viewingUser.createdAt
											)}
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
										<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1'>
											Last Updated
										</p>
										<p className='text-slate-800 font-medium flex items-center gap-1.5'>
											<Clock
												size={13}
												className='text-slate-400 shrink-0'
											/>
											{formatDateTime(
												viewingUser.updatedAt
											)}
										</p>
									</div>
								</div>
							</div>

							{/* Activity & Business Metrics */}
							<div>
								<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5'>
									Activity, Revenue & Reputation
								</p>
								<div className='grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5'>
									<div className='rounded-lg border border-slate-200 p-3 text-center'>
										<FileText
											size={14}
											className='mx-auto text-slate-400 mb-1'
										/>
										<p className='text-base font-semibold text-slate-900'>
											{viewingUser.listingsCount ??
												viewingUser.listings?.length ??
												0}
										</p>
										<p className='text-[11px] text-slate-500'>
											Listings
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 p-3 text-center'>
										<Activity
											size={14}
											className='mx-auto text-emerald-500 mb-1'
										/>
										<p className='text-base font-semibold text-emerald-700'>
											{viewingUser.activeListingsCount ??
												0}
										</p>
										<p className='text-[11px] text-slate-500'>
											Active
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 p-3 text-center'>
										<ShoppingBag
											size={14}
											className='mx-auto text-sky-500 mb-1'
										/>
										<p className='text-base font-semibold text-slate-900'>
											{viewingUser.ordersCount ??
												viewingUser.orderCount ??
												0}
										</p>
										<p className='text-[11px] text-slate-500'>
											Orders
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 p-3 text-center'>
										<BookOpen
											size={14}
											className='mx-auto text-orange-500 mb-1'
										/>
										<p className='text-base font-semibold text-slate-900'>
											{viewingUser.blogsCount ??
												viewingUser.blogCount ??
												0}
										</p>
										<p className='text-[11px] text-slate-500'>
											Blogs
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 p-3 text-center'>
										<TrendingUp
											size={14}
											className='mx-auto text-emerald-500 mb-1'
										/>
										<p className='text-base font-semibold text-slate-900'>
											$
											{(
												viewingUser.totalSales || 0
											).toLocaleString("en-IN")}
										</p>
										<p className='text-[11px] text-slate-500'>
											Total Sales
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 p-3 text-center'>
										<DollarSign
											size={14}
											className='mx-auto text-indigo-500 mb-1'
										/>
										<p className='text-base font-semibold text-slate-900'>
											$
											{(
												viewingUser.totalSpent || 0
											).toLocaleString("en-IN")}
										</p>
										<p className='text-[11px] text-slate-500'>
											Total Spent
										</p>
									</div>
									<div className='rounded-lg border border-slate-200 p-3 text-center col-span-2 sm:col-span-1'>
										<Star
											size={14}
											className='mx-auto text-amber-500 fill-amber-500 mb-1'
										/>
										<p className='text-base font-semibold text-slate-900'>
											{(viewingUser.rating || 0).toFixed(
												1
											)}
										</p>
										<p className='text-[11px] text-slate-500'>
											{viewingUser.reviews?.length || 0}{" "}
											reviews
										</p>
									</div>
								</div>
							</div>

							{/* Bio */}
							<div>
								<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5'>
									Bio / Description
								</p>
								<p className='text-sm text-slate-600 bg-[#fdf8f1] rounded-lg border border-slate-200 p-3.5 leading-relaxed'>
									{viewingUser.bio ||
										"No bio provided by this user."}
								</p>
							</div>

							{/* Role & Account Actions */}
							<div className='pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3'>
								<div className='flex items-center gap-2'>
									<span className='text-xs font-semibold text-slate-500 flex items-center gap-1'>
										<UserCog size={14} /> Role:
									</span>
									<select
										value={viewingUser.role || "user"}
										onChange={(e) =>
											handleRoleChange(
												viewingUser,
												e.target.value
											)
										}
										aria-label='Change user role'
										className='h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer'>
										<option value='user'>User</option>
										<option value='admin'>Admin</option>
									</select>
								</div>

								<div className='flex flex-wrap items-center gap-2'>
									<Button
										size='sm'
										variant='outline'
										onClick={() =>
											handleEditUser(viewingUser)
										}
										className='border-slate-200 text-slate-700 hover:bg-slate-50 text-xs cursor-pointer gap-1.5'>
										<Edit size={13} />
										Edit
									</Button>
									<Button
										size='sm'
										variant='outline'
										disabled={viewingUser.isBlocked}
										onClick={() =>
											handleVerifyUser(
												viewingUser,
												!viewingUser.verified
											)
										}
										className={`text-xs cursor-pointer gap-1.5 ${
											viewingUser.verified
												? "border-amber-200 text-amber-700 hover:bg-amber-50"
												: "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
										}`}>
										{viewingUser.verified ? (
											<>
												<XCircle size={13} />
												Unverify
											</>
										) : (
											<>
												<CheckCircle size={13} />
												Verify
											</>
										)}
									</Button>
									<Button
										size='sm'
										variant='outline'
										onClick={() =>
											handleBlockUser(
												viewingUser,
												!viewingUser.isBlocked
											)
										}
										className={`text-xs cursor-pointer gap-1.5 ${
											viewingUser.isBlocked
												? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
												: "border-rose-200 text-rose-700 hover:bg-rose-50"
										}`}>
										<Ban size={13} />
										{viewingUser.isBlocked
											? "Unblock"
											: "Block"}
									</Button>
									<Button
										size='sm'
										variant='destructive'
										disabled={viewingUser.isBlocked}
										onClick={() =>
											handleDeleteUser(viewingUser)
										}
										className='text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer gap-1.5'>
										<Trash2 size={13} />
										Delete
									</Button>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Edit User Modal */}
			{editingUser && (
				<div className='fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4'>
					<div className='bg-white rounded-xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
						<div className='p-6'>
							<div className='flex items-center justify-between mb-6 pb-4 border-b border-slate-100'>
								<div>
									<h2 className='text-xl font-semibold text-slate-900'>
										Edit User
									</h2>
									<p className='text-xs text-slate-500 mt-0.5'>
										Update user profile details
									</p>
								</div>
								<Button
									variant='ghost'
									size='icon'
									onClick={() => setEditingUser(null)}
									className='hover:bg-slate-100 cursor-pointer'>
									<X size={18} />
								</Button>
							</div>

							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								<div className='space-y-4'>
									<div>
										<label className='block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1'>
											Full Name
										</label>
										<Input
											type='text'
											value={editFormData.name}
											onChange={(e) =>
												setEditFormData({
													...editFormData,
													name: e.target.value,
												})
											}
											className='h-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-orange-500/20 transition-all'
											placeholder='Enter name'
										/>
									</div>

									<div>
										<label className='block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1'>
											Email Address
										</label>
										<Input
											type='email'
											value={editFormData.email}
											onChange={(e) =>
												setEditFormData({
													...editFormData,
													email: e.target.value,
												})
											}
											className='h-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-orange-500/20 transition-all'
											placeholder='Enter email'
										/>
									</div>

									<div>
										<label className='block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1'>
											Phone Number
										</label>
										<Input
											type='tel'
											value={editFormData.phone}
											onChange={(e) =>
												setEditFormData({
													...editFormData,
													phone: e.target.value,
												})
											}
											className='h-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-orange-500/20 transition-all'
											placeholder='Enter phone number'
										/>
									</div>
								</div>

								<div className='space-y-4'>
									<div>
										<label className='block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1'>
											Location
										</label>
										<Input
											type='text'
											value={editFormData.location}
											onChange={(e) =>
												setEditFormData({
													...editFormData,
													location: e.target.value,
												})
											}
											className='h-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-orange-500/20 transition-all'
											placeholder='e.g. Mumbai, India'
										/>
									</div>

									<div>
										<label className='block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1'>
											Company / Business
										</label>
										<Input
											type='text'
											value={editFormData.company}
											onChange={(e) =>
												setEditFormData({
													...editFormData,
													company: e.target.value,
												})
											}
											className='h-10 bg-slate-50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-orange-500/20 transition-all'
											placeholder='Enter company name'
										/>
									</div>

									<div className='pt-1'>
										<p className='text-xs text-slate-500 bg-orange-50/60 p-3 rounded-lg border border-dashed border-orange-200'>
											<Shield
												size={14}
												className='inline mr-1.5 text-orange-600'
											/>
											These details are visible to other
											users on the platform.
										</p>
									</div>
								</div>
							</div>

							<div className='mt-5'>
								<label className='block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1'>
									Bio / Description
								</label>
								<textarea
									value={editFormData.bio}
									onChange={(e) =>
										setEditFormData({
											...editFormData,
											bio: e.target.value,
										})
									}
									className='w-full min-h-[110px] px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all resize-none text-sm'
									placeholder='Tell us about the user...'
								/>
							</div>

							<div className='flex gap-3 mt-6 pt-4 border-t border-slate-100'>
								<Button
									onClick={handleSaveEdit}
									className='flex-1 h-11 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl shadow-sm transition-all cursor-pointer'>
									<Save size={16} className='mr-2' />
									Save Changes
								</Button>
								<Button
									variant='outline'
									onClick={() => setEditingUser(null)}
									className='h-11 px-6 border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all cursor-pointer'>
									Cancel
								</Button>
							</div>
						</div>
					</div>
				</div>
			)}
		</DashboardShell>
	);
}
