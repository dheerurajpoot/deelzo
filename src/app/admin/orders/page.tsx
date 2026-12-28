"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	ShoppingCart,
	Search,
	Eye,
	Loader2,
	CheckCircle,
	Clock,
	Package,
	DollarSign,
	CreditCard,
	Zap,
	Wallet,
	Edit3,
	Trash2,
	User,
	RefreshCw,
	Receipt,
	ExternalLink,
	XCircle,
	Calendar,
	MapPin,
	FileText,
	X,
} from "lucide-react";
import { toast } from "sonner";
import { orderService } from "@/services/orderService";
import InvoiceGenerator from "@/components/InvoiceGenerator";
import Image from "next/image";
import { convertPrice } from "@/lib/currencyUtils";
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

interface Order {
	_id: string;
	orderId: string;
	user: {
		name: string;
		email: string;
	};
	productSnapshot?: {
		title: string;
		price: number;
		thumbnail?: string;
		category?: string;
		currency: string;
	};
	items?: {
		product: string;
		snapshot: {
			title: string;
			price: number;
			thumbnail?: string;
			category?: string;
			currency: string;
		};
		quantity: number;
	}[];
	amount: number;
	discountApplied?: number;
	finalAmount: number;
	currency: string;
	paymentStatus: string;
	deliveryStatus?: string;
	status: string;
	transactionId?: string;
	paymentMethod?: string;
	paymentProofUrl?: string;
	network?: string;
	senderWallet?: string;
	orderType?: string;
	listingId?: string;
	listingSlug?: string;
	shippingAddress?: Record<string, string | undefined> | string;
	billingAddress?: Record<string, string | undefined> | string;
	notes?: string;
	createdAt: string;
	updatedAt?: string;
}

interface Stats {
	totalRevenue: number;
	totalOrders: number;
	completedOrders: number;
	pendingOrders: number;
	failedOrders: number;
}

interface StatusCounts {
	all: number;
	pending: number;
	processing: number;
	completed: number;
	cancelled: number;
	refunded: number;
}

const STATUS_TABS: { value: keyof StatusCounts; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "pending", label: "Pending" },
	{ value: "processing", label: "Processing" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "refunded", label: "Refunded" },
];

export default function AdminOrdersPage() {
	const [orders, setOrders] = useState<Order[]>([]);
	const [stats, setStats] = useState<Stats>({
		totalRevenue: 0,
		totalOrders: 0,
		completedOrders: 0,
		pendingOrders: 0,
		failedOrders: 0,
	});
	const [statusCounts, setStatusCounts] = useState<StatusCounts>({
		all: 0,
		pending: 0,
		processing: 0,
		completed: 0,
		cancelled: 0,
		refunded: 0,
	});
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedStatus, setSelectedStatus] = useState<string>("all");
	const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>("all");
	const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
	const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
	const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [updatingOrder, setUpdatingOrder] = useState<Order | null>(null);
	const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
	const [newStatus, setNewStatus] = useState<string>("");
	const [newPaymentStatus, setNewPaymentStatus] = useState<string>("");
	const [newDeliveryStatus, setNewDeliveryStatus] = useState<string>("");
	const [updateLoading, setUpdateLoading] = useState(false);

	const fetchOrders = async () => {
		try {
			setLoading(true);
			const allOrders = (await orderService.getAllOrders()) as Order[];

			// 1. Filter
			let filtered = allOrders;
			if (selectedStatus !== "all") {
				filtered = filtered.filter((o) => o.status === selectedStatus);
			}
			if (selectedPaymentStatus !== "all") {
				filtered = filtered.filter((o) => o.paymentStatus === selectedPaymentStatus);
			}
			if (searchQuery) {
				const q = searchQuery.toLowerCase();
				filtered = filtered.filter(
					(o) =>
						o.orderId?.toLowerCase().includes(q) ||
						o.user?.name?.toLowerCase().includes(q) ||
						o.user?.email?.toLowerCase().includes(q)
				);
			}

			// 2. Stats
			const computedStats: Stats = {
				totalRevenue: allOrders.reduce((acc, o) => {
					if (o.paymentStatus !== "completed") return acc;
					const amountInINR = convertPrice(o.finalAmount, o.currency || "INR", "INR");
					return acc + amountInINR;
				}, 0),
				totalOrders: allOrders.length,
				completedOrders: allOrders.filter((o) => o.status === "completed").length,
				pendingOrders: allOrders.filter((o) => o.status === "pending").length,
				failedOrders: allOrders.filter((o) => o.status === "failed").length,
			};

			const counts: StatusCounts = {
				all: allOrders.length,
				pending: allOrders.filter((o) => o.status === "pending").length,
				processing: allOrders.filter((o) => o.status === "processing").length,
				completed: allOrders.filter((o) => o.status === "completed").length,
				cancelled: allOrders.filter((o) => o.status === "cancelled").length,
				refunded: allOrders.filter((o) => o.status === "refunded").length,
			};

			setOrders(filtered);
			setStats(computedStats);
			setStatusCounts(counts);
		} catch (error) {
			toast.error("Failed to fetch orders");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchOrders();
	}, [selectedStatus, selectedPaymentStatus]);

	// Debounce search
	useEffect(() => {
		const timer = setTimeout(() => fetchOrders(), 500);
		return () => clearTimeout(timer);
	}, [searchQuery]);

	const getPaymentMethodIcon = (method?: string) => {
		switch (method?.toLowerCase()) {
			case "binance":
			case "usdt":
				return <Wallet size={14} className='text-amber-500' />;
			case "payu":
				return <Zap size={14} className='text-emerald-500' />;
			default:
				return <CreditCard size={14} className='text-slate-400' />;
		}
	};

	const handleDeleteOrder = async () => {
		if (!deletingOrder) return;
		try {
			setDeleteLoading(true);
			const { ref, remove } = await import("firebase/database");
			const { db } = await import("@/lib/firebase");
			await remove(ref(db, `orders/${deletingOrder._id}`));
			toast.success("Order purged successfully");
			setIsDeleteDialogOpen(false);
			if (viewingOrder?._id === deletingOrder._id) {
				setIsViewDialogOpen(false);
				setViewingOrder(null);
			}
			fetchOrders();
		} catch (error) {
			toast.error("Purge failed");
		} finally {
			setDeleteLoading(false);
		}
	};

	const handleUpdateStatus = async (targetOrder?: Order) => {
		const orderToUpdate = targetOrder || updatingOrder;
		if (!orderToUpdate) return;
		try {
			setUpdateLoading(true);

			const updates: Record<string, string> = {
				status: newStatus,
				paymentStatus: newPaymentStatus,
				deliveryStatus: newDeliveryStatus,
			};

			// Auto-complete if order status changed to completed but others are still pending/processing
			if (newStatus === "completed" && orderToUpdate.status !== "completed") {
				updates.paymentStatus = "completed";
				updates.deliveryStatus = "completed";
			}

			await orderService.updateOrder(orderToUpdate._id, updates);

			// If marketplace listing order is completed, mark the listing sold
			if (
				updates.status === "completed" &&
				orderToUpdate.orderType === "marketplace" &&
				orderToUpdate.listingId
			) {
				try {
					const { listingService } = await import("@/services/listingService");
					await listingService.updateListing(orderToUpdate.listingId, { status: "sold" });
				} catch (e) {
					console.error("Failed to mark listing sold:", e);
				}
			}

			toast.success("Statuses synchronized successfully");
			setIsUpdateDialogOpen(false);
			if (viewingOrder && viewingOrder._id === orderToUpdate._id) {
				setViewingOrder({
					...viewingOrder,
					status: updates.status,
					paymentStatus: updates.paymentStatus,
					deliveryStatus: updates.deliveryStatus,
				});
			}
			fetchOrders();
		} catch (error) {
			toast.error("Status synchronization failed");
		} finally {
			setUpdateLoading(false);
		}
	};

	// Helper to get item list for display
	const getOrderItems = (order: Order) => {
		if (order.items && order.items.length > 0) return order.items;
		if (order.productSnapshot)
			return [{ snapshot: order.productSnapshot, quantity: 1, product: "" }];
		return [];
	};

	const openViewModal = (order: Order) => {
		setViewingOrder(order);
		setUpdatingOrder(order);
		setNewStatus(order.status);
		setNewPaymentStatus(order.paymentStatus);
		setNewDeliveryStatus(order.deliveryStatus || "pending");
		setIsViewDialogOpen(true);
	};

	const openUpdateModal = (order: Order) => {
		setUpdatingOrder(order);
		setNewStatus(order.status);
		setNewPaymentStatus(order.paymentStatus);
		setNewDeliveryStatus(order.deliveryStatus || "pending");
		setIsUpdateDialogOpen(true);
	};

	const formatCurrency = (amount: number, currency?: string) => {
		const symbol = currency === "USD" ? "$" : "₹";
		return `${symbol}${amount.toLocaleString()}`;
	};

	const formatAddress = (addr?: Record<string, string | undefined> | string) => {
		if (!addr) return null;
		if (typeof addr === "string") return addr;
		const parts = Object.values(addr).filter(Boolean);
		return parts.length > 0 ? parts.join(", ") : null;
	};

	const hasActiveFilters =
		searchQuery.trim() !== "" ||
		selectedStatus !== "all" ||
		selectedPaymentStatus !== "all";

	const clearFilters = () => {
		setSearchQuery("");
		setSelectedStatus("all");
		setSelectedPaymentStatus("all");
	};

	return (
		<DashboardShell
			role='admin'
			title='Orders & Sales'
			breadcrumb={["Admin", "Sales", "Orders"]}
			description='Monitor transactions, verify payments, and manage fulfillment across all marketplace orders.'
			actions={
				<Button
					variant='outline'
					size='sm'
					onClick={() => fetchOrders()}
					disabled={loading}
					className='rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-50 gap-1.5'>
					<RefreshCw size={14} className={loading ? "animate-spin" : ""} />
					Refresh
				</Button>
			}>
			<Hero
				title='Order Management'
				subtitle='Track gross revenue, inspect transaction records, and synchronize payment & delivery statuses in real time.'
				chips={["Live Ledger", "Multi-Currency", "Invoice Ready"]}>
				<div className='flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3'>
					<div className='w-9 h-9 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center'>
						<DollarSign size={18} />
					</div>
					<div>
						<p className='text-[11px] font-medium uppercase tracking-wider text-slate-400'>
							Settled Revenue (INR)
						</p>
						<p className='text-lg font-semibold text-white'>
							₹{stats.totalRevenue.toLocaleString()}
						</p>
					</div>
				</div>
			</Hero>

			{/* Summary StatCards */}
			<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
				<StatCard
					label='Total Orders'
					value={stats.totalOrders}
					icon={Package}
					tone='indigo'
					hint='All recorded transactions'
				/>
				<StatCard
					label='Gross Revenue'
					value={`₹${stats.totalRevenue.toLocaleString()}`}
					icon={DollarSign}
					tone='emerald'
					hint='Converted settled payments'
				/>
				<StatCard
					label='Pending Orders'
					value={stats.pendingOrders}
					icon={Clock}
					tone='amber'
					hint='Awaiting fulfillment'
				/>
				<StatCard
					label='Completed Orders'
					value={stats.completedOrders}
					icon={CheckCircle}
					tone='sky'
					hint='Fulfilled & delivered'
				/>
			</div>

			{/* Toolbar: Status Tabs + Search + Payment Status Filter */}
			<Panel className='mb-6' flush>
				<div className='p-4 space-y-4'>
					{/* Status filter tabs with counts */}
					<div className='flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3'>
						{STATUS_TABS.map((tab) => {
							const active = selectedStatus === tab.value;
							const count = statusCounts[tab.value] ?? 0;
							return (
								<button
									key={tab.value}
									type='button'
									onClick={() => setSelectedStatus(tab.value)}
									className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
										active
											? "bg-orange-600 text-white shadow-sm"
											: "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
									}`}>
									<span>{tab.label}</span>
									<span
										className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
											active
												? "bg-white/20 text-white"
												: "bg-white text-slate-500 border border-slate-200"
										}`}>
										{count}
									</span>
								</button>
							);
						})}
					</div>

					{/* Search & Payment Status Filter */}
					<div className='flex flex-col sm:flex-row gap-3 items-stretch sm:items-center'>
						<div className='relative flex-1'>
							<Search
								className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
								size={16}
							/>
							<Input
								placeholder='Search by Order ID, customer name, or email...'
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className='pl-9 h-10 rounded-lg border-slate-200 bg-white text-sm focus-visible:ring-orange-500'
							/>
							{searchQuery && (
								<button
									type='button'
									onClick={() => setSearchQuery("")}
									className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600'>
									<X size={14} />
								</button>
							)}
						</div>

						<div className='flex items-center gap-2'>
							<Select
								value={selectedPaymentStatus}
								onValueChange={setSelectedPaymentStatus}>
								<SelectTrigger className='w-full sm:w-[190px] h-10 rounded-lg border-slate-200 bg-white text-xs font-medium text-slate-700 focus:ring-orange-500'>
									<SelectValue placeholder='Payment Status' />
								</SelectTrigger>
								<SelectContent className='rounded-xl border-slate-200 shadow-lg'>
									<SelectItem value='all'>All Payments</SelectItem>
									<SelectItem value='completed'>Payment: Completed</SelectItem>
									<SelectItem value='processing'>Payment: Processing</SelectItem>
									<SelectItem value='pending'>Payment: Pending</SelectItem>
									<SelectItem value='failed'>Payment: Failed</SelectItem>
									<SelectItem value='refunded'>Payment: Refunded</SelectItem>
								</SelectContent>
							</Select>

							{hasActiveFilters && (
								<Button
									variant='ghost'
									size='sm'
									onClick={clearFilters}
									className='h-10 px-3 text-xs font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50'>
									Reset
								</Button>
							)}
						</div>
					</div>
				</div>
			</Panel>

			{/* Orders Table */}
			<TableCard>
				{loading ? (
					<div className='overflow-x-auto'>
						<table className='w-full'>
							<thead className='border-b border-slate-100'>
								<tr>
									<th className={thCls}>Order ID</th>
									<th className={thCls}>Customer</th>
									<th className={thCls}>Item</th>
									<th className={thCls}>Amount</th>
									<th className={thCls}>Payment</th>
									<th className={thCls}>Status</th>
									<th className={thCls}>Date</th>
									<th className={`${thCls} text-right`}>Actions</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{Array.from({ length: 6 }).map((_, idx) => (
									<tr key={idx} className='animate-pulse'>
										<td className={tdCls}>
											<div className='h-4 w-24 rounded bg-slate-200/70' />
										</td>
										<td className={tdCls}>
											<div className='space-y-1.5'>
												<div className='h-3.5 w-28 rounded bg-slate-200/70' />
												<div className='h-3 w-36 rounded bg-slate-100' />
											</div>
										</td>
										<td className={tdCls}>
											<div className='flex items-center gap-3'>
												<div className='h-9 w-9 rounded-md bg-slate-200/70 shrink-0' />
												<div className='h-3.5 w-32 rounded bg-slate-200/70' />
											</div>
										</td>
										<td className={tdCls}>
											<div className='h-4 w-16 rounded bg-slate-200/70' />
										</td>
										<td className={tdCls}>
											<div className='h-5 w-20 rounded-full bg-slate-200/70' />
										</td>
										<td className={tdCls}>
											<div className='h-5 w-20 rounded-full bg-slate-200/70' />
										</td>
										<td className={tdCls}>
											<div className='h-3.5 w-20 rounded bg-slate-100' />
										</td>
										<td className={`${tdCls} text-right`}>
											<div className='flex justify-end gap-1'>
												<div className='h-8 w-8 rounded-lg bg-slate-100' />
												<div className='h-8 w-8 rounded-lg bg-slate-100' />
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : orders.length === 0 ? (
					<div className='p-6'>
						<EmptyState
							icon={ShoppingCart}
							title={hasActiveFilters ? "No matching orders found" : "No orders yet"}
							text={
								hasActiveFilters
									? "Try adjusting your search query, order status tab, or payment filter."
									: "Orders placed on the marketplace will appear here."
							}
						/>
						{hasActiveFilters && (
							<div className='flex justify-center pb-6'>
								<Button
									variant='outline'
									size='sm'
									onClick={clearFilters}
									className='rounded-lg border-orange-200 text-orange-600 hover:bg-orange-50'>
									Clear all filters
								</Button>
							</div>
						)}
					</div>
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full'>
							<thead className='border-b border-slate-100'>
								<tr>
									<th className={thCls}>Order ID</th>
									<th className={thCls}>Customer</th>
									<th className={thCls}>Item</th>
									<th className={thCls}>Amount</th>
									<th className={thCls}>Payment</th>
									<th className={thCls}>Status</th>
									<th className={thCls}>Date</th>
									<th className={`${thCls} text-right`}>Actions</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{orders.map((order) => {
									const items = getOrderItems(order);
									return (
										<tr
											key={order._id}
											className='group hover:bg-orange-50/30 transition-colors'>
											<td className={tdCls}>
												<button
													type='button'
													onClick={() => openViewModal(order)}
													className='font-mono text-xs font-semibold text-slate-900 hover:text-orange-600 transition-colors text-left'>
													#{order.orderId}
												</button>
											</td>
											<td className={tdCls}>
												<div className='min-w-[140px]'>
													<p className='text-xs font-semibold text-slate-900 truncate max-w-[180px]'>
														{order.user?.name || "Anonymous"}
													</p>
													<p className='text-[11px] text-slate-500 truncate max-w-[180px]'>
														{order.user?.email || "No Email"}
													</p>
												</div>
											</td>
											<td className={tdCls}>
												<div className='flex items-center gap-3 min-w-[180px]'>
													<div className='w-9 h-9 rounded-lg bg-slate-50 border border-slate-200/80 shrink-0 overflow-hidden relative'>
														{items[0]?.snapshot?.thumbnail ? (
															<Image
																fill
																src={items[0].snapshot.thumbnail}
																sizes='36px'
																alt={items[0].snapshot.title}
																className='object-cover'
															/>
														) : (
															<div className='w-full h-full flex items-center justify-center text-slate-300'>
																<Package size={16} />
															</div>
														)}
													</div>
													<div className='min-w-0'>
														<p className='text-xs font-medium text-slate-900 truncate max-w-[180px]'>
															{items[0]?.snapshot?.title || "N/A"}
														</p>
														<p className='text-[11px] text-slate-400'>
															{items.length > 1
																? `+${items.length - 1} more item${items.length > 2 ? "s" : ""}`
																: items[0]?.snapshot?.category || "Single item"}
														</p>
													</div>
												</div>
											</td>
											<td className={tdCls}>
												<div>
													<p className='text-sm font-semibold text-slate-900 whitespace-nowrap'>
														{formatCurrency(order.finalAmount, order.currency)}
													</p>
													<p className='text-[10px] font-medium uppercase text-slate-400'>
														{order.currency || "INR"}
													</p>
												</div>
											</td>
											<td className={tdCls}>
												<div className='flex flex-col items-start gap-1'>
													<StatusBadge status={order.paymentStatus} />
													<span className='inline-flex items-center gap-1 text-[11px] text-slate-500 capitalize'>
														{getPaymentMethodIcon(order.paymentMethod)}
														{order.paymentMethod || "card"}
													</span>
												</div>
											</td>
											<td className={tdCls}>
												<StatusBadge status={order.status} />
											</td>
											<td className={tdCls}>
												<div className='whitespace-nowrap'>
													<p className='text-xs font-medium text-slate-700'>
														{new Date(order.createdAt).toLocaleDateString()}
													</p>
													<p className='text-[11px] text-slate-400'>
														{new Date(order.createdAt).toLocaleTimeString([], {
															hour: "2-digit",
															minute: "2-digit",
														})}
													</p>
												</div>
											</td>
											<td className={`${tdCls} text-right`}>
												<div className='flex items-center justify-end gap-1'>
													<InvoiceGenerator order={order as any} variant='icon' />
													<Button
														size='icon'
														variant='ghost'
														title='View order details'
														onClick={() => openViewModal(order)}
														className='h-8 w-8 rounded-lg text-slate-500 hover:bg-orange-50 hover:text-orange-600'>
														<Eye size={16} />
													</Button>
													<Button
														size='icon'
														variant='ghost'
														title='Update statuses'
														onClick={() => openUpdateModal(order)}
														className='h-8 w-8 rounded-lg text-slate-500 hover:bg-orange-50 hover:text-orange-600'>
														<Edit3 size={16} />
													</Button>
													<Button
														size='icon'
														variant='ghost'
														title='Delete order'
														onClick={() => {
															setDeletingOrder(order);
															setIsDeleteDialogOpen(true);
														}}
														className='h-8 w-8 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600'>
														<Trash2 size={16} />
													</Button>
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

			{/* Comprehensive Order Detail Modal */}
			<Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
				<DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-0 border border-slate-200 shadow-xl bg-white'>
					<DialogHeader className='px-6 py-5 flex flex-row items-center justify-between border-b border-slate-100 bg-slate-50/60'>
						<div className='flex items-center gap-3'>
							<div className='w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm'>
								<Receipt size={20} />
							</div>
							<div>
								<DialogTitle className='text-lg font-semibold text-slate-900'>
									Order #{viewingOrder?.orderId}
								</DialogTitle>
								<p className='text-xs text-slate-500'>
									Complete transaction record & status controls
								</p>
							</div>
						</div>
						<div className='flex items-center gap-2 pr-6'>
							{viewingOrder && <InvoiceGenerator order={viewingOrder as any} />}
						</div>
					</DialogHeader>

					{viewingOrder && (
						<div className='p-6 space-y-6'>
							{/* Top Status & Timestamps Strip */}
							<div className='grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl border border-slate-200 bg-[#fdf8f1]'>
								<div>
									<p className='text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1'>
										Order Status
									</p>
									<StatusBadge status={viewingOrder.status} />
								</div>
								<div>
									<p className='text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1'>
										Payment Status
									</p>
									<StatusBadge status={viewingOrder.paymentStatus} />
								</div>
								<div>
									<p className='text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1'>
										Delivery Status
									</p>
									<StatusBadge status={viewingOrder.deliveryStatus || "pending"} />
								</div>
								<div>
									<p className='text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1'>
										Timestamps
									</p>
									<p className='text-xs font-medium text-slate-800 flex items-center gap-1'>
										<Calendar size={12} className='text-orange-600' />
										{new Date(viewingOrder.createdAt).toLocaleString()}
									</p>
									{viewingOrder.updatedAt && (
										<p className='text-[11px] text-slate-500 mt-0.5'>
											Updated: {new Date(viewingOrder.updatedAt).toLocaleString()}
										</p>
									)}
								</div>
							</div>

							{/* Itemized Breakdown */}
							<div className='space-y-2.5'>
								<h3 className='text-xs font-semibold uppercase tracking-wider text-slate-500'>
									Order Items ({getOrderItems(viewingOrder).length})
								</h3>
								<div className='rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden'>
									{getOrderItems(viewingOrder).map((item, idx) => (
										<div
											key={idx}
											className='flex items-center gap-4 p-4 bg-white hover:bg-slate-50/60 transition-colors'>
											<div className='w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 shrink-0 overflow-hidden relative'>
												{item.snapshot.thumbnail ? (
													<Image
														fill
														src={item.snapshot.thumbnail}
														sizes='48px'
														alt={item.snapshot.title}
														className='object-cover'
													/>
												) : (
													<div className='w-full h-full flex items-center justify-center text-slate-300'>
														<ShoppingCart size={18} />
													</div>
												)}
											</div>
											<div className='flex-1 min-w-0'>
												<p className='text-[11px] font-medium text-orange-600 uppercase tracking-wider'>
													{item.snapshot.category || "General"}
												</p>
												<p className='text-sm font-semibold text-slate-900 truncate'>
													{item.snapshot.title}
												</p>
												<p className='text-xs text-slate-500'>
													Qty: {item.quantity} × {item.snapshot.currency}{" "}
													{item.snapshot.price.toLocaleString()}
												</p>
											</div>
											<div className='text-right'>
												<p className='text-sm font-semibold text-slate-900'>
													{item.snapshot.currency}{" "}
													{(item.snapshot.price * item.quantity).toLocaleString()}
												</p>
											</div>
										</div>
									))}
								</div>
							</div>

							{/* Customer, Shipping/Billing & Payment Grid */}
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								<div className='rounded-xl border border-slate-200 p-4 space-y-3'>
									<h3 className='text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5'>
										<User size={13} className='text-orange-600' /> Customer & Addresses
									</h3>
									<div className='space-y-1'>
										<p className='text-sm font-semibold text-slate-900'>
											{viewingOrder.user?.name || "Anonymous Client"}
										</p>
										<p className='text-xs text-slate-500'>
											{viewingOrder.user?.email || "No email provided"}
										</p>
									</div>
									{(formatAddress(viewingOrder.shippingAddress) ||
										formatAddress(viewingOrder.billingAddress)) && (
										<div className='pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600'>
											{formatAddress(viewingOrder.shippingAddress) && (
												<div className='flex items-start gap-1.5'>
													<MapPin size={13} className='text-slate-400 mt-0.5 shrink-0' />
													<div>
														<span className='font-medium text-slate-700'>Shipping: </span>
														{formatAddress(viewingOrder.shippingAddress)}
													</div>
												</div>
											)}
											{formatAddress(viewingOrder.billingAddress) && (
												<div className='flex items-start gap-1.5'>
													<MapPin size={13} className='text-slate-400 mt-0.5 shrink-0' />
													<div>
														<span className='font-medium text-slate-700'>Billing: </span>
														{formatAddress(viewingOrder.billingAddress)}
													</div>
												</div>
											)}
										</div>
									)}
									{viewingOrder.notes && (
										<div className='pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-1.5'>
											<FileText size={13} className='text-slate-400 mt-0.5 shrink-0' />
											<div>
												<span className='font-medium text-slate-700'>Notes: </span>
												{viewingOrder.notes}
											</div>
										</div>
									)}
								</div>

								<div className='rounded-xl border border-slate-200 p-4 space-y-3'>
									<h3 className='text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5'>
										<CreditCard size={13} className='text-orange-600' /> Payment & Totals
									</h3>
									<div className='space-y-1.5 text-xs'>
										<div className='flex justify-between text-slate-600'>
											<span>Method</span>
											<span className='font-medium text-slate-900 uppercase inline-flex items-center gap-1.5'>
												{getPaymentMethodIcon(viewingOrder.paymentMethod)}
												{viewingOrder.paymentMethod || "Internal Wallet"}
											</span>
										</div>
										<div className='flex justify-between text-slate-600'>
											<span>Transaction ID</span>
											<span className='font-mono text-slate-800 break-all text-right max-w-[200px]'>
												{viewingOrder.transactionId || "INTERNAL_CREDIT"}
											</span>
										</div>
										{viewingOrder.network && (
											<div className='flex justify-between text-slate-600'>
												<span>Network</span>
												<span className='font-semibold text-slate-900'>{viewingOrder.network}</span>
											</div>
										)}
										{viewingOrder.senderWallet && (
											<div className='flex justify-between text-slate-600'>
												<span>Sender Wallet</span>
												<span className='font-mono text-slate-800 break-all text-right max-w-[200px]'>
													{viewingOrder.senderWallet}
												</span>
											</div>
										)}
										{viewingOrder.paymentProofUrl && (
											<div className='pt-2 border-t border-slate-100'>
												<p className='text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5'>
													Submitted Payment Proof
												</p>
												<a
													href={viewingOrder.paymentProofUrl}
													target='_blank'
													rel='noopener noreferrer'
													className='group flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2 hover:border-orange-300 transition'>
													<img
														src={viewingOrder.paymentProofUrl}
														alt='USDT Payment Proof'
														className='w-14 h-14 rounded-md object-cover border border-slate-200 shrink-0'
													/>
													<div className='min-w-0 flex-1'>
														<p className='text-xs font-semibold text-slate-900 group-hover:text-orange-600'>
															View Full Payment Screenshot
														</p>
														<p className='text-[11px] text-slate-500 truncate'>
															Click to inspect receipt in new tab
														</p>
													</div>
													<ExternalLink size={14} className='text-orange-600 shrink-0' />
												</a>
											</div>
										)}
										<div className='flex justify-between text-slate-600 pt-2 border-t border-slate-100'>
											<span>Subtotal</span>
											<span className='font-medium text-slate-900'>
												{formatCurrency(viewingOrder.amount ?? viewingOrder.finalAmount, viewingOrder.currency)}
											</span>
										</div>
										{typeof viewingOrder.discountApplied === "number" &&
											viewingOrder.discountApplied > 0 && (
												<div className='flex justify-between text-emerald-600'>
													<span>Discount Applied</span>
													<span>
														-{formatCurrency(viewingOrder.discountApplied, viewingOrder.currency)}
													</span>
												</div>
											)}
										<div className='flex justify-between items-center pt-2 border-t border-slate-100'>
											<span className='font-semibold text-slate-900'>Final Total</span>
											<span className='text-base font-bold text-slate-900'>
												{viewingOrder.currency}{" "}
												{viewingOrder.finalAmount.toLocaleString()}
											</span>
										</div>
									</div>
								</div>
							</div>

							{/* Inline Status Update Controls */}
							<div className='rounded-xl border border-orange-200/80 bg-orange-50/40 p-4 space-y-3'>
								<div className='flex flex-wrap items-center justify-between gap-2'>
									<h3 className='text-xs font-semibold uppercase tracking-wider text-slate-800'>
										Update Order &amp; Fulfillment Status
									</h3>
									{viewingOrder.paymentStatus !== "completed" && (
										<div className='flex items-center gap-2'>
											<Button
												type='button'
												size='sm'
												disabled={updateLoading}
												onClick={async () => {
													setNewStatus("completed");
													setNewPaymentStatus("completed");
													setNewDeliveryStatus("completed");
													try {
														setUpdateLoading(true);
														await orderService.updateOrder(viewingOrder._id, {
															status: "completed",
															paymentStatus: "completed",
															deliveryStatus: "completed",
														});
														if (
															viewingOrder.orderType === "marketplace" &&
															viewingOrder.listingId
														) {
															const { listingService } = await import("@/services/listingService");
															await listingService.updateListing(viewingOrder.listingId, {
																status: "sold",
															});
														}
														setViewingOrder({
															...viewingOrder,
															status: "completed",
															paymentStatus: "completed",
															deliveryStatus: "completed",
														});
														toast.success("USDT Payment Approved & Order Completed!");
														fetchOrders();
													} catch {
														toast.error("Failed to approve order");
													} finally {
														setUpdateLoading(false);
													}
												}}
												className='h-8 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold gap-1.5 cursor-pointer'>
												<CheckCircle size={13} />
												Approve Payment
											</Button>
											<Button
												type='button'
												size='sm'
												variant='outline'
												disabled={updateLoading}
												onClick={async () => {
													setNewStatus("cancelled");
													setNewPaymentStatus("failed");
													try {
														setUpdateLoading(true);
														await orderService.updateOrder(viewingOrder._id, {
															status: "cancelled",
															paymentStatus: "failed",
														});
														setViewingOrder({
															...viewingOrder,
															status: "cancelled",
															paymentStatus: "failed",
														});
														toast.success("Payment rejected & order cancelled");
														fetchOrders();
													} catch {
														toast.error("Failed to reject order");
													} finally {
														setUpdateLoading(false);
													}
												}}
												className='h-8 px-3 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold gap-1.5 cursor-pointer'>
												<XCircle size={13} />
												Reject
											</Button>
										</div>
									)}
								</div>
								<div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
									<div className='space-y-1'>
										<p className='text-[11px] font-medium text-slate-600'>Order Status</p>
										<Select value={newStatus} onValueChange={setNewStatus}>
											<SelectTrigger className='h-9 rounded-lg border-slate-200 bg-white text-xs font-medium'>
												<SelectValue placeholder='Order status' />
											</SelectTrigger>
											<SelectContent className='rounded-xl'>
												<SelectItem value='pending'>Pending</SelectItem>
												<SelectItem value='processing'>Processing</SelectItem>
												<SelectItem value='completed'>Completed</SelectItem>
												<SelectItem value='cancelled'>Cancelled</SelectItem>
												<SelectItem value='refunded'>Refunded</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className='space-y-1'>
										<p className='text-[11px] font-medium text-slate-600'>Payment Status</p>
										<Select value={newPaymentStatus} onValueChange={setNewPaymentStatus}>
											<SelectTrigger className='h-9 rounded-lg border-slate-200 bg-white text-xs font-medium'>
												<SelectValue placeholder='Payment status' />
											</SelectTrigger>
											<SelectContent className='rounded-xl'>
												<SelectItem value='processing'>Processing</SelectItem>
												<SelectItem value='completed'>Completed</SelectItem>
												<SelectItem value='failed'>Failed</SelectItem>
												<SelectItem value='refunded'>Refunded</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className='space-y-1'>
										<p className='text-[11px] font-medium text-slate-600'>Delivery Status</p>
										<Select value={newDeliveryStatus} onValueChange={setNewDeliveryStatus}>
											<SelectTrigger className='h-9 rounded-lg border-slate-200 bg-white text-xs font-medium'>
												<SelectValue placeholder='Delivery status' />
											</SelectTrigger>
											<SelectContent className='rounded-xl'>
												<SelectItem value='pending'>Pending</SelectItem>
												<SelectItem value='processing'>Processing</SelectItem>
												<SelectItem value='completed'>Completed</SelectItem>
												<SelectItem value='failed'>Failed</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className='flex justify-end pt-1'>
									<Button
										onClick={() => handleUpdateStatus(viewingOrder)}
										disabled={updateLoading || !newStatus}
										className='h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold'>
										{updateLoading ? (
											<Loader2 size={14} className='animate-spin mr-1.5' />
										) : null}
										Save Status Changes
									</Button>
								</div>
							</div>
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Quick Update Status Dialog */}
			<Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
				<DialogContent className='max-w-sm rounded-2xl p-6 border border-slate-200 bg-white'>
					<DialogHeader>
						<DialogTitle className='text-lg font-semibold text-slate-900'>
							Update Order Status
						</DialogTitle>
						{updatingOrder && (
							<p className='text-xs font-mono text-slate-500'>#{updatingOrder.orderId}</p>
						)}
					</DialogHeader>
					<div className='space-y-4 pt-2'>
						<div className='space-y-1.5'>
							<p className='text-xs font-medium text-slate-600'>Global Status</p>
							<Select value={newStatus} onValueChange={setNewStatus}>
								<SelectTrigger className='h-10 rounded-lg border-slate-200 bg-white text-xs font-medium'>
									<SelectValue placeholder='Select status' />
								</SelectTrigger>
								<SelectContent className='rounded-xl'>
									<SelectItem value='pending'>Pending</SelectItem>
									<SelectItem value='processing'>Processing</SelectItem>
									<SelectItem value='completed'>Completed</SelectItem>
									<SelectItem value='cancelled'>Cancelled</SelectItem>
									<SelectItem value='refunded'>Refunded</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className='space-y-1.5'>
							<p className='text-xs font-medium text-slate-600'>Payment Status</p>
							<Select value={newPaymentStatus} onValueChange={setNewPaymentStatus}>
								<SelectTrigger className='h-10 rounded-lg border-slate-200 bg-white text-xs font-medium'>
									<SelectValue placeholder='Select payment status' />
								</SelectTrigger>
								<SelectContent className='rounded-xl'>
									<SelectItem value='processing'>Processing</SelectItem>
									<SelectItem value='completed'>Completed</SelectItem>
									<SelectItem value='failed'>Failed</SelectItem>
									<SelectItem value='refunded'>Refunded</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className='space-y-1.5'>
							<p className='text-xs font-medium text-slate-600'>Delivery Status</p>
							<Select value={newDeliveryStatus} onValueChange={setNewDeliveryStatus}>
								<SelectTrigger className='h-10 rounded-lg border-slate-200 bg-white text-xs font-medium'>
									<SelectValue placeholder='Select delivery status' />
								</SelectTrigger>
								<SelectContent className='rounded-xl'>
									<SelectItem value='pending'>Pending</SelectItem>
									<SelectItem value='processing'>Processing</SelectItem>
									<SelectItem value='completed'>Completed</SelectItem>
									<SelectItem value='failed'>Failed</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className='flex gap-2 pt-2'>
							<Button
								variant='outline'
								onClick={() => setIsUpdateDialogOpen(false)}
								className='flex-1 h-10 rounded-lg border-slate-200 text-xs font-medium'>
								Cancel
							</Button>
							<Button
								onClick={() => handleUpdateStatus()}
								disabled={updateLoading || !newStatus}
								className='flex-1 h-10 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold'>
								{updateLoading ? <Loader2 size={14} className='animate-spin' /> : "Save Changes"}
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
				<DialogContent className='max-w-sm rounded-2xl p-6 border border-slate-200 bg-white'>
					<DialogHeader>
						<DialogTitle className='text-lg font-semibold text-slate-900'>
							Delete Order Record?
						</DialogTitle>
						<p className='text-xs text-slate-500 leading-relaxed pt-1'>
							This action will permanently delete order{" "}
							<span className='font-mono font-semibold text-slate-800'>
								#{deletingOrder?.orderId}
							</span>
							. This cannot be undone.
						</p>
					</DialogHeader>
					<div className='flex gap-3 pt-4'>
						<Button
							variant='outline'
							onClick={() => setIsDeleteDialogOpen(false)}
							className='flex-1 h-10 rounded-lg border-slate-200 text-xs font-medium'>
							Cancel
						</Button>
						<Button
							variant='destructive'
							onClick={handleDeleteOrder}
							disabled={deleteLoading}
							className='flex-1 h-10 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white'>
							{deleteLoading ? <Loader2 size={14} className='animate-spin' /> : "Delete Order"}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</DashboardShell>
	);
}
