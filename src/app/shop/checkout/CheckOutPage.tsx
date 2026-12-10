"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	ShoppingCart,
	ArrowLeft,
	Tag,
	CreditCard,
	CheckCircle,
	Loader2,
	Shield,
	Zap,
	Lock,
	ChevronRight,
	ChevronDown,
	ExternalLink,
	Copy,
	Wallet,
	DollarSign,
	User,
	Mail,
	Phone as PhoneIcon,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { userContext } from "@/context/userContext";
import { useCart } from "@/context/CartContext";
import Image from "next/image";
import { PHONE } from "@/lib/constant";
import { productService } from "@/services/productService";
import { couponService } from "@/services/couponService";
import { orderService } from "@/services/orderService";
import { sendOrderEmails } from "@/app/actions/emailActions";

interface Product {
	_id: string;
	title: string;
	price: number;
	comparePrice?: number;
	currency: string;
	thumbnail?: string;
	category: string;
}

interface CouponData {
	code: string;
	discountType: string;
	discountValue: number;
	discountAmount: number;
	finalAmount: number;
	minimumAmount: number;
	maximumDiscount: number | null;
}

const INR_CONVERSION_RATE = 95;

export default function CheckoutComponent() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const { user } = userContext();
	const { cart, clearCart } = useCart();

	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [isProcessing, setIsProcessing] = useState(false);
	const [couponCode, setCouponCode] = useState("");
	const [couponData, setCouponData] = useState<CouponData | null>(null);
	const [isVerifyingCoupon, setIsVerifyingCoupon] = useState(false);
	const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
		"payu" | "binance" | ""
	>("");
	const [transactionId, setTransactionId] = useState("");
	const [isVerifying, setIsVerifying] = useState(false);
	const [showTransactionDialog, setShowTransactionDialog] = useState(false);
	const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

	const paymentDetails = {
		binanceWallet: "TD7dqFdghtBJfoqDxUN1KHF8bNKJzNnrLf",
		binanceQrUrl: "/usdtscanner.jpeg",
		binanceId: "529927770",
	};

	const singleProductId = searchParams.get("product");

	useEffect(() => {
		if (singleProductId) {
			fetchSingleProduct(singleProductId);
		} else if (cart.length > 0) {
			setProducts(cart);
			setLoading(false);
		} else {
			toast.error("No items in cart");
			router.push("/shop");
		}
	}, [singleProductId, cart, router]);

	const fetchSingleProduct = async (id: string) => {
		try {
			setLoading(true);
			const product = await productService.getProduct(id);
			if (product) {
				setProducts([product as unknown as Product]);
			} else {
				router.push("/shop");
			}
		} catch (error) {
			router.push("/shop");
		} finally {
			setLoading(false);
		}
	};

	const cartTotal = useMemo(
		() => products.reduce((acc, p) => acc + p.price, 0),
		[products],
	);
	const currency = products[0]?.currency || "USD";
	const finalTotal = couponData ? couponData.finalAmount : cartTotal;

	const totalWithFee = finalTotal;

	const convertedInr = useMemo(() => {
		return (finalTotal * INR_CONVERSION_RATE).toLocaleString("en-IN", {
			style: "currency",
			currency: "INR",
			maximumFractionDigits: 0,
		});
	}, [finalTotal]);

	const verifyCoupon = async () => {
		if (!couponCode.trim()) return;
		try {
			setIsVerifyingCoupon(true);
			const coupon = await couponService.getCouponByCode(couponCode);

			if (coupon) {
				// Manually calculate coupon discount (Clean & Simple)
				let discountAmount = 0;
				if (coupon.discountType === "percentage") {
					discountAmount = (cartTotal * coupon.discountValue) / 100;
				} else {
					discountAmount = coupon.discountValue;
				}

				if (
					coupon.maximumDiscount &&
					discountAmount > coupon.maximumDiscount
				) {
					discountAmount = coupon.maximumDiscount;
				}

				if (cartTotal < coupon.minimumAmount) {
					toast.error(
						`Minimum amount for this coupon is ${coupon.minimumAmount}`,
					);
					return;
				}

				setCouponData({
					...coupon,
					discountAmount,
					finalAmount: cartTotal - discountAmount,
				});
				toast.success("Coupon applied!");
			} else {
				toast.error("Invalid or expired coupon");
				setCouponData(null);
			}
		} catch (error: any) {
			toast.error("Invalid coupon code");
			setCouponData(null);
		} finally {
			setIsVerifyingCoupon(false);
		}
	};

	const removeCoupon = () => {
		setCouponCode("");
		setCouponData(null);
	};

	const handleBuy = async () => {
		if (!user) {
			toast.error("Login to continue");
			router.push("/login?redirect=/shop/checkout");
			return;
		}
		if (!selectedPaymentMethod) {
			toast.info("Please select a payment method");
			return;
		}
		if (selectedPaymentMethod === "binance") setShowTransactionDialog(true);
		else if (selectedPaymentMethod === "payu") initiatePayU();
	};

	const initiatePayU = async () => {
		try {
			setIsProcessing(true);
			const payload = {
				amount: (finalTotal * INR_CONVERSION_RATE).toFixed(2),
				productinfo: products
					.map((p) => p.title)
					.join(", ")
					.substring(0, 100),
				firstname: user?.name || "Customer",
				email: user?.email || "",
				phone: user?.phone || "9999999999",
				userId: user?._id,
				items: products.map((p) => ({ productId: p._id, quantity: 1 })),
				couponCode: couponData?.code || null,
				finalAmount: finalTotal,
				discountApplied: couponData?.discountAmount || 0,
			};

			const response = await axios.post("/api/payu/initiate", payload);
			if (response.data.success) {
				const {
					hash,
					txnid,
					key,
					amount,
					productinfo,
					firstname,
					email,
					phone,
					udf1,
					udf2,
					udf3,
					udf4,
					udf5,
					udf6,
					udf7,
					udf8,
					udf9,
					udf10,
				} = response.data;

				const form = document.createElement("form");
				form.action = "https://secure.payu.in/_payment";
				form.method = "POST";

				const addInput = (name: string, val: string) => {
					const input = document.createElement("input");
					input.type = "hidden";
					input.name = name;
					input.value = val;
					form.appendChild(input);
				};

				addInput("key", key);
				addInput("txnid", txnid);
				addInput("amount", amount);
				addInput("productinfo", productinfo);
				addInput("firstname", firstname);
				addInput("email", email);
				addInput("phone", phone);
				addInput("surl", `${window.location.origin}/api/payu/callback`);
				addInput("furl", `${window.location.origin}/api/payu/callback`);
				addInput("hash", hash);

				// Standard UDF slotting
				addInput("udf1", udf1);
				addInput("udf2", udf2);
				addInput("udf3", udf3);
				addInput("udf4", udf4);
				addInput("udf5", udf5);
				addInput("udf6", udf6);
				addInput("udf7", udf7);
				addInput("udf8", udf8);
				addInput("udf9", udf9);
				addInput("udf10", udf10);

				document.body.appendChild(form);
				form.submit();
			}
		} catch (error) {
			toast.error("Gateway connection failed");
			setIsProcessing(false);
		}
	};

	const submitTransactionId = async () => {
		if (!transactionId.trim()) return;
		try {
			setIsVerifying(true);
			const orderData = {
				user: user?._id,
				items: products.map((p) => ({
					productId: p._id,
					quantity: 1,
					snapshot: p,
				})),
				amount: cartTotal,
				finalAmount: finalTotal,
				currency,
				paymentMethod: "binance",
				transactionId,
				couponCode: couponData?.code || null,
				discountApplied: couponData?.discountAmount || 0,
				status: "pending",
				paymentStatus: "processing",
			};

			const order = await orderService.createOrder(orderData);

			if (order) {
				toast.success("Order Placed Successfully!");

				// Send emails
				await sendOrderEmails({
					...order,
					userName: user?.name,
					userEmail: user?.email,
					items: products.map((p) => ({
						title: p.title,
						price: p.price,
						quantity: 1,
					})),
				});

				setTimeout(() => {
					clearCart();
				}, 1000);
				router.push("/dashboard/orders");
			}
		} catch (error) {
			toast.error("Submission failed. Please check TxID.");
		} finally {
			setIsVerifying(false);
		}
	};

	if (loading)
		return (
			<div className='min-h-screen bg-[#fdf8f1] flex flex-col items-center justify-center gap-5'>
				<div className='relative w-16 h-16 flex items-center justify-center'>
					<div className='w-16 h-16 rounded-full border-4 border-orange-200' />
					<Loader2
						className='animate-spin text-orange-500 absolute'
						size={36}
					/>
				</div>
				<div className='text-center'>
					<p className='text-lg font-bold text-[#0b1220] tracking-tight'>
						Secure Checkout
					</p>
					<p className='text-slate-500 text-xs sm:text-sm font-medium animate-pulse mt-1'>
						Authenticating your session...
					</p>
				</div>
			</div>
		);

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-24 lg:pb-20 overflow-x-hidden'>
			{/* Dark Navy Header Strip */}
			<section className='bg-[#0b1220] text-white border-b border-white/10'>
				<div className='max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-6'>
					<div className='flex items-center justify-between gap-2'>
						<div className='flex items-center gap-2.5 sm:gap-4 min-w-0'>
							<Link
								href='/shop/cart'
								className='inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg sm:rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 transition-colors shrink-0'>
								<ArrowLeft size={13} />
								<span className='hidden sm:inline'>Back to Cart</span>
								<span className='sm:hidden'>Cart</span>
							</Link>
							<h1 className='text-lg sm:text-2xl md:text-3xl font-bold tracking-tight truncate'>
								Checkout
							</h1>
						</div>

						<div className='inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-lg text-[10px] sm:text-[11px] font-semibold tracking-wider text-emerald-300 uppercase shrink-0'>
							<Lock size={11} className='text-emerald-400' />
							<span>Secure</span>
							<span className='hidden sm:inline'>Checkout</span>
						</div>
					</div>
				</div>
			</section>

			<div className='max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8'>
				{/* Mobile Compact Order Summary Toggle */}
				<div className='lg:hidden mb-3.5'>
					<div className='bg-[#0b1220] text-white rounded-xl border border-white/10 overflow-hidden shadow-sm'>
						<button
							type='button'
							onClick={() => setMobileSummaryOpen((prev) => !prev)}
							className='w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left'>
							<div className='flex items-center gap-2 min-w-0'>
								<div className='w-7 h-7 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0'>
									<ShoppingCart size={14} />
								</div>
								<div className='min-w-0'>
									<p className='text-xs font-semibold text-slate-200 flex items-center gap-1'>
										<span>{mobileSummaryOpen ? "Hide" : "Show"} Summary</span>
										<ChevronDown
											size={13}
											className={`transition-transform ${mobileSummaryOpen ? "rotate-180" : ""}`}
										/>
									</p>
									<p className='text-[11px] text-slate-400 truncate'>
										{products.length} {products.length === 1 ? "item" : "items"}
										{couponData ? ` • ${couponData.code}` : ""}
									</p>
								</div>
							</div>
							<div className='text-right shrink-0'>
								<p className='text-sm font-bold text-white'>
									{currency}{" "}
									{totalWithFee.toLocaleString(undefined, {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})}
								</p>
							</div>
						</button>

						{mobileSummaryOpen && (
							<div className='px-4 pb-4 pt-2 border-t border-white/10 space-y-3'>
								<div className='space-y-2.5 max-h-56 overflow-y-auto'>
									{products.map((p) => (
										<div
											key={p._id}
											className='flex items-center gap-3 bg-white/5 rounded-xl p-2.5'>
											<div className='relative w-11 h-11 rounded-lg bg-slate-800 overflow-hidden shrink-0'>
												{p.thumbnail ? (
													<Image
														fill
														src={p.thumbnail}
														alt={p.title}
														className='object-cover'
													/>
												) : (
													<div className='w-full h-full flex items-center justify-center text-slate-500'>
														<ShoppingCart size={16} />
													</div>
												)}
											</div>
											<div className='flex-1 min-w-0'>
												<p className='text-[10px] font-semibold text-orange-300 uppercase'>
													{p.category}
												</p>
												<p className='text-xs font-semibold text-white truncate'>
													{p.title}
												</p>
											</div>
											<p className='text-xs font-bold text-white shrink-0'>
												{p.currency} {p.price.toLocaleString()}
											</p>
										</div>
									))}
								</div>
								<div className='pt-2 border-t border-white/10 space-y-1.5 text-xs'>
									<div className='flex justify-between text-slate-300'>
										<span>Subtotal</span>
										<span>
											{currency} {cartTotal.toLocaleString()}
										</span>
									</div>
									{couponData && (
										<div className='flex justify-between text-emerald-400 font-semibold'>
											<span>Discount ({couponData.code})</span>
											<span>
												-{currency} {couponData.discountAmount.toLocaleString()}
											</span>
										</div>
									)}
									<div className='flex justify-between text-slate-300'>
										<span>Platform Fee</span>
										<span className='text-emerald-400 font-semibold'>Waived</span>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>

				{/* 2-Column Layout */}
				<div className='grid lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-8 items-start'>
					{/* Left Column: Numbered Steps */}
					<div className='lg:col-span-7 space-y-3.5 sm:space-y-5 min-w-0'>
						{/* Step 1: Account / Billing Details */}
						<section className='bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-6 shadow-xs'>
							<div className='flex items-center justify-between gap-2 mb-3 sm:mb-4'>
								<div className='flex items-center gap-2.5 min-w-0'>
									<div className='w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#0b1220] text-white flex items-center justify-center text-xs sm:text-sm font-bold shrink-0'>
										1
									</div>
									<div className='min-w-0'>
										<h2 className='text-sm sm:text-lg font-bold text-[#0b1220] truncate'>
											Account &amp; Billing
										</h2>
										<p className='text-[11px] sm:text-xs text-slate-500 truncate'>
											Delivery &amp; invoice recipient
										</p>
									</div>
								</div>
								{user && (
									<span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-700 shrink-0'>
										<CheckCircle size={11} />
										Verified
									</span>
								)}
							</div>

							{user ? (
								<div className='grid sm:grid-cols-2 gap-2.5 sm:gap-3 bg-[#fdf8f1] rounded-xl border border-slate-200/70 p-3 sm:p-4'>
									<div className='flex items-center gap-2.5 min-w-0'>
										<div className='w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shrink-0'>
											<User size={14} />
										</div>
										<div className='min-w-0'>
											<p className='text-[9px] sm:text-[10px] font-semibold text-slate-500 uppercase tracking-wider'>
												Full Name
											</p>
											<p className='text-xs sm:text-sm font-semibold text-[#0b1220] truncate'>
												{user.name || "Customer"}
											</p>
										</div>
									</div>

									<div className='flex items-center gap-2.5 min-w-0'>
										<div className='w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shrink-0'>
											<Mail size={14} />
										</div>
										<div className='min-w-0'>
											<p className='text-[9px] sm:text-[10px] font-semibold text-slate-500 uppercase tracking-wider'>
												Email
											</p>
											<p className='text-xs sm:text-sm font-semibold text-[#0b1220] truncate'>
												{user.email || "—"}
											</p>
										</div>
									</div>

									{user.phone && (
										<div className='flex items-center gap-2.5 min-w-0 sm:col-span-2'>
											<div className='w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shrink-0'>
												<PhoneIcon size={14} />
											</div>
											<div className='min-w-0'>
												<p className='text-[9px] sm:text-[10px] font-semibold text-slate-500 uppercase tracking-wider'>
													Phone
												</p>
												<p className='text-xs sm:text-sm font-semibold text-[#0b1220] truncate'>
													{user.phone}
												</p>
											</div>
										</div>
									)}
								</div>
							) : (
								<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#fdf8f1] rounded-xl border border-orange-200 p-4'>
									<div>
										<p className='text-sm font-bold text-[#0b1220]'>
											Sign in required to complete purchase
										</p>
										<p className='text-xs text-slate-600 mt-0.5'>
											Your purchased assets will be linked to your account.
										</p>
									</div>
									<Link href='/login?redirect=/shop/checkout' className='shrink-0'>
										<Button className='bg-[#0b1220] hover:bg-slate-800 text-white rounded-xl text-xs font-semibold px-4 py-2.5'>
											Login / Sign Up
										</Button>
									</Link>
								</div>
							)}
						</section>

						{/* Step 2: Payment Method */}
						<section className='bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-6 shadow-xs'>
							<div className='flex items-center gap-2.5 mb-3 sm:mb-5'>
								<div className='w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#0b1220] text-white flex items-center justify-center text-xs sm:text-sm font-bold shrink-0'>
									2
								</div>
								<div className='min-w-0'>
									<h2 className='text-sm sm:text-lg font-bold text-[#0b1220]'>
										Payment Method
									</h2>
									<p className='text-[11px] sm:text-xs text-slate-500'>
										Select a payment gateway
									</p>
								</div>
							</div>

							<div className='grid grid-cols-2 gap-2.5 sm:gap-3.5'>
								{/* PayU India */}
								<button
									type='button'
									onClick={() => setSelectedPaymentMethod("payu")}
									className={`group relative p-3 sm:p-5 rounded-xl sm:rounded-2xl border-2 text-left transition-all cursor-pointer min-w-0 ${
										selectedPaymentMethod === "payu"
											? "border-orange-500 bg-orange-50/40 ring-2 sm:ring-4 ring-orange-500/10"
											: "border-slate-200 bg-white hover:border-slate-300"
									}`}>
									<div className='flex justify-between items-center mb-2 sm:mb-3.5'>
										<div
											className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
												selectedPaymentMethod === "payu"
													? "border-orange-500 bg-orange-500"
													: "border-slate-300"
											}`}>
											{selectedPaymentMethod === "payu" && (
												<div className='w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white' />
											)}
										</div>
										<div
											className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-colors ${
												selectedPaymentMethod === "payu"
													? "bg-[#0b1220] text-orange-400"
													: "bg-slate-100 text-slate-500"
											}`}>
											<CreditCard size={15} className='sm:w-[18px] sm:h-[18px]' />
										</div>
									</div>
									<p className='font-bold text-[#0b1220] text-xs sm:text-lg leading-tight truncate'>
										PayU India
									</p>
									<p className='text-[10px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 font-medium truncate'>
										UPI • Cards • Bank
									</p>
								</button>

								{/* Binance Pay */}
								<button
									type='button'
									onClick={() => setSelectedPaymentMethod("binance")}
									className={`group relative p-3 sm:p-5 rounded-xl sm:rounded-2xl border-2 text-left transition-all cursor-pointer min-w-0 ${
										selectedPaymentMethod === "binance"
											? "border-orange-500 bg-orange-50/40 ring-2 sm:ring-4 ring-orange-500/10"
											: "border-slate-200 bg-white hover:border-slate-300"
									}`}>
									<div className='flex justify-between items-center mb-2 sm:mb-3.5'>
										<div
											className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
												selectedPaymentMethod === "binance"
													? "border-orange-500 bg-orange-500"
													: "border-slate-300"
											}`}>
											{selectedPaymentMethod === "binance" && (
												<div className='w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white' />
											)}
										</div>
										<div
											className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-colors ${
												selectedPaymentMethod === "binance"
													? "bg-[#0b1220] text-orange-400"
													: "bg-slate-100 text-slate-500"
											}`}>
											<Zap size={15} className='sm:w-[18px] sm:h-[18px]' />
										</div>
									</div>
									<p className='font-bold text-[#0b1220] text-xs sm:text-lg leading-tight truncate'>
										Binance Pay
									</p>
									<p className='text-[10px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 font-medium truncate'>
										USDT (TRC20/BEP20)
									</p>
								</button>
							</div>

							{/* Contextual Payment Instructions */}
							{selectedPaymentMethod === "payu" && (
								<div className='mt-4 rounded-xl bg-[#fdf8f1] border border-orange-200/80 p-3.5 flex items-start gap-3 text-xs text-slate-700'>
									<Shield size={16} className='text-orange-600 shrink-0 mt-0.5' />
									<div>
										<p className='font-semibold text-[#0b1220]'>
											PayU Secure Redirect ({convertedInr})
										</p>
										<p className='text-slate-600 mt-0.5'>
											You will be redirected to PayU India to pay via UPI, Debit/Credit
											Card, or NetBanking. Amount is auto-converted to INR.
										</p>
									</div>
								</div>
							)}

							{selectedPaymentMethod === "binance" && (
								<div className='mt-4 rounded-xl bg-[#fdf8f1] border border-orange-200/80 p-3.5 flex items-start gap-3 text-xs text-slate-700'>
									<Wallet size={16} className='text-orange-600 shrink-0 mt-0.5' />
									<div>
										<p className='font-semibold text-[#0b1220]'>
											Manual Crypto Verification
										</p>
										<p className='text-slate-600 mt-0.5'>
											Click &ldquo;Pay via Binance&rdquo; to view the recipient wallet
											address &amp; Binance ID, then submit your Transaction Hash (TxID).
										</p>
									</div>
								</div>
							)}
						</section>

						{/* Step 3: Promo / Coupon Code */}
						<section className='bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-6 shadow-xs'>
							<div className='flex items-center gap-2.5 mb-3 sm:mb-4'>
								<div className='w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#0b1220] text-white flex items-center justify-center text-xs sm:text-sm font-bold shrink-0'>
									3
								</div>
								<div className='min-w-0'>
									<h2 className='text-sm sm:text-lg font-bold text-[#0b1220]'>
										Promo / Coupon Code
									</h2>
									<p className='text-[11px] sm:text-xs text-slate-500'>
										Apply a discount code if you have one
									</p>
								</div>
							</div>

							{couponData ? (
								<div className='bg-emerald-50 border border-emerald-200 rounded-xl p-3 sm:p-4 flex items-center justify-between gap-3'>
									<div className='flex items-center gap-2.5 min-w-0'>
										<div className='w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0'>
											<Tag size={15} />
										</div>
										<div className='min-w-0'>
											<p className='font-bold text-[#0b1220] text-xs sm:text-sm uppercase tracking-wider truncate'>
												{couponData.code}
											</p>
											<p className='text-[11px] sm:text-xs font-semibold text-emerald-700'>
												Saved {currency} {couponData.discountAmount.toLocaleString()}
											</p>
										</div>
									</div>
									<button
										type='button'
										onClick={removeCoupon}
										className='px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer'>
										Remove
									</button>
								</div>
							) : (
								<div className='flex gap-2'>
									<Input
										value={couponCode}
										onChange={(e) => setCouponCode(e.target.value)}
										placeholder='Enter discount code'
										className='h-9 sm:h-11 rounded-lg sm:rounded-xl bg-[#fdf8f1] border-slate-200 focus-visible:ring-orange-500 font-semibold text-xs sm:text-sm uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 px-3 sm:px-4 text-[#0b1220] min-w-0'
									/>
									<Button
										type='button'
										onClick={verifyCoupon}
										disabled={isVerifyingCoupon || !couponCode.trim()}
										className='h-9 sm:h-11 px-4 sm:px-5 rounded-lg sm:rounded-xl bg-[#0b1220] hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shrink-0 cursor-pointer'>
										{isVerifyingCoupon ? (
											<Loader2 className='animate-spin' size={15} />
										) : (
											"Apply"
										)}
									</Button>
								</div>
							)}
						</section>
					</div>

					{/* Right Column: Sticky Navy Order Summary */}
					<div className='lg:col-span-5 lg:sticky lg:top-24 space-y-4 min-w-0'>
						<div className='relative bg-[#0b1220] rounded-xl sm:rounded-2xl p-4 sm:p-7 text-white shadow-xl border border-white/10 overflow-hidden'>
							<div className='absolute -top-24 -right-24 w-56 h-56 bg-orange-500/15 rounded-full blur-3xl pointer-events-none' />

							<div className='flex items-center justify-between mb-5'>
								<h2 className='text-lg sm:text-xl font-bold tracking-tight'>
									Order Summary
								</h2>
								<span className='bg-white/10 border border-white/10 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wider text-orange-300 uppercase'>
									{products.length} {products.length === 1 ? "Item" : "Items"}
								</span>
							</div>

							{/* Itemized List */}
							<div className='space-y-3 mb-5 max-h-64 overflow-y-auto pr-1'>
								{products.map((p) => (
									<div
										key={p._id}
										className='flex items-center gap-3.5 bg-white/5 border border-white/5 rounded-xl p-3'>
										<div className='relative w-12 h-12 rounded-lg bg-slate-800 flex-shrink-0 overflow-hidden border border-white/10'>
											{p.thumbnail ? (
												<Image
													fill
													src={p.thumbnail}
													alt={p.title}
													className='object-cover'
												/>
											) : (
												<div className='w-full h-full flex items-center justify-center text-slate-500'>
													<ShoppingCart size={18} />
												</div>
											)}
										</div>
										<div className='flex-1 min-w-0'>
											<span className='text-[10px] font-semibold text-orange-300 tracking-wider uppercase block'>
												{p.category}
											</span>
											<h3 className='font-semibold text-white truncate text-sm'>
												{p.title}
											</h3>
										</div>
										<div className='text-right shrink-0'>
											<p className='font-bold text-white text-sm'>
												{p.currency} {p.price.toLocaleString()}
											</p>
										</div>
									</div>
								))}
							</div>

							{/* Pricing Breakdown */}
							<div className='space-y-3 pt-4 border-t border-white/10 text-sm'>
								<div className='flex justify-between items-center text-slate-300'>
									<span>Subtotal</span>
									<span className='text-white font-semibold'>
										{currency} {cartTotal.toLocaleString()}
									</span>
								</div>
								{couponData && (
									<div className='flex justify-between items-center text-emerald-400 font-semibold'>
										<span>Discount ({couponData.code})</span>
										<span>
											-{currency} {couponData.discountAmount.toLocaleString()}
										</span>
									</div>
								)}
								<div className='flex justify-between items-center text-slate-300'>
									<span>Platform Fee</span>
									<span className='text-emerald-400 font-semibold text-xs uppercase tracking-wider'>
										Waived
									</span>
								</div>

								<div className='pt-4 mt-2 border-t border-white/10'>
									<p className='text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1'>
										Total Payable Amount
									</p>
									<p className='text-3xl sm:text-4xl font-bold text-white tracking-tight'>
										<span className='text-base font-medium text-slate-400 mr-1.5'>
											{currency}
										</span>
										{totalWithFee.toLocaleString(undefined, {
											minimumFractionDigits: 2,
											maximumFractionDigits: 2,
										})}
									</p>

									{/* PayU INR Conversion Display */}
									{selectedPaymentMethod === "payu" && (
										<div className='mt-4 bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-4 text-emerald-200'>
											<div className='flex items-center justify-between gap-2 mb-1'>
												<p className='text-[10px] font-bold uppercase tracking-wider text-emerald-300'>
													Estimated Local Amount
												</p>
												<span className='inline-flex items-center gap-1 bg-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider text-emerald-300'>
													<span className='w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse' />
													Auto-Converted
												</span>
											</div>
											<p className='text-2xl font-bold text-white tracking-tight'>
												{convertedInr}
											</p>
											<p className='text-[10px] text-emerald-300/80 mt-1'>
												Includes secure gateway processing
											</p>
										</div>
									)}
								</div>

								<div className='pt-3'>
									<Button
										type='button'
										onClick={handleBuy}
										disabled={isProcessing || !selectedPaymentMethod}
										className='w-full py-6 rounded-xl text-base font-bold bg-orange-500 hover:bg-orange-600 disabled:bg-white/10 disabled:text-white/40 text-white transition-all shadow-lg shadow-orange-500/25 cursor-pointer'>
										{isProcessing ? (
											<span className='flex items-center gap-2.5'>
												<Loader2 className='animate-spin' size={20} />
												<span>Processing...</span>
											</span>
										) : (
											<span className='flex items-center gap-2.5'>
												<Shield size={20} />
												<span>
													{selectedPaymentMethod
														? `Pay via ${selectedPaymentMethod === "payu" ? "PayU" : "Binance"}`
														: "Select Payment Method"}
												</span>
											</span>
										)}
									</Button>
								</div>
							</div>
						</div>

						{/* Help & Policy Cards */}
						<div className='grid sm:grid-cols-2 lg:grid-cols-1 gap-3'>
							<Link
								href='/refund-policy'
								target='_blank'
								className='bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between shadow-xs hover:border-orange-300 transition-colors group'>
								<div className='flex items-center gap-3.5'>
									<div className='w-10 h-10 rounded-xl bg-[#fdf8f1] border border-slate-200/70 flex items-center justify-center text-orange-600 shrink-0'>
										<DollarSign size={18} />
									</div>
									<div>
										<h4 className='text-sm font-bold text-[#0b1220]'>
											No Refund Policy
										</h4>
										<p className='text-xs text-slate-500'>Read Refund Policy</p>
									</div>
								</div>
								<ExternalLink
									size={16}
									className='text-slate-400 group-hover:text-orange-600 transition-colors'
								/>
							</Link>

							<Link
								href={`https://wa.me/${PHONE}`}
								target='_blank'
								className='bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between shadow-xs hover:border-orange-300 transition-colors group'>
								<div className='flex items-center gap-3.5'>
									<div className='w-10 h-10 rounded-xl bg-[#fdf8f1] border border-slate-200/70 flex items-center justify-center text-emerald-600 shrink-0'>
										<Shield size={18} />
									</div>
									<div>
										<h4 className='text-sm font-bold text-[#0b1220]'>
											Need Support?
										</h4>
										<p className='text-xs text-slate-500'>Contact 24/7 Desk</p>
									</div>
								</div>
								<ExternalLink
									size={16}
									className='text-slate-400 group-hover:text-orange-600 transition-colors'
								/>
							</Link>
						</div>
					</div>
				</div>
			</div>

			{/* Mobile Sticky Pay Bar */}
			<div className='lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0b1220]/95 backdrop-blur-md border-t border-white/10 px-4 py-3 text-white shadow-2xl'>
				<div className='flex items-center justify-between gap-3 max-w-lg mx-auto'>
					<div className='min-w-0'>
						<p className='text-[11px] text-slate-400 font-medium'>
							{selectedPaymentMethod === "payu"
								? `PayU (${convertedInr})`
								: "Total Payable"}
						</p>
						<p className='text-lg font-bold text-white leading-tight'>
							{currency}{" "}
							{totalWithFee.toLocaleString(undefined, {
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
							})}
						</p>
					</div>
					<Button
						type='button'
						onClick={handleBuy}
						disabled={isProcessing || !selectedPaymentMethod}
						className='bg-orange-500 hover:bg-orange-600 disabled:bg-white/15 disabled:text-white/50 text-white font-bold px-5 py-5 rounded-xl shadow-lg shadow-orange-500/25 text-sm shrink-0'>
						{isProcessing ? (
							<Loader2 className='animate-spin' size={18} />
						) : selectedPaymentMethod ? (
							`Pay via ${selectedPaymentMethod === "payu" ? "PayU" : "Binance"}`
						) : (
							"Select Method"
						)}
					</Button>
				</div>
			</div>

			{/* Binance Transaction Dialog */}
			<Dialog
				open={showTransactionDialog}
				onOpenChange={setShowTransactionDialog}>
				<DialogContent className='max-w-md rounded-2xl p-0 border border-slate-200 shadow-2xl overflow-hidden bg-white'>
					<DialogHeader className='bg-[#0b1220] text-white p-6'>
						<div className='flex items-center gap-2.5 mb-2'>
							<div className='p-2 bg-orange-500/20 text-orange-400 rounded-lg'>
								<Wallet size={18} />
							</div>
							<p className='text-[11px] font-bold text-orange-300 uppercase tracking-wider'>
								Crypto Verification
							</p>
						</div>
						<DialogTitle className='text-2xl font-bold text-white tracking-tight'>
							Complete Transfer
						</DialogTitle>
						<p className='text-slate-300 text-sm'>
							Send{" "}
							<span className='text-white font-bold'>
								{currency} {finalTotal}
							</span>{" "}
							(USDT BEP-20) to clear invoice.
						</p>
					</DialogHeader>

					<div className='p-5 space-y-4'>
						<div className='bg-[#fdf8f1] rounded-xl border border-slate-200/80 p-4 space-y-3'>
							<div className='space-y-1.5'>
								<p className='text-[11px] font-bold text-slate-500 uppercase tracking-wider'>
									Recipient Wallet Address
								</p>
								<div className='bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2'>
									<p className='font-mono text-xs break-all text-[#0b1220] font-semibold flex-1'>
										{paymentDetails.binanceWallet}
									</p>
									<button
										type='button'
										onClick={() => {
											navigator.clipboard.writeText(
												paymentDetails.binanceWallet,
											);
											toast.success("Wallet Address Copied!");
										}}
										className='p-2 bg-[#0b1220] text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer'>
										<Copy size={15} />
									</button>
								</div>
							</div>

							<div className='space-y-1.5'>
								<p className='text-[11px] font-bold text-slate-500 uppercase tracking-wider'>
									Recipient Binance ID
								</p>
								<div className='bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2'>
									<p className='font-mono text-xs break-all text-[#0b1220] font-semibold flex-1'>
										{paymentDetails.binanceId}
									</p>
									<button
										type='button'
										onClick={() => {
											navigator.clipboard.writeText(
												paymentDetails.binanceId,
											);
											toast.success("Binance ID Copied!");
										}}
										className='p-2 bg-[#0b1220] text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer'>
										<Copy size={15} />
									</button>
								</div>
							</div>
						</div>

						<div className='space-y-1.5'>
							<div className='flex items-center justify-between'>
								<label className='text-xs font-bold text-[#0b1220] uppercase tracking-wider'>
									Transaction Hash (TxID)
								</label>
								<span className='text-[10px] font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1'>
									<Lock size={10} /> Required
								</span>
							</div>
							<Input
								value={transactionId}
								onChange={(e) => setTransactionId(e.target.value)}
								placeholder='0x7a...'
								className='h-11 rounded-xl bg-white border-slate-200 focus-visible:ring-orange-500 font-semibold text-sm tracking-wider placeholder:text-slate-400 px-4 text-[#0b1220]'
							/>
						</div>

						<Button
							type='button'
							onClick={submitTransactionId}
							disabled={isVerifying || !transactionId.trim()}
							className='w-full py-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-base transition-all shadow-lg shadow-orange-500/20 cursor-pointer'>
							{isVerifying ? (
								<span className='flex items-center gap-2'>
									<Loader2 className='animate-spin' size={18} />
									<span>Verifying...</span>
								</span>
							) : (
								<span className='flex items-center gap-2'>
									<CheckCircle size={18} />
									<span>Submit Payment</span>
								</span>
							)}
						</Button>
					</div>
				</DialogContent>
			</Dialog>

			{/* Sticky Mobile Bottom Pay Bar */}
			<div className='lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0b1220]/95 backdrop-blur-md border-t border-white/10 px-3.5 py-2.5 shadow-2xl'>
				<div className='max-w-7xl mx-auto flex items-center justify-between gap-3'>
					<div className='min-w-0'>
						<p className='text-[10px] font-medium uppercase tracking-wider text-slate-400'>
							Total Payable
						</p>
						<p className='text-base font-bold text-white truncate'>
							{currency}{" "}
							{totalWithFee.toLocaleString(undefined, {
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
							})}
						</p>
					</div>
					<Button
						type='button'
						onClick={handleBuy}
						disabled={isProcessing || !selectedPaymentMethod}
						className='h-10 px-5 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 disabled:bg-white/10 disabled:text-white/40 text-white shrink-0 cursor-pointer'>
						{isProcessing ? (
							<Loader2 className='animate-spin' size={15} />
						) : selectedPaymentMethod ? (
							`Pay via ${selectedPaymentMethod === "payu" ? "PayU" : "Binance"}`
						) : (
							"Select Payment"
						)}
					</Button>
				</div>
			</div>
		</div>
	);
}
