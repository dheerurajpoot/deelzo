"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Search,
	ShoppingCart,
	Star,
	Package,
	Code,
	Wrench,
	TrendingUp,
	Zap,
	ArrowRight,
	X,
	ShieldCheck,
	Download,
	Clock,
	SlidersHorizontal,
	Sparkles,
} from "lucide-react";
import { productService } from "@/services/productService";

interface Product {
	_id: string;
	title: string;
	slug: string;
	shortDescription?: string;
	description: string;
	category: string;
	price: number;
	comparePrice?: number;
	currency: string;
	thumbnail?: string;
	images: string[];
	status: string;
	rating: {
		average: number;
		count: number;
	};
	salesCount: number;
	isFeatured: boolean;
	isBestseller: boolean;
	features: string[];
}

const categories = [
	{ value: "all", label: "All Categories", icon: Package },
	{ value: "script", label: "Code Scripts", icon: Code },
	{ value: "tool", label: "Tools & Software", icon: Wrench },
	{ value: "automation", label: "Automation", icon: Zap },
	{ value: "seo", label: "SEO", icon: TrendingUp },
	{ value: "adsense", label: "AdSense", icon: Sparkles },
	{ value: "other", label: "Other", icon: Package },
];

const sortOptions = [
	{ value: "newest", label: "Newest First" },
	{ value: "price-low", label: "Price: Low to High" },
	{ value: "price-high", label: "Price: High to Low" },
	{ value: "popular", label: "Most Popular" },
	{ value: "rated", label: "Best Rated" },
];

export default function ShopPage() {
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("all");
	const [sortBy, setSortBy] = useState("newest");
	const [showMobileFilters, setShowMobileFilters] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearchQuery(searchQuery);
		}, 400);
		return () => clearTimeout(timer);
	}, [searchQuery]);

	const fetchProducts = async () => {
		try {
			setLoading(true);
			const filters: any = {
				status: "active",
				limit: 100,
			};

			if (selectedCategory !== "all") filters.category = selectedCategory;
			if (debouncedSearchQuery) filters.search = debouncedSearchQuery;

			switch (sortBy) {
				case "price-low":
					filters.sortBy = "price";
					filters.sortOrder = "asc";
					break;
				case "price-high":
					filters.sortBy = "price";
					filters.sortOrder = "desc";
					break;
				case "popular":
					filters.sortBy = "salesCount";
					filters.sortOrder = "desc";
					break;
				case "rated":
					filters.sortBy = "rating.average";
					filters.sortOrder = "desc";
					break;
				default:
					filters.sortBy = "createdAt";
					filters.sortOrder = "desc";
			}

			const result = await productService.getProducts(filters);
			setProducts(result.products || []);
		} catch (error) {
			console.error("Error fetching products:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchProducts();
	}, [selectedCategory, sortBy, debouncedSearchQuery]);

	const hasActiveFilters = selectedCategory !== "all" || Boolean(searchQuery);

	const clearFilters = () => {
		setSelectedCategory("all");
		setSearchQuery("");
		setDebouncedSearchQuery("");
	};

	const activeCatLabel =
		categories.find((c) => c.value === selectedCategory)?.label || "All Categories";

	const FilterSidebar = (
		<div className='space-y-6'>
			<div>
				<h3 className='text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3'>
					Categories
				</h3>
				<div className='space-y-1'>
					{categories.map((cat) => {
						const Icon = cat.icon;
						const active = selectedCategory === cat.value;
						return (
							<button
								key={cat.value}
								onClick={() => {
									setSelectedCategory(cat.value);
									setShowMobileFilters(false);
								}}
								className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition cursor-pointer ${
									active
										? "bg-[#0b1220] text-white font-medium"
										: "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
								}`}>
								<Icon
									size={15}
									className={active ? "text-orange-400" : "text-slate-400"}
								/>
								{cat.label}
							</button>
						);
					})}
				</div>
			</div>

			{hasActiveFilters && (
				<button
					onClick={clearFilters}
					className='text-xs font-semibold text-orange-600 hover:text-orange-700 cursor-pointer'>
					Reset all filters
				</button>
			)}
		</div>
	);

	return (
		<div className='min-h-screen bg-[#fdf8f1]'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='relative max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14'>
					<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-3'>
						Deelzo Digital Store
					</p>
					<h1 className='text-3xl md:text-5xl font-semibold tracking-tight max-w-3xl'>
						Ready-to-launch scripts, tools &amp; automation
					</h1>
					<p className='mt-3 text-slate-400 max-w-2xl text-sm md:text-base'>
						Production-tested codebases, SEO utilities, and AdSense-ready solutions with instant digital delivery.
					</p>

					{/* Search Bar */}
					<div className='relative mt-6 max-w-2xl'>
						<Search
							className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'
							size={18}
						/>
						<input
							placeholder='Search scripts, tools, automation, SEO...'
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className='w-full h-12 pl-11 pr-10 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:ring-2 focus:ring-orange-400'
						/>
						{searchQuery && (
							<button
								onClick={() => setSearchQuery("")}
								className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer'>
								<X size={16} />
							</button>
						)}
					</div>

					{/* Trust Strip */}
					<div className='mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs md:text-sm'>
						{[
							{ icon: Download, label: "Instant download" },
							{ icon: ShieldCheck, label: "Secure checkout" },
							{ icon: Clock, label: "Lifetime access" },
							{ icon: Zap, label: "Production ready" },
						].map((t) => (
							<div key={t.label} className='flex items-center gap-2 text-slate-300'>
								<t.icon size={15} className='text-orange-400 shrink-0' />
								<span>{t.label}</span>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Main Catalog */}
			<section className='max-w-7xl mx-auto px-4 md:px-8 py-8 flex gap-8'>
				{/* Desktop Sidebar */}
				<aside className='hidden lg:block w-60 shrink-0'>
					<div className='sticky top-28 rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
						{FilterSidebar}
					</div>
				</aside>

				<div className='flex-1 min-w-0'>
					{/* Toolbar */}
					<div className='flex flex-wrap items-center justify-between gap-3 mb-5'>
						<div>
							<h2 className='text-lg font-semibold text-slate-900'>
								{activeCatLabel}
							</h2>
							<p className='text-xs text-slate-500'>
								{loading ? "Loading products..." : `${products.length} ${products.length === 1 ? "product" : "products"} available`}
							</p>
						</div>

						<div className='flex items-center gap-2'>
							<button
								onClick={() => setShowMobileFilters(true)}
								className='lg:hidden inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 cursor-pointer'>
								<SlidersHorizontal size={14} />
								Categories
							</button>

							<Select value={sortBy} onValueChange={setSortBy}>
								<SelectTrigger className='w-[175px] h-9 bg-white border-slate-200 text-sm'>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{sortOptions.map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					{/* Active Filter Chips */}
					{hasActiveFilters && (
						<div className='flex flex-wrap items-center gap-2 mb-5'>
							{selectedCategory !== "all" && (
								<span className='inline-flex items-center gap-1.5 rounded-full bg-[#0b1220] text-white text-xs px-3 py-1'>
									{activeCatLabel}
									<button onClick={() => setSelectedCategory("all")} className='opacity-75 hover:opacity-100 cursor-pointer'>
										<X size={12} />
									</button>
								</span>
							)}
							{searchQuery && (
								<span className='inline-flex items-center gap-1.5 rounded-full bg-[#0b1220] text-white text-xs px-3 py-1'>
									&ldquo;{searchQuery}&rdquo;
									<button onClick={() => setSearchQuery("")} className='opacity-75 hover:opacity-100 cursor-pointer'>
										<X size={12} />
									</button>
								</span>
							)}
						</div>
					)}

					{/* Grid */}
					{loading ? (
						<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'>
							{[...Array(6)].map((_, i) => (
								<div key={i} className='rounded-xl border border-slate-200 bg-white overflow-hidden'>
									<div className='h-44 bg-slate-100 animate-pulse' />
									<div className='p-4 space-y-3'>
										<div className='h-3 w-1/3 bg-slate-100 rounded animate-pulse' />
										<div className='h-4 w-3/4 bg-slate-100 rounded animate-pulse' />
										<div className='h-3 w-full bg-slate-100 rounded animate-pulse' />
										<div className='h-6 w-1/3 bg-slate-100 rounded animate-pulse' />
									</div>
								</div>
							))}
						</div>
					) : products.length === 0 ? (
						<div className='rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center'>
							<Package size={44} className='mx-auto mb-3 text-slate-300' />
							<h3 className='text-base font-semibold text-slate-900 mb-1'>
								No products found
							</h3>
							<p className='text-sm text-slate-500 mb-5'>
								Try adjusting your category or search query.
							</p>
							{hasActiveFilters && (
								<Button
									onClick={clearFilters}
									className='bg-[#0b1220] hover:bg-slate-800 text-white'>
									Clear Filters
								</Button>
							)}
						</div>
					) : (
						<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'>
							{products.map((product) => (
								<ProductCard key={product._id} product={product} />
							))}
						</div>
					)}
				</div>
			</section>

			{/* Custom Service CTA */}
			<section className='max-w-7xl mx-auto px-4 md:px-8 pb-14 pt-4'>
				<div className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-8 md:p-10 shadow-lg'>
					<div className='pointer-events-none absolute -top-20 right-0 w-80 h-80 rounded-full bg-orange-500/20 blur-3xl' />
					<div className='relative flex flex-col md:flex-row md:items-center justify-between gap-6'>
						<div className='max-w-xl'>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
								Custom Solutions
							</p>
							<h2 className='text-2xl md:text-3xl font-semibold tracking-tight'>
								Need a custom script or web application?
							</h2>
							<p className='mt-2 text-sm text-slate-400'>
								Our engineering team builds bespoke tools, automations, and full-stack platforms tailored to your requirements.
							</p>
						</div>
						<Link href='/contact' className='shrink-0'>
							<Button className='bg-orange-600 hover:bg-orange-700 text-white px-6 h-11 font-medium gap-2 cursor-pointer'>
								Request Custom Service
								<ArrowRight size={16} />
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* Mobile Category Drawer */}
			{showMobileFilters && (
				<div className='fixed inset-0 z-[60] lg:hidden'>
					<div
						className='absolute inset-0 bg-black/40'
						onClick={() => setShowMobileFilters(false)}
					/>
					<div className='absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white p-5 overflow-y-auto'>
						<div className='flex items-center justify-between mb-5'>
							<h2 className='font-semibold text-slate-900'>Categories</h2>
							<button onClick={() => setShowMobileFilters(false)} className='cursor-pointer'>
								<X size={18} />
							</button>
						</div>
						{FilterSidebar}
					</div>
				</div>
			)}
		</div>
	);
}

function ProductCard({ product }: { product: Product }) {
	const discount =
		product.comparePrice && product.comparePrice > product.price
			? Math.round(
					((product.comparePrice - product.price) / product.comparePrice) * 100
			  )
			: 0;

	return (
		<Link href={`/shop/${product.slug}`} className='group'>
			<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
				<div className='relative h-44 bg-slate-100 overflow-hidden'>
					{product.thumbnail ? (
						<img
							src={product.thumbnail}
							alt={product.title}
							className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
						/>
					) : (
						<div className='w-full h-full flex items-center justify-center'>
							<Package size={40} className='text-slate-300' />
						</div>
					)}

					<div className='absolute top-3 left-3 flex flex-wrap gap-1.5'>
						{discount > 0 && (
							<span className='rounded-full bg-rose-500 text-white text-[11px] font-semibold px-2.5 py-0.5 shadow'>
								-{discount}%
							</span>
						)}
						{product.isBestseller && (
							<span className='rounded-full bg-orange-500 text-white text-[11px] font-semibold px-2.5 py-0.5 shadow inline-flex items-center gap-1'>
								<TrendingUp size={10} />
								Bestseller
							</span>
						)}
						{product.isFeatured && (
							<span className='rounded-full bg-[#0b1220]/90 text-white text-[11px] font-semibold px-2.5 py-0.5 shadow inline-flex items-center gap-1'>
								<Star size={10} className='text-orange-400' fill='currentColor' />
								Featured
							</span>
						)}
					</div>
				</div>

				<div className='p-4 flex-1 flex flex-col'>
					<p className='text-[11px] font-semibold uppercase tracking-wide text-orange-600'>
						{product.category}
					</p>
					<h3 className='mt-1 font-semibold text-slate-900 text-base line-clamp-2 leading-snug group-hover:text-orange-600 transition-colors'>
						{product.title}
					</h3>
					<p className='mt-1.5 text-xs text-slate-500 line-clamp-2'>
						{product.shortDescription || product.description?.replace(/<[^>]*>?/gm, "")}
					</p>

					<div className='mt-3 flex items-center gap-3 text-xs text-slate-500'>
						<span className='inline-flex items-center gap-1 font-medium text-slate-700'>
							<Star size={13} className='text-amber-400 fill-amber-400' />
							{product.rating?.average?.toFixed(1) || "0.0"}
							<span className='text-slate-400 font-normal'>
								({product.rating?.count || 0})
							</span>
						</span>
						<span className='text-slate-300'>•</span>
						<span>{product.salesCount || 0} sold</span>
					</div>

					<div className='mt-auto pt-4 mt-4 border-t border-slate-100 flex items-center justify-between'>
						<div className='flex items-baseline gap-2'>
							<span className='text-xl font-semibold text-slate-900'>
								{product.currency} {Number(product.price || 0).toLocaleString()}
							</span>
							{product.comparePrice && product.comparePrice > product.price && (
								<span className='text-xs text-slate-400 line-through'>
									{product.currency} {Number(product.comparePrice).toLocaleString()}
								</span>
							)}
						</div>
						<span className='inline-flex items-center gap-1 text-xs font-semibold text-orange-600 group-hover:translate-x-0.5 transition-transform'>
							View <ShoppingCart size={13} />
						</span>
					</div>
				</div>
			</article>
		</Link>
	);
}
