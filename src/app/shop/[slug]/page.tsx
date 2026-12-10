"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	ShoppingCart,
	Star,
	Package,
	CheckCircle,
	ArrowLeft,
	Shield,
	Zap,
	Download,
	ExternalLink,
	Loader2,
	ChevronRight,
	Share2,
	PlayCircle,
	FileText,
	HelpCircle,
	Tag,
	Layers,
	Maximize2,
	X,
	TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { productService } from "@/services/productService";
import { userContext } from "@/context/userContext";
import { useCart } from "@/context/CartContext";
import DOMPurify from "dompurify";

interface Product {
	_id: string;
	title: string;
	slug: string;
	description: string;
	shortDescription?: string;
	category: string;
	price: number;
	comparePrice?: number;
	currency: string;
	thumbnail?: string;
	images: string[];
	status: string;
	stock: number;
	salesCount: number;
	rating: {
		average: number;
		count: number;
	};
	features: string[];
	requirements: string[];
	tags: string[];
	demoUrl?: string;
	videoUrl?: string;
	downloadUrl?: string;
	isFeatured: boolean;
	isBestseller: boolean;
	faqs?: { question: string; answer: string }[];
	metadata?: {
		documentation?: string;
		supportInfo?: string;
		version?: string;
	};
	reviews?: Array<{
		_id: string;
		user: {
			name: string;
		};
		rating: number;
		comment: string;
		createdAt: string;
	}>;
}

export default function ProductDetailPage() {
	const params = useParams();
	const router = useRouter();
	const slug = params.slug as string;
	const { user } = userContext();
	const { addToCart, isInCart } = useCart();

	const [product, setProduct] = useState<Product | null>(null);
	const [loading, setLoading] = useState(true);
	const [selectedImage, setSelectedImage] = useState(0);
	const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
	const [popularProducts, setPopularProducts] = useState<Product[]>([]);
	const [showReviewForm, setShowReviewForm] = useState(false);
	const [submittingReview, setSubmittingReview] = useState(false);
	const [reviewData, setReviewData] = useState({
		rating: 0,
		comment: "",
	});

	useEffect(() => {
		fetchProduct();
		fetchPopularProducts();
	}, [slug]);

	useEffect(() => {
		if (!lightboxUrl) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setLightboxUrl(null);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [lightboxUrl]);

	const fetchProduct = async () => {
		try {
			setLoading(true);
			const foundProduct = await productService.getProduct(slug);

			if (foundProduct) {
				if (foundProduct.reviews && !Array.isArray(foundProduct.reviews)) {
					foundProduct.reviews = Object.values(foundProduct.reviews);
				}

				if (foundProduct.reviews) {
					const { userService } = await import("@/services/userService");
					const normalizedReviews = await Promise.all(
						foundProduct.reviews.map(async (review: any) => {
							if (typeof review.user === "string") {
								const userData = await userService.getUser(review.user);
								return {
									...review,
									user: userData
										? { _id: review.user, name: userData.name }
										: { _id: review.user, name: "Verified Buyer" },
								};
							}
							return review;
						})
					);
					foundProduct.reviews = normalizedReviews;
				}

				setProduct(foundProduct as any);
			} else {
				toast.error("Product not found");
			}
		} catch (error) {
			console.error("Error fetching product:", error);
			toast.error("Failed to load product");
		} finally {
			setLoading(false);
		}
	};

	const fetchPopularProducts = async () => {
		try {
			const result = await productService.getProducts({
				limit: 5,
				sortBy: "salesCount",
				sortOrder: "desc",
				status: "active",
			});
			setPopularProducts((result.products as any) || []);
		} catch (error) {
			console.error("Error fetching popular products:", error);
		}
	};

	const handleBuy = async () => {
		if (!user) {
			toast.error("Please login to purchase");
			return;
		}
		if (!product) return;

		if (!isInCart(product._id)) {
			addToCart({
				_id: product._id,
				title: product.title,
				price: product.price,
				comparePrice: product.comparePrice,
				currency: product.currency,
				thumbnail: product.thumbnail,
				category: product.category,
				slug: product.slug,
			});
		}
		router.push("/shop/cart");
	};

	const handleAddToCart = () => {
		if (!product) return;
		addToCart({
			_id: product._id,
			title: product.title,
			price: product.price,
			comparePrice: product.comparePrice,
			currency: product.currency,
			thumbnail: product.thumbnail,
			category: product.category,
			slug: product.slug,
		});
	};

	const submitReview = async () => {
		if (!user) {
			toast.error("Please login to submit a review");
			return;
		}
		if (reviewData.rating === 0 || reviewData.comment.trim() === "") {
			toast.error("Please provide a rating and comment");
			return;
		}

		setSubmittingReview(true);
		try {
			const { ref, push, set, get } = await import("firebase/database");
			const { db } = await import("@/lib/firebase");

			const reviewRef = push(ref(db, `products/${product?._id}/reviews`));
			const newReview = {
				_id: reviewRef.key,
				user: {
					_id: user?._id,
					name: user?.name,
				},
				rating: reviewData.rating,
				comment: reviewData.comment,
				createdAt: new Date().toISOString(),
			};

			await set(reviewRef, newReview);

			const productRef = ref(db, `products/${product?._id}`);
			const productSnap = await get(productRef);
			if (productSnap.exists()) {
				const currentProduct = productSnap.val();
				const currentRating = currentProduct.rating || { average: 0, count: 0 };
				const newCount = (currentRating.count || 0) + 1;
				const newAverage =
					((currentRating.average || 0) * (currentRating.count || 0) +
						reviewData.rating) /
					newCount;

				await set(ref(db, `products/${product?._id}/rating`), {
					average: newAverage,
					count: newCount,
				});
			}

			toast.success("Review submitted successfully!");
			setShowReviewForm(false);
			setReviewData({ rating: 0, comment: "" });
			fetchProduct();
		} catch {
			toast.error("Failed to submit review");
		} finally {
			setSubmittingReview(false);
		}
	};

	const discount =
		product?.comparePrice && product.comparePrice > product.price
			? Math.round(
					((product.comparePrice - product.price) / product.comparePrice) * 100
			  )
			: 0;

	if (loading) {
		return (
			<div className='min-h-screen bg-[#fdf8f1] flex items-center justify-center'>
				<Loader2 className='animate-spin text-orange-500' size={40} />
			</div>
		);
	}

	if (!product) {
		return (
			<div className='min-h-screen bg-[#fdf8f1] flex items-center justify-center px-4'>
				<div className='rounded-2xl border border-slate-200 bg-white p-10 text-center max-w-md shadow-sm'>
					<Package size={48} className='mx-auto mb-3 text-slate-300' />
					<h1 className='text-xl font-semibold text-slate-900 mb-1'>
						Product Not Found
					</h1>
					<p className='text-sm text-slate-500 mb-6'>
						The product you&apos;re looking for doesn&apos;t exist or has been removed.
					</p>
					<Link href='/shop'>
						<Button className='bg-[#0b1220] hover:bg-slate-800 text-white gap-2'>
							<ArrowLeft size={16} />
							Back to Shop
						</Button>
					</Link>
				</div>
			</div>
		);
	}

	const gallery =
		product.images && product.images.length > 0
			? product.images
			: product.thumbnail
			? [product.thumbnail]
			: [];
	const activeImg = gallery[selectedImage] || gallery[0] || "";
	const related = popularProducts.filter((p) => p._id !== product._id).slice(0, 4);

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-16'>
			{/* Dark Navy Header */}
			<section className='bg-[#0b1220] text-white border-b border-white/10'>
				<div className='max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8'>
					<div className='flex flex-wrap items-center justify-between gap-3 mb-4'>
						<nav className='flex items-center text-xs md:text-sm text-slate-400 gap-1.5 flex-wrap'>
							<Link href='/' className='hover:text-white transition-colors'>
								Home
							</Link>
							<ChevronRight size={14} className='text-slate-600' />
							<Link href='/shop' className='hover:text-white transition-colors'>
								Shop
							</Link>
							<ChevronRight size={14} className='text-slate-600' />
							<span className='text-slate-200 font-medium truncate max-w-[220px] sm:max-w-md'>
								{product.title}
							</span>
						</nav>
						<Link
							href='/shop'
							className='inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 transition-colors'>
							<ArrowLeft size={13} />
							Back to Shop
						</Link>
					</div>

					<div className='flex flex-wrap items-center gap-2 mb-3'>
						<span className='rounded-md bg-white/10 border border-white/10 px-2.5 py-1 text-xs font-medium text-orange-300 capitalize'>
							{product.category}
						</span>
						{product.isBestseller && (
							<span className='inline-flex items-center gap-1 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2.5 py-1 text-xs font-semibold'>
								<TrendingUp size={11} />
								Bestseller
							</span>
						)}
						{product.isFeatured && (
							<span className='inline-flex items-center gap-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold'>
								<Star size={11} fill='currentColor' />
								Featured
							</span>
						)}
						{product.metadata?.version && (
							<span className='rounded-md bg-white/5 border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-300'>
								v{product.metadata.version}
							</span>
						)}
					</div>

					<h1 className='text-2xl md:text-4xl font-semibold tracking-tight max-w-4xl'>
						{product.title}
					</h1>

					<div className='mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs md:text-sm text-slate-400'>
						<span className='inline-flex items-center gap-1.5 text-white font-medium'>
							<Star size={14} className='text-amber-400 fill-amber-400' />
							{product.rating?.average?.toFixed(1) || "0.0"}
							<span className='text-slate-400 font-normal'>
								({product.rating?.count || 0} reviews)
							</span>
						</span>
						<span>{product.salesCount || 0} purchases</span>
						<span className='inline-flex items-center gap-1.5 text-emerald-400'>
							<Download size={14} />
							Instant Digital Delivery
						</span>
					</div>
				</div>
			</section>

			{/* Main Content */}
			<div className='max-w-7xl mx-auto px-4 md:px-8 py-8'>
				<div className='grid lg:grid-cols-12 gap-8'>
					{/* Left Column: Gallery + Details */}
					<div className='lg:col-span-7 space-y-6 min-w-0'>
						{/* Gallery */}
						<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
							<div className='relative aspect-video bg-slate-100 flex items-center justify-center overflow-hidden group'>
								{activeImg ? (
									<>
										<img
											src={activeImg}
											alt={product.title}
											onClick={() => setLightboxUrl(activeImg)}
											className='w-full h-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.02]'
										/>
										<button
											type='button'
											onClick={() => setLightboxUrl(activeImg)}
											className='absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0b1220]/80 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0b1220] transition cursor-pointer'>
											<Maximize2 size={13} />
											Expand
										</button>
									</>
								) : (
									<Package size={56} className='text-slate-300' />
								)}
								{discount > 0 && (
									<span className='absolute top-3 left-3 rounded-full bg-rose-500 text-white text-xs font-semibold px-3 py-1 shadow'>
										-{discount}% OFF
									</span>
								)}
							</div>

							{gallery.length > 1 && (
								<div className='flex gap-2.5 p-3 border-t border-slate-100 overflow-x-auto bg-slate-50/60'>
									{gallery.map((img, idx) => (
										<button
											key={idx}
											type='button'
											onClick={() => setSelectedImage(idx)}
											className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
												selectedImage === idx
													? "border-orange-500 ring-2 ring-orange-500/20"
													: "border-transparent opacity-70 hover:opacity-100"
											}`}>
											<img src={img} alt='' className='w-full h-full object-cover' />
										</button>
									))}
								</div>
							)}
						</div>

						{/* Mobile Purchase Card */}
						<div className='lg:hidden'>
							<PurchaseCard
								product={product}
								discount={discount}
								isInCart={isInCart(product._id)}
								onBuy={handleBuy}
								onAddToCart={handleAddToCart}
								onGoToCart={() => router.push("/shop/cart")}
							/>
						</div>

						{/* Features & Requirements */}
						{((product.features && product.features.length > 0) ||
							(product.requirements && product.requirements.length > 0)) && (
							<div className='grid sm:grid-cols-2 gap-5'>
								{product.features && product.features.length > 0 && (
									<section className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
										<h2 className='text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2'>
											<CheckCircle size={16} className='text-emerald-600' />
											Key Features
										</h2>
										<ul className='space-y-2'>
											{product.features.map((feat, i) => (
												<li key={i} className='flex items-start gap-2 text-sm text-slate-600'>
													<CheckCircle size={14} className='text-emerald-500 shrink-0 mt-0.5' />
													<span>{feat}</span>
												</li>
											))}
										</ul>
									</section>
								)}

								{product.requirements && product.requirements.length > 0 && (
									<section className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
										<h2 className='text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2'>
											<Layers size={16} className='text-orange-600' />
											Requirements
										</h2>
										<ul className='space-y-2'>
											{product.requirements.map((req, i) => (
												<li key={i} className='flex items-start gap-2 text-sm text-slate-600'>
													<span className='w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-2' />
													<span>{req}</span>
												</li>
											))}
										</ul>
									</section>
								)}
							</div>
						)}

						{/* Full Description */}
						<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
							<div className='px-5 py-4 border-b border-slate-100 flex items-center gap-2'>
								<FileText size={16} className='text-orange-600' />
								<h2 className='text-sm font-semibold text-slate-900'>
									Product Description
								</h2>
							</div>
							<div className='p-5'>
								<div
									className='prose prose-slate max-w-none text-slate-600 text-sm md:text-base leading-relaxed'
									style={{ overflowWrap: "break-word", wordBreak: "break-word" }}
									dangerouslySetInnerHTML={{
										__html: DOMPurify.sanitize(product.description),
									}}
								/>
							</div>
						</section>

						{/* Metadata & Tags */}
						{(product.metadata?.documentation ||
							product.metadata?.supportInfo ||
							(product.tags && product.tags.length > 0)) && (
							<section className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4'>
								<h2 className='text-sm font-semibold text-slate-900'>
									Documentation &amp; Support
								</h2>
								<div className='grid sm:grid-cols-2 gap-3 text-sm'>
									{product.metadata?.documentation && (
										<div className='rounded-lg bg-slate-50 border border-slate-100 p-3.5'>
											<p className='text-xs text-slate-500 mb-1'>Documentation</p>
											<p className='text-slate-800 font-medium break-words'>
												{product.metadata.documentation}
											</p>
										</div>
									)}
									{product.metadata?.supportInfo && (
										<div className='rounded-lg bg-slate-50 border border-slate-100 p-3.5'>
											<p className='text-xs text-slate-500 mb-1'>Support</p>
											<p className='text-slate-800 font-medium break-words'>
												{product.metadata.supportInfo}
											</p>
										</div>
									)}
								</div>
								{product.tags && product.tags.length > 0 && (
									<div className='flex flex-wrap items-center gap-1.5 pt-2'>
										<Tag size={13} className='text-slate-400 mr-1' />
										{product.tags.map((tag) => (
											<span
												key={tag}
												className='rounded-md bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600'>
												{tag}
											</span>
										))}
									</div>
								)}
							</section>
						)}

						{/* FAQs */}
						{product.faqs && product.faqs.length > 0 && (
							<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
								<div className='px-5 py-4 border-b border-slate-100 flex items-center gap-2'>
									<HelpCircle size={16} className='text-orange-600' />
									<h2 className='text-sm font-semibold text-slate-900'>
										Frequently Asked Questions
									</h2>
								</div>
								<div className='divide-y divide-slate-100'>
									{product.faqs.map((faq, i) => (
										<div key={i} className='p-5'>
											<p className='font-semibold text-slate-900 text-sm'>
												{faq.question}
											</p>
											<p className='text-sm text-slate-600 mt-1.5 leading-relaxed'>
												{faq.answer}
											</p>
										</div>
									))}
								</div>
							</section>
						)}

						{/* Customer Reviews */}
						<section className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
							<div className='px-5 py-4 border-b border-slate-100 flex items-center justify-between'>
								<div>
									<h2 className='text-sm font-semibold text-slate-900'>
										Customer Reviews ({product.reviews?.length || 0})
									</h2>
								</div>
								{user && (
									<Button
										size='sm'
										onClick={() => setShowReviewForm(true)}
										className='bg-orange-600 hover:bg-orange-700 text-white cursor-pointer'>
										Write a Review
									</Button>
								)}
							</div>

							<div className='p-5'>
								{product.reviews && product.reviews.length > 0 ? (
									<div className='space-y-4'>
										{product.reviews.map((review) => (
											<div
												key={review._id}
												className='rounded-lg border border-slate-100 bg-slate-50/60 p-4'>
												<div className='flex items-center justify-between mb-2'>
													<div className='flex items-center gap-2.5'>
														<div className='w-8 h-8 rounded-full bg-[#0b1220] text-white flex items-center justify-center text-xs font-semibold'>
															{review?.user?.name?.charAt(0).toUpperCase() || "U"}
														</div>
														<div>
															<p className='text-sm font-semibold text-slate-900'>
																{review?.user?.name || "Verified Buyer"}
															</p>
															<div className='flex items-center gap-0.5'>
																{[...Array(5)].map((_, i) => (
																	<Star
																		key={i}
																		size={12}
																		className={
																			i < review.rating
																				? "text-amber-400 fill-amber-400"
																				: "text-slate-300"
																		}
																	/>
																))}
															</div>
														</div>
													</div>
													<span className='text-xs text-slate-400'>
														{new Date(review.createdAt).toLocaleDateString()}
													</span>
												</div>
												<p className='text-sm text-slate-600'>{review.comment}</p>
											</div>
										))}
									</div>
								) : (
									<div className='py-8 text-center'>
										<Star size={32} className='mx-auto mb-2 text-slate-300' />
										<p className='text-sm font-medium text-slate-700'>No reviews yet</p>
										<p className='text-xs text-slate-500 mt-0.5'>
											Be the first to review this product.
										</p>
									</div>
								)}
							</div>
						</section>
					</div>

					{/* Right Sticky Column (Desktop) */}
					<div className='hidden lg:block lg:col-span-5'>
						<div className='sticky top-24 space-y-5'>
							<PurchaseCard
								product={product}
								discount={discount}
								isInCart={isInCart(product._id)}
								onBuy={handleBuy}
								onAddToCart={handleAddToCart}
								onGoToCart={() => router.push("/shop/cart")}
							/>
						</div>
					</div>
				</div>

				{/* Popular / Related Products */}
				{related.length > 0 && (
					<section className='mt-14 pt-10 border-t border-slate-200/80'>
						<div className='flex items-end justify-between gap-4 mb-6'>
							<div>
								<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1'>
									More from Store
								</p>
								<h2 className='text-2xl font-semibold tracking-tight text-slate-900'>
									Popular Products
								</h2>
							</div>
							<Link
								href='/shop'
								className='text-sm font-semibold text-orange-600 hover:text-orange-700'>
								View all products
							</Link>
						</div>

						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
							{related.map((pop) => (
								<Link key={pop._id} href={`/shop/${pop.slug}`} className='group'>
									<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
										<div className='relative h-40 bg-slate-100 overflow-hidden'>
											{pop.thumbnail ? (
												<img
													src={pop.thumbnail}
													alt={pop.title}
													className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
												/>
											) : (
												<div className='w-full h-full flex items-center justify-center'>
													<Package size={32} className='text-slate-300' />
												</div>
											)}
										</div>
										<div className='p-4 flex-1 flex flex-col'>
											<p className='text-[11px] font-semibold uppercase tracking-wide text-orange-600'>
												{pop.category}
											</p>
											<h3 className='mt-1 text-sm font-semibold text-slate-900 line-clamp-2 group-hover:text-orange-600 transition-colors'>
												{pop.title}
											</h3>
											<div className='mt-auto pt-3 flex items-center justify-between'>
												<div className='flex items-baseline gap-1.5'>
													<span className='text-base font-semibold text-slate-900'>
														{pop.currency} {Number(pop.price || 0).toLocaleString()}
													</span>
													{pop.comparePrice && pop.comparePrice > pop.price && (
														<span className='text-xs text-slate-400 line-through'>
															{pop.currency} {Number(pop.comparePrice).toLocaleString()}
														</span>
													)}
												</div>
												<span className='inline-flex items-center gap-1 text-xs text-slate-500'>
													<Star size={12} className='text-amber-400 fill-amber-400' />
													{pop.rating?.average?.toFixed(1) || "0.0"}
												</span>
											</div>
										</div>
									</article>
								</Link>
							))}
						</div>
					</section>
				)}
			</div>

			{/* Review Modal */}
			<Dialog open={showReviewForm} onOpenChange={setShowReviewForm}>
				<DialogContent className='max-w-md'>
					<DialogHeader>
						<DialogTitle>Write a Review</DialogTitle>
					</DialogHeader>
					<div className='space-y-4 py-2'>
						<div>
							<label className='block text-xs font-semibold text-slate-700 mb-2'>
								Rating
							</label>
							<div className='flex gap-1'>
								{[1, 2, 3, 4, 5].map((star) => (
									<button
										key={star}
										type='button'
										onClick={() => setReviewData({ ...reviewData, rating: star })}
										className={`p-1 cursor-pointer ${
											star <= reviewData.rating ? "text-amber-400" : "text-slate-300"
										}`}>
										<Star size={24} fill={star <= reviewData.rating ? "currentColor" : "none"} />
									</button>
								))}
							</div>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-700 mb-2'>
								Your Review
							</label>
							<textarea
								value={reviewData.comment}
								onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
								className='w-full p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500'
								rows={4}
								placeholder='Share your experience with this product...'
							/>
						</div>
						<div className='flex justify-end gap-2 pt-2'>
							<Button variant='outline' onClick={() => setShowReviewForm(false)}>
								Cancel
							</Button>
							<Button
								onClick={submitReview}
								disabled={submittingReview || reviewData.rating === 0 || reviewData.comment.trim() === ""}
								className='bg-orange-600 hover:bg-orange-700 text-white'>
								{submittingReview ? "Submitting..." : "Submit Review"}
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>

			{/* Lightbox */}
			{lightboxUrl && (
				<div
					className='fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4'
					onClick={() => setLightboxUrl(null)}>
					<button
						type='button'
						onClick={(e) => {
							e.stopPropagation();
							setLightboxUrl(null);
						}}
						className='absolute top-4 right-4 text-slate-900 bg-white hover:bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold shadow-xl flex items-center gap-1.5 cursor-pointer'>
						<X size={15} />
						Close
					</button>
					<img
						src={lightboxUrl}
						alt='Preview'
						onClick={(e) => e.stopPropagation()}
						className='max-w-[95vw] max-h-[85vh] object-contain shadow-2xl rounded-lg'
					/>
				</div>
			)}
		</div>
	);
}

function PurchaseCard({
	product,
	discount,
	isInCart,
	onBuy,
	onAddToCart,
	onGoToCart,
}: {
	product: Product;
	discount: number;
	isInCart: boolean;
	onBuy: () => void;
	onAddToCart: () => void;
	onGoToCart: () => void;
}) {
	return (
		<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
			<div className='bg-[#0b1220] text-white p-6 relative overflow-hidden'>
				<div className='pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-orange-500/20 blur-2xl' />
				<div className='relative flex items-center justify-between'>
					<span className='text-xs font-medium uppercase tracking-wider text-slate-400'>
						One-time License
					</span>
					{discount > 0 && (
						<span className='rounded-md bg-rose-500/20 border border-rose-500/30 px-2 py-0.5 text-[11px] font-semibold text-rose-300'>
							Save {discount}%
						</span>
					)}
				</div>
				<div className='relative mt-2 flex items-baseline gap-3'>
					<span className='text-4xl font-semibold tracking-tight'>
						{product.currency} {Number(product.price || 0).toLocaleString()}
					</span>
					{product.comparePrice && product.comparePrice > product.price && (
						<span className='text-base text-slate-400 line-through'>
							{product.currency} {Number(product.comparePrice).toLocaleString()}
						</span>
					)}
				</div>
				{product.shortDescription && (
					<p className='relative mt-3 text-xs md:text-sm text-slate-300 leading-relaxed'>
						{product.shortDescription}
					</p>
				)}
			</div>

			<div className='p-5 space-y-3'>
				<div className='grid grid-cols-2 gap-2.5'>
					<Button
						onClick={onBuy}
						disabled={product.status !== "active"}
						className='h-11 bg-orange-600 hover:bg-orange-700 text-white font-medium gap-2 cursor-pointer'>
						<Zap size={16} />
						Buy Now
					</Button>
					<Button
						onClick={isInCart ? onGoToCart : onAddToCart}
						disabled={product.status !== "active"}
						variant='outline'
						className='h-11 border-slate-200 text-slate-800 hover:bg-slate-50 font-medium gap-2 cursor-pointer'>
						<ShoppingCart size={16} />
						{isInCart ? "Go to Cart" : "Add to Cart"}
					</Button>
				</div>

				{(product.demoUrl || product.videoUrl) && (
					<div className='grid grid-cols-2 gap-2.5'>
						{product.demoUrl && (
							<Link href={product.demoUrl} target='_blank' className={product.videoUrl ? "" : "col-span-2"}>
								<Button
									variant='outline'
									className='w-full h-10 border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer'>
									Live Demo
									<ExternalLink size={14} />
								</Button>
							</Link>
						)}
						{product.videoUrl && (
							<Link href={product.videoUrl} target='_blank' className={product.demoUrl ? "" : "col-span-2"}>
								<Button
									variant='outline'
									className='w-full h-10 border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer'>
									<PlayCircle size={15} className='text-orange-600' />
									Watch Video
								</Button>
							</Link>
						)}
					</div>
				)}

				<button
					type='button'
					onClick={() => {
						try {
							navigator.clipboard.writeText(window.location.href);
							toast.success("Product link copied");
						} catch {
							toast.error("Failed to copy link");
						}
					}}
					className='w-full h-9 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer'>
					<Share2 size={13} />
					Share Product Link
				</button>

				<div className='pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center'>
					<div className='rounded-lg bg-slate-50 p-2'>
						<Shield size={15} className='mx-auto text-emerald-600 mb-1' />
						<p className='text-[11px] font-medium text-slate-600'>Secure Pay</p>
					</div>
					<div className='rounded-lg bg-slate-50 p-2'>
						<Download size={15} className='mx-auto text-sky-600 mb-1' />
						<p className='text-[11px] font-medium text-slate-600'>Instant File</p>
					</div>
					<div className='rounded-lg bg-slate-50 p-2'>
						<Zap size={15} className='mx-auto text-orange-500 mb-1' />
						<p className='text-[11px] font-medium text-slate-600'>Lifetime Use</p>
					</div>
				</div>
			</div>
		</div>
	);
}
