"use client";

import { Fragment, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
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
	ShoppingBag,
	CheckCircle,
	Download,
	Package,
	ExternalLink,
	Shield,
	Search,
	Clock,
	DollarSign,
	Eye,
	Store,
	ChevronDown,
	Copy,
	Maximize2,
} from "lucide-react";
import { toast } from "sonner";
import { orderService } from "@/services/orderService";
import { getDownloadUrl } from "@/app/actions/productActions";
import InvoiceGenerator from "@/components/InvoiceGenerator";
import { userContext } from "@/context/userContext";
import { PHONE } from "@/lib/constant";

interface Order {
	_id: string;
	orderId: string;
	productSnapshot?: {
		title: string;
		price: number;
		thumbnail?: string;
		category?: string;
		currency: string;
	};
	items?: {
		productId?: string;
		product?: { _id: string };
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
	status: string;
	createdAt: string;
	paidAt?: string;
	transactionId?: string;
	paymentMethod?: string;
	paymentProofUrl?: string;
	network?: string;
	senderWallet?: string;
	orderType?: string;
	product?: string;
	user?:
		| {
				name: string;
				email: string;
				_id: string;
		  }
		| string;
}

const STATUS_TABS = [
	{ key: "all", label: "All" },
	{ key: "completed", label: "Completed" },
	{ key: "pending", label: "Pending" },
	{ key: "processing", label: "Processing" },
	{ key: "cancelled", label: "Cancelled" },
] as const;

export default function MyOrdersPage() {
	const { user } = userContext();
	const [orders, setOrders] = useState<Order[]>([]);
	const [loading, setLoading] = useState(true);
	const [selectedStatus, setSelectedStatus] = useState<string>("all");
	const [searchTerm, setSearchTerm] = useState<string>("");
	const [sortBy, setSortBy] = useState<string>("newest");
	const [expandedId, setExpandedId] = useState<string | null>(null);
	const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
	const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

	const fetchOrders = async () => {
		try {
			setLoading(true);
			if (!user) return;
			const allOrders = await orderService.getUserOrders(user._id);
			setOrders(allOrders || []);
		} catch (error) {
			toast.error("Failed to fetch orders");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchOrders();
	}, [user?._id]);

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	};

	const handleDownload = async (
		order: Order,
		productId: string,
		e?: React.MouseEvent,
	) => {
		try {
			if (e) e.stopPropagation();
			if (!user) {
				toast.error("Please login to download");
				return;
			}
			if (!productId) {
				toast.error("Product ID missing");
				return;
			}
			const result = await getDownloadUrl(productId, user._id);
			if (result.success) {
				window.open(result.downloadUrl, "_blank");
				toast.success("Download started!");
			} else {
				toast.error(result.message || "Download not available");
			}
		} catch (error: any) {
			toast.error("Download failed");
		}
	};

	const getItemProductId = (item: any): string => {
		if (item?.productId) return item.productId;
		if (item?.product?._id) return item.product._id;
		if (typeof item?.product === "string") return item.product;
		return "";
	};

	const getOrderItems = (order: Order) => {
		if (order.items && order.items.length > 0) {
			return order.items.map((item) => {
				const pid = getItemProductId(item);
				return {
					...item,
					productId: pid,
					product: { _id: pid },
				};
			});
		}
		if (order.productSnapshot && order.product)
			return [
				{
					snapshot: order.productSnapshot,
					quantity: 1,
					productId: order.product,
					product: { _id: order.product },
				},
			];
		return [];
	};

	const stats = useMemo(() => {
		const counts: Record<string, number> = {
			all: orders.length,
			completed: 0,
			pending: 0,
			processing: 0,
			cancelled: 0,
		};
		let totalSpent = 0;
		for (const o of orders) {
			const s = (o.status || "").toLowerCase();
			if (counts[s] !== undefined) counts[s] += 1;
			if (o.paymentStatus === "completed" || o.status === "completed") {
				totalSpent += o.finalAmount || 0;
			}
		}
		const primaryCurrency = orders[0]?.currency || "USD";
		return { counts, totalSpent, primaryCurrency };
	}, [orders]);

	const filteredOrders = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();
		const out = orders.filter((order) => {
			if (selectedStatus !== "all" && order.status !== selectedStatus) {
				return false;
			}
			if (!q) return true;
			const items = getOrderItems(order);
			const titles = items
				.map((i) => i.snapshot?.title?.toLowerCase() || "")
				.join(" ");
			return (
				(order.orderId?.toLowerCase() || "").includes(q) ||
				titles.includes(q) ||
				(order.transactionId?.toLowerCase() || "").includes(q)
			);
		});

		const cmp: Record<string, (a: Order, b: Order) => number> = {
			newest: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
			oldest: (a, b) => +new Date(a.createdAt) - +new Date(b.createdAt),
			"amount-high": (a, b) => (b.finalAmount || 0) - (a.finalAmount || 0),
			"amount-low": (a, b) => (a.finalAmount || 0) - (b.finalAmount || 0),
		};
		return out.sort(cmp[sortBy] || cmp.newest);
	}, [orders, selectedStatus, searchTerm, sortBy]);

	return (
		<DashboardShell
			role='user'
			title='My Orders'
			breadcrumb={["Dashboard", "My Orders"]}
			description='Track purchases, download digital assets, and export order invoices.'
			actions={
				<Link href='/shop'>
					<Button className='bg-orange-600 hover:bg-orange-700 text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm'>
						<Store size={16} className='mr-1.5' />
						Explore Shop
					</Button>
				</Link>
			}>
			{/* Stat Cards */}
			<div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
				<StatCard
					label='Total Orders'
					value={loading ? "—" : stats.counts.all}
					icon={ShoppingBag}
					hint='All recorded transactions'
				/>
				<StatCard
					label='Total Spent'
					value={
						loading
							? "—"
							: `${stats.primaryCurrency} ${stats.totalSpent.toLocaleString()}`
					}
					icon={DollarSign}
					tone='emerald'
					hint='Completed payments'
				/>
				<StatCard
					label='Completed'
					value={loading ? "—" : stats.counts.completed}
					icon={CheckCircle}
					tone='sky'
					hint='Ready to download'
				/>
				<StatCard
					label='Pending'
					value={loading ? "—" : stats.counts.pending}
					icon={Clock}
					tone='amber'
					hint='Awaiting confirmation'
				/>
			</div>

			{/* Search & Status Tabs */}
			<div className='rounded-xl border border-slate-200 bg-white p-4 shadow-sm mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
				<div className='flex flex-wrap items-center gap-1.5'>
					{STATUS_TABS.map((tab) => {
						const active = selectedStatus === tab.key;
						return (
							<button
								key={tab.key}
								type='button'
								onClick={() => setSelectedStatus(tab.key)}
								className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
									active
										? "bg-orange-600 text-white shadow-sm"
										: "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
								}`}>
								<span>{tab.label}</span>
								<span
									className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
										active
											? "bg-white/20 text-white"
											: "bg-white text-slate-500"
									}`}>
									{stats.counts[tab.key] ?? 0}
								</span>
							</button>
						);
					})}
				</div>

				<div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto'>
					<div className='relative w-full sm:w-64'>
						<Search
							className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
							size={16}
						/>
						<input
							type='text'
							placeholder='Search order ID, product...'
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className='h-9 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition'
						/>
					</div>
					<select
						value={sortBy}
						onChange={(e) => setSortBy(e.target.value)}
						className='h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-400'>
						<option value='newest'>Newest first</option>
						<option value='oldest'>Oldest first</option>
						<option value='amount-high'>Amount: high to low</option>
						<option value='amount-low'>Amount: low to high</option>
					</select>
				</div>
			</div>

			{/* Orders Table */}
			<TableCard>
				{loading ? (
					<div className='divide-y divide-slate-100'>
						{[...Array(5)].map((_, index) => (
							<div
								key={index}
								className='flex items-center gap-4 px-4 py-3.5 animate-pulse'>
								<div className='h-4 w-20 bg-slate-200 rounded' />
								<div className='w-10 h-10 bg-slate-200 rounded-lg shrink-0' />
								<div className='flex-1 space-y-2'>
									<div className='h-4 w-48 bg-slate-200 rounded' />
									<div className='h-3 w-28 bg-slate-100 rounded' />
								</div>
								<div className='h-4 w-20 bg-slate-200 rounded' />
								<div className='h-6 w-20 bg-slate-200 rounded-full' />
								<div className='h-6 w-20 bg-slate-200 rounded-full' />
								<div className='h-8 w-24 bg-slate-200 rounded-lg' />
							</div>
						))}
					</div>
				) : filteredOrders.length === 0 ? (
					<div className='px-4 pb-10'>
						<EmptyState
							icon={ShoppingBag}
							title='No orders found'
							text={
								searchTerm || selectedStatus !== "all"
									? "Try adjusting your search query or status filter."
									: "Your purchase history is empty."
							}
						/>
						{!searchTerm && selectedStatus === "all" && (
							<div className='flex justify-center -mt-4'>
								<Link href='/shop'>
									<Button className='bg-orange-600 hover:bg-orange-700 text-white rounded-lg px-4 py-2 text-sm font-medium'>
										Explore Shop
									</Button>
								</Link>
							</div>
						)}
					</div>
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full min-w-[880px] border-collapse'>
							<thead className='border-b border-slate-200'>
								<tr>
									<th className={thCls}>Order ID</th>
									<th className={thCls}>Product / Item</th>
									<th className={thCls}>Amount</th>
									<th className={thCls}>Payment</th>
									<th className={thCls}>Order Status</th>
									<th className={thCls}>Date</th>
									<th className={`${thCls} text-right`}>
										Actions
									</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{filteredOrders.map((order) => {
									const items = getOrderItems(order);
									const primaryItem = items[0];
									const isOpen = expandedId === order._id;
									const isDownloadable =
										order.paymentStatus === "completed" &&
										order.status === "completed";
									return (
										<Fragment key={order._id}>
											<tr
												onClick={() => {
													setViewingOrder(order);
													setIsViewDialogOpen(true);
												}}
												className='hover:bg-orange-50/20 transition-colors cursor-pointer'>
												{/* Order ID + Method */}
												<td
													className={`${tdCls} whitespace-nowrap`}
													onClick={(e) => e.stopPropagation()}>
													<div className='flex items-center gap-2'>
														<button
															type='button'
															onClick={() =>
																setExpandedId(isOpen ? null : order._id)
															}
															className='text-slate-400 hover:text-orange-600 cursor-pointer'
															aria-label='Toggle order details'>
															<ChevronDown
																size={15}
																className={`transition ${
																	isOpen ? "rotate-180" : "-rotate-90"
																}`}
															/>
														</button>
														<div>
															<div className='flex items-center gap-1'>
																<span className='font-mono text-xs font-semibold text-slate-900'>
																	#{order.orderId}
																</span>
																<button
																	type='button'
																	title='Copy Order ID'
																	onClick={() => {
																		navigator.clipboard.writeText(
																			order.orderId
																		);
																		toast.success("Order ID copied");
																	}}
																	className='text-slate-400 hover:text-orange-600 cursor-pointer'>
																	<Copy size={11} />
																</button>
															</div>
															<p className='text-[11px] uppercase text-slate-400 mt-0.5'>
																{order.paymentMethod || "SECURE"}
															</p>
														</div>
													</div>
												</td>

												{/* Product / Item */}
												<td className={tdCls}>
													<div className='flex items-center gap-3 min-w-0'>
														<div className='relative w-10 h-10 shrink-0 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center'>
															{primaryItem?.snapshot?.thumbnail ? (
																<Image
																	src={primaryItem.snapshot.thumbnail}
																	alt={
																		primaryItem.snapshot.title ||
																		"Order item"
																	}
																	fill
																	className='object-cover'
																/>
															) : (
																<Package size={16} className='text-slate-400' />
															)}
															{items.length > 1 && (
																<div className='absolute inset-0 bg-slate-900/60 flex items-center justify-center text-[10px] font-bold text-white'>
																	+{items.length - 1}
																</div>
															)}
														</div>
														<div className='min-w-0'>
															<p className='font-medium text-slate-900 truncate max-w-[230px]'>
																{items.length > 1
																	? `${primaryItem?.snapshot?.title} & ${items.length - 1} more`
																	: primaryItem?.snapshot?.title ||
																	  "Digital Asset"}
															</p>
															<p className='text-xs text-slate-500 capitalize'>
																{primaryItem?.snapshot?.category ||
																	"Digital Asset"}
															</p>
														</div>
													</div>
												</td>

												{/* Amount */}
												<td className={`${tdCls} whitespace-nowrap`}>
													<p className='font-semibold text-slate-900'>
														{order.currency} {order.finalAmount.toLocaleString()}
													</p>
													{order.discountApplied && order.discountApplied > 0 ? (
														<p className='text-[11px] text-emerald-600 font-medium'>
															Saved {order.currency}{" "}
															{order.discountApplied.toLocaleString()}
														</p>
													) : null}
												</td>

												{/* Payment Status */}
												<td className={tdCls}>
													<StatusBadge status={order.paymentStatus} />
												</td>

												{/* Order Status */}
												<td className={tdCls}>
													<StatusBadge status={order.status} />
												</td>

												{/* Date */}
												<td className={`${tdCls} text-xs text-slate-500 whitespace-nowrap`}>
													<p>{formatDate(order.createdAt)}</p>
													{order.paidAt && (
														<p className='text-[11px] text-slate-400 mt-0.5'>
															Paid {formatDate(order.paidAt)}
														</p>
													)}
												</td>

												{/* Actions */}
												<td
													className={`${tdCls} text-right whitespace-nowrap`}
													onClick={(e) => e.stopPropagation()}>
													<div className='inline-flex items-center justify-end gap-1'>
														<button
															type='button'
															title='View full order details'
															onClick={() => {
																setViewingOrder(order);
																setIsViewDialogOpen(true);
															}}
															className='rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-orange-600 transition cursor-pointer'>
															<Maximize2 size={15} />
														</button>
														{isDownloadable &&
															items.length === 1 &&
															primaryItem?.product?._id && (
																<button
																	type='button'
																	title='Download asset'
																	onClick={(e) =>
																		handleDownload(
																			order,
																			primaryItem.product._id,
																			e
																		)
																	}
																	className='rounded-lg p-1.5 text-orange-600 hover:bg-orange-50 transition cursor-pointer'>
																	<Download size={15} />
																</button>
															)}
														<InvoiceGenerator order={order as any} variant='icon' />
													</div>
												</td>
											</tr>

											{/* Expandable Order Breakdown */}
											{isOpen && (
												<tr className='bg-[#fdf8f1]/70'>
													<td colSpan={7} className='px-5 py-4'>
														<div className='grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3'>
															<div className='rounded-lg border border-slate-200 bg-white p-3'>
																<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
																	Subtotal
																</p>
																<p className='text-sm font-semibold text-slate-900 mt-0.5'>
																	{order.currency}{" "}
																	{(order.amount || order.finalAmount).toLocaleString()}
																</p>
															</div>
															<div className='rounded-lg border border-slate-200 bg-white p-3'>
																<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
																	Discount
																</p>
																<p className='text-sm font-semibold text-emerald-700 mt-0.5'>
																	{order.discountApplied
																		? `-${order.currency} ${order.discountApplied.toLocaleString()}`
																		: "None"}
																</p>
															</div>
															<div className='rounded-lg border border-slate-200 bg-white p-3'>
																<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
																	Payment Method
																</p>
																<p className='text-sm font-semibold text-slate-900 uppercase mt-0.5'>
																	{order.paymentMethod || "SECURE"}
																</p>
															</div>
															<div className='rounded-lg border border-slate-200 bg-white p-3'>
																<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
																	Transaction ID
																</p>
																<p className='text-xs font-mono font-medium text-slate-700 truncate mt-1'>
																	{order.transactionId || "INTERNAL_LEDGER"}
																</p>
															</div>
														</div>

														{items.length > 0 && (
															<div className='space-y-2'>
																{items.map((item, idx) => (
																	<div
																		key={idx}
																		className='flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5'>
																		<div className='min-w-0'>
																			<p className='text-sm font-medium text-slate-900 truncate'>
																				{item.snapshot.title}
																			</p>
																			<p className='text-xs text-slate-500'>
																				Qty: {item.quantity} ·{" "}
																				{item.snapshot.currency || order.currency}{" "}
																				{item.snapshot.price?.toLocaleString()}
																			</p>
																		</div>
																		{isDownloadable && item.product?._id ? (
																			<Button
																				size='sm'
																				onClick={(e) =>
																					handleDownload(
																						order,
																						item.product._id,
																						e
																					)
																				}
																				className='h-8 px-3 bg-orange-600 hover:bg-orange-700 text-white text-xs gap-1.5 cursor-pointer shrink-0'>
																				<Download size={12} />
																				Download
																			</Button>
																		) : (
																			<span className='text-[11px] font-medium text-slate-400 shrink-0'>
																				{isDownloadable
																					? "No file"
																					: "Locked until completed"}
																			</span>
																		)}
																	</div>
																))}
															</div>
														)}
													</td>
												</tr>
											)}
										</Fragment>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</TableCard>

			{/* Order Detail Modal */}
			<Dialog
				open={isViewDialogOpen}
				onOpenChange={setIsViewDialogOpen}>
				<DialogContent className='w-[calc(100vw-1.5rem)] sm:max-w-2xl rounded-2xl p-0 border border-slate-200 shadow-2xl overflow-hidden bg-white'>
					{viewingOrder && (
						<div className='flex flex-col max-h-[88vh] w-full min-w-0'>
							{/* Dark Navy Modal Header */}
							<div className='px-4 sm:px-6 py-4 bg-[#0b1220] text-white flex items-center justify-between gap-3 shrink-0'>
								<div className='flex items-center gap-3 min-w-0'>
									<div className='w-9 h-9 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0'>
										<ShoppingBag size={18} />
									</div>
									<div className='min-w-0'>
										<div className='flex items-center gap-2'>
											<DialogTitle className='text-sm sm:text-base font-semibold text-white truncate'>
												Order #{viewingOrder.orderId}
											</DialogTitle>
											<button
												type='button'
												title='Copy Order ID'
												onClick={() => {
													navigator.clipboard.writeText(viewingOrder.orderId);
													toast.success("Order ID copied");
												}}
												className='text-slate-400 hover:text-white cursor-pointer shrink-0'>
												<Copy size={12} />
											</button>
										</div>
										<p className='text-[11px] sm:text-xs text-slate-400 truncate'>
											Receipt, payment status &amp; digital downloads
										</p>
									</div>
								</div>
								<div className='flex items-center gap-2 pr-7 shrink-0'>
									<InvoiceGenerator
										order={viewingOrder as any}
										variant='icon'
									/>
								</div>
							</div>

							{/* Scrollable Content */}
							<div className='p-4 sm:p-6 space-y-5 overflow-y-auto overflow-x-hidden min-w-0'>
								{/* Info Strip */}
								<div className='grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 p-3.5 sm:p-4 bg-[#fdf8f1] rounded-xl border border-slate-200'>
									<div className='min-w-0'>
										<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
											Order Date
										</p>
										<p className='text-xs font-medium text-slate-800 mt-0.5'>
											{formatDate(viewingOrder.createdAt)}
										</p>
									</div>
									<div className='min-w-0'>
										<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
											Paid Date
										</p>
										<p className='text-xs font-medium text-slate-800 mt-0.5'>
											{viewingOrder.paidAt ? formatDate(viewingOrder.paidAt) : "—"}
										</p>
									</div>
									<div className='min-w-0'>
										<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
											Payment Method
										</p>
										<p className='text-xs font-medium text-slate-800 uppercase mt-0.5'>
											{viewingOrder.paymentMethod || "SECURE"}
										</p>
									</div>
									<div className='min-w-0'>
										<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
											Payment Status
										</p>
										<div className='mt-1'>
											<StatusBadge status={viewingOrder.paymentStatus} />
										</div>
									</div>
									<div className='min-w-0'>
										<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
											Order Status
										</p>
										<div className='mt-1'>
											<StatusBadge status={viewingOrder.status} />
										</div>
									</div>
									<div className='min-w-0 col-span-2 sm:col-span-1'>
										<p className='text-[10px] font-semibold uppercase tracking-wider text-slate-400'>
											Transaction ID
										</p>
										<div className='flex items-center gap-1.5 mt-0.5'>
											<p className='font-mono text-xs text-slate-700 truncate'>
												{viewingOrder.transactionId || "INTERNAL_LEDGER"}
											</p>
											{viewingOrder.transactionId && (
												<button
													type='button'
													title='Copy Transaction ID'
													onClick={() => {
														navigator.clipboard.writeText(
															viewingOrder.transactionId || ""
														);
														toast.success("Transaction ID copied");
													}}
													className='text-slate-400 hover:text-orange-600 shrink-0 cursor-pointer'>
													<Copy size={11} />
												</button>
											)}
										</div>
									</div>
								</div>

								{/* USDT Payment Proof & Verification Status */}
								{(viewingOrder.paymentMethod === "usdt" ||
									viewingOrder.paymentMethod === "binance" ||
									viewingOrder.paymentProofUrl) && (
									<div className='rounded-xl border border-orange-200/70 bg-orange-50/40 p-3.5 sm:p-4 space-y-2.5'>
										<div className='flex flex-wrap items-center justify-between gap-2'>
											<p className='text-xs font-semibold text-slate-900 flex items-center gap-1.5'>
												<Shield size={14} className='text-orange-600' />
												USDT Payment Verification
												{viewingOrder.network ? ` (${viewingOrder.network})` : ""}
											</p>
											{viewingOrder.paymentStatus === "completed" ? (
												<span className='rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700'>
													Approved by Admin
												</span>
											) : viewingOrder.paymentStatus === "failed" ? (
												<span className='rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700'>
													Rejected
												</span>
											) : (
												<span className='rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700'>
													Awaiting Admin Approval
												</span>
											)}
										</div>
										{viewingOrder.paymentProofUrl && (
											<a
												href={viewingOrder.paymentProofUrl}
												target='_blank'
												rel='noopener noreferrer'
												className='flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5 hover:border-orange-300 transition'>
												<img
													src={viewingOrder.paymentProofUrl}
													alt='Submitted Payment Proof'
													className='w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0'
												/>
												<div className='min-w-0 flex-1'>
													<p className='text-xs font-semibold text-slate-900'>
														Submitted Payment Screenshot
													</p>
													<p className='text-[11px] text-slate-500'>
														Tap to view full receipt
													</p>
												</div>
												<ExternalLink size={14} className='text-orange-600 shrink-0' />
											</a>
										)}
									</div>
								)}

								{/* Item Breakdown */}
								<div className='space-y-2.5 min-w-0'>
									<div className='flex items-center justify-between'>
										<p className='text-xs font-semibold uppercase tracking-wider text-slate-500'>
											Purchased Items
										</p>
										<p className='text-xs text-slate-400'>
											{getOrderItems(viewingOrder).length}{" "}
											{getOrderItems(viewingOrder).length === 1 ? "item" : "items"}
										</p>
									</div>
									<div className='space-y-2.5'>
										{getOrderItems(viewingOrder).map((item, idx) => (
											<div
												key={idx}
												className='bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3 min-w-0'>
												<div className='flex items-center gap-3 flex-1 min-w-0'>
													<div className='w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 shrink-0 relative overflow-hidden flex items-center justify-center'>
														{item.snapshot.thumbnail ? (
															<Image
																fill
																src={item.snapshot.thumbnail}
																alt={item.snapshot.title || ""}
																className='object-cover'
															/>
														) : (
															<Package size={18} className='text-slate-400' />
														)}
													</div>
													<div className='flex-1 min-w-0'>
														<p className='text-[10px] font-semibold text-orange-600 uppercase tracking-wider'>
															{item.snapshot.category || "Asset"}
														</p>
														<h4 className='text-sm font-semibold text-slate-900 break-words leading-snug'>
															{item.snapshot.title}
														</h4>
														<p className='text-xs text-slate-500 mt-0.5'>
															Qty: {item.quantity} &middot;{" "}
															{item.snapshot.currency || viewingOrder.currency}{" "}
															{item.snapshot.price?.toLocaleString()}
														</p>
													</div>
												</div>

												{viewingOrder.paymentStatus === "completed" &&
												viewingOrder.status === "completed" ? (
													<Button
														size='sm'
														className='w-full sm:w-auto h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium text-xs gap-1.5 shrink-0 cursor-pointer'
														onClick={() =>
															handleDownload(viewingOrder, item.product._id)
														}>
														<Download size={13} />
														Download
													</Button>
												) : (
													<div className='w-full sm:w-auto text-center px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-medium text-slate-500 shrink-0'>
														Locked until verified
													</div>
												)}
											</div>
										))}
									</div>
								</div>

								{/* Financial Summary Block */}
								<div className='bg-[#0b1220] rounded-xl p-4 sm:p-5 text-white relative overflow-hidden'>
									<div className='pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-orange-500/20 blur-2xl' />
									<div className='relative z-10 space-y-3'>
										<div className='space-y-1.5 text-xs border-b border-white/10 pb-3'>
											<div className='flex items-center justify-between text-slate-300'>
												<span>Subtotal</span>
												<span className='font-medium text-white'>
													{viewingOrder.currency}{" "}
													{(
														viewingOrder.amount ?? viewingOrder.finalAmount
													).toLocaleString()}
												</span>
											</div>
											{viewingOrder.discountApplied &&
											viewingOrder.discountApplied > 0 ? (
												<div className='flex items-center justify-between text-emerald-400'>
													<span>Discount Applied</span>
													<span className='font-medium'>
														-{viewingOrder.currency}{" "}
														{viewingOrder.discountApplied.toLocaleString()}
													</span>
												</div>
											) : null}
										</div>

										<div className='flex flex-col sm:flex-row sm:items-end justify-between gap-2'>
											<div>
												<p className='text-[11px] font-medium text-slate-400'>
													Total Paid
												</p>
												<p className='text-2xl sm:text-3xl font-semibold tracking-tight'>
													<span className='text-xs sm:text-sm font-normal text-slate-400 mr-1.5'>
														{viewingOrder.currency}
													</span>
													{viewingOrder.finalAmount.toLocaleString()}
												</p>
											</div>
											<div className='flex flex-wrap sm:flex-col sm:items-end gap-1.5'>
												<StatusBadge status={viewingOrder.paymentStatus} />
												<p className='text-[11px] font-mono text-slate-400 break-all'>
													TXID:{" "}
													{viewingOrder.transactionId || "INTERNAL_LEDGER"}
												</p>
											</div>
										</div>
									</div>
								</div>

								{/* Support Link */}
								<div className='text-center pt-1'>
									<Link
										href={`https://wa.me/${PHONE}`}
										target='_blank'
										className='inline-flex items-center gap-1.5 text-slate-500 hover:text-orange-600 transition-colors font-medium text-xs'>
										Dispute or Support Issue?
										<ExternalLink size={12} />
									</Link>
								</div>
							</div>
						</div>
					)}
				</DialogContent>
			</Dialog>
		</DashboardShell>
	);
}
