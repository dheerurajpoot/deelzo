"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
	Search,
	TrendingUp,
	Eye,
	MapPin,
	Star,
	X,
	ChevronLeft,
	ChevronRight,
	SlidersHorizontal,
	ShieldCheck,
	BadgeCheck,
	Headphones,
	Users,
	Clock,
	Inbox,
} from "lucide-react";
import { listingService } from "@/services/listingService";

const categories = [
	"All",
	"Website",
	"YouTube Channel",
	"Facebook Page",
	"Instagram Page",
	"TikTok Account",
	"Twitter Account",
	"Play Console",
	"AdSense Dashboard",
	"Shopify Store",
	"Dropshipping Store",
	"SaaS",
	"Mobile App",
	"Other",
];

const SORTS = [
	{ v: "newest", l: "Newest" },
	{ v: "price-asc", l: "Price: low to high" },
	{ v: "price-desc", l: "Price: high to low" },
	{ v: "revenue", l: "Highest revenue" },
	{ v: "views", l: "Most viewed" },
];

const PRICE_RANGES = [
	{ l: "Any price", min: 0, max: Infinity },
	{ l: "Under $500", min: 0, max: 500 },
	{ l: "$500 – $2,000", min: 500, max: 2000 },
	{ l: "$2,000 – $10,000", min: 2000, max: 10000 },
	{ l: "$10,000+", min: 10000, max: Infinity },
];

const fmt = (n: any) => Number(n || 0).toLocaleString();

export default function Marketplace() {
	const [listings, setListings] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [selectedCategory, setSelectedCategory] = useState("All");
	const [searchTerm, setSearchTerm] = useState("");
	const [sort, setSort] = useState("newest");
	const [priceIdx, setPriceIdx] = useState(0);
	const [showFilters, setShowFilters] = useState(false);
	const [page, setPage] = useState(1);

	useEffect(() => {
		const fetchListings = async () => {
			setLoading(true);
			try {
				const data = await listingService.getListings({
					category: selectedCategory === "All" ? null : selectedCategory,
					page,
					limit: 12,
					status: ["active", "sold"],
				});
				setListings(data.listings || []);
			} catch (error) {
				console.error("Failed to fetch listings:", error);
			} finally {
				setLoading(false);
			}
		};
		fetchListings();
	}, [selectedCategory, page]);

	const results = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();
		const { min, max } = PRICE_RANGES[priceIdx];
		const out = listings.filter((l) => {
			const price = Number(l.price || 0);
			const matches =
				!q ||
				l.title?.toLowerCase().includes(q) ||
				l.category?.toLowerCase().includes(q) ||
				l.description?.toLowerCase().includes(q);
			return matches && price >= min && price < max;
		});
		const by: Record<string, (a: any, b: any) => number> = {
			"price-asc": (a, b) => (a.price || 0) - (b.price || 0),
			"price-desc": (a, b) => (b.price || 0) - (a.price || 0),
			revenue: (a, b) => (b.metrics?.monthlyRevenue || 0) - (a.metrics?.monthlyRevenue || 0),
			views: (a, b) => (b.views || 0) - (a.views || 0),
			newest: (a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0),
		};
		return out.sort(by[sort]);
	}, [listings, searchTerm, priceIdx, sort]);

	const activeFilters =
		(selectedCategory !== "All" ? 1 : 0) + (priceIdx !== 0 ? 1 : 0) + (searchTerm ? 1 : 0);
	const reset = () => {
		setSelectedCategory("All");
		setPriceIdx(0);
		setSearchTerm("");
		setPage(1);
	};

	const Filters = (
		<div className='space-y-6'>
			<div>
				<h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3'>Category</h3>
				<div className='space-y-0.5'>
					{categories.map((cat) => (
						<button
							key={cat}
							onClick={() => {
								setSelectedCategory(cat);
								setPage(1);
							}}
							className={`w-full text-left rounded-md px-3 py-1.5 text-sm transition cursor-pointer ${
								selectedCategory === cat
									? "bg-slate-900 text-white font-medium"
									: "text-slate-600 hover:bg-slate-100"
							}`}>
							{cat}
						</button>
					))}
				</div>
			</div>
			<div>
				<h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3'>Price</h3>
				<div className='space-y-1'>
					{PRICE_RANGES.map((r, i) => (
						<label key={r.l} className='flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer py-1'>
							<input
								type='radio'
								name='price'
								checked={priceIdx === i}
								onChange={() => setPriceIdx(i)}
								className='accent-slate-900'
							/>
							{r.l}
						</label>
					))}
				</div>
			</div>
			{activeFilters > 0 && (
				<button onClick={reset} className='text-sm font-medium text-sky-600 hover:text-sky-700 cursor-pointer'>
					Clear all filters
				</button>
			)}
		</div>
	);

	return (
		<div className='min-h-screen bg-slate-50'>
			{/* Hero */}
			<section className='bg-slate-950 text-white'>
				<div className='max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14'>
					<p className='text-xs font-semibold uppercase tracking-widest text-sky-400 mb-3'>Deelzo Marketplace</p>
					<h1 className='text-3xl md:text-5xl font-semibold tracking-tight max-w-3xl'>
						Buy and sell verified digital businesses
					</h1>
					<p className='mt-3 text-slate-400 max-w-2xl'>
						Websites, channels, apps and stores with transparent metrics, secure escrow and expert support.
					</p>
					<div className='relative mt-6 max-w-2xl'>
						<Search className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' size={18} />
						<input
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder='Search by title, category or keyword…'
							className='w-full h-12 pl-11 pr-10 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:ring-2 focus:ring-sky-400'
						/>
						{searchTerm && (
							<button onClick={() => setSearchTerm("")} className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer'>
								<X size={16} />
							</button>
						)}
					</div>
					<div className='mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm'>
						{[
							{ i: ShieldCheck, t: "Secure escrow" },
							{ i: BadgeCheck, t: "Verified listings" },
							{ i: Headphones, t: "Expert support" },
							{ i: Users, t: "Trusted community" },
						].map((f) => (
							<div key={f.t} className='flex items-center gap-2 text-slate-300'>
								<f.i size={16} className='text-sky-400' /> {f.t}
							</div>
						))}
					</div>
				</div>
			</section>

			<div className='max-w-7xl mx-auto px-4 md:px-8 py-8 flex gap-8'>
				{/* Desktop filters */}
				<aside className='hidden lg:block w-60 shrink-0'>
					<div className='sticky top-28 rounded-xl border border-slate-200 bg-white p-5'>{Filters}</div>
				</aside>

				<div className='flex-1 min-w-0'>
					{/* Toolbar */}
					<div className='flex flex-wrap items-center justify-between gap-3 mb-5'>
						<div>
							<p className='text-sm text-slate-900 font-medium'>
								{loading ? "Loading…" : `${results.length} ${results.length === 1 ? "listing" : "listings"}`}
								{selectedCategory !== "All" && <span className='text-slate-500 font-normal'> in {selectedCategory}</span>}
							</p>
						</div>
						<div className='flex items-center gap-2'>
							<button
								onClick={() => setShowFilters(true)}
								className='lg:hidden inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 cursor-pointer'>
								<SlidersHorizontal size={14} /> Filters{activeFilters > 0 && ` (${activeFilters})`}
							</button>
							<select
								value={sort}
								onChange={(e) => setSort(e.target.value)}
								className='h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-sky-200'>
								{SORTS.map((s) => (
									<option key={s.v} value={s.v}>{s.l}</option>
								))}
							</select>
						</div>
					</div>

					{/* Active chips */}
					{activeFilters > 0 && (
						<div className='flex flex-wrap gap-2 mb-5'>
							{selectedCategory !== "All" && (
								<Chip onClear={() => setSelectedCategory("All")}>{selectedCategory}</Chip>
							)}
							{priceIdx !== 0 && <Chip onClear={() => setPriceIdx(0)}>{PRICE_RANGES[priceIdx].l}</Chip>}
							{searchTerm && <Chip onClear={() => setSearchTerm("")}>“{searchTerm}”</Chip>}
						</div>
					)}

					{loading ? (
						<div className='grid sm:grid-cols-2 xl:grid-cols-3 gap-5'>
							{[...Array(9)].map((_, i) => (
								<div key={i} className='rounded-xl border border-slate-200 bg-white overflow-hidden'>
									<div className='h-44 bg-slate-100 animate-pulse' />
									<div className='p-4 space-y-3'>
										<div className='h-4 w-3/4 bg-slate-100 rounded animate-pulse' />
										<div className='h-3 w-1/2 bg-slate-100 rounded animate-pulse' />
										<div className='h-6 w-1/3 bg-slate-100 rounded animate-pulse' />
									</div>
								</div>
							))}
						</div>
					) : results.length > 0 ? (
						<div className='grid sm:grid-cols-2 xl:grid-cols-3 gap-5'>
							{results.map((l) => (
								<ListingCard key={l._id} l={l} />
							))}
						</div>
					) : (
						<div className='rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center'>
							<Inbox className='mx-auto text-slate-300 mb-3' size={40} />
							<h3 className='font-semibold text-slate-900'>No listings found</h3>
							<p className='text-sm text-slate-500 mt-1 mb-4'>Try changing your search or filters.</p>
							{activeFilters > 0 && (
								<button onClick={reset} className='h-9 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium cursor-pointer'>
									Clear filters
								</button>
							)}
						</div>
					)}

					{/* Pagination */}
					{!loading && (listings.length > 0 || page > 1) && (
						<div className='flex items-center justify-center gap-3 mt-10'>
							<button
								onClick={() => setPage(Math.max(1, page - 1))}
								disabled={page === 1}
								className='inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'>
								<ChevronLeft size={16} /> Previous
							</button>
							<span className='text-sm text-slate-600'>Page {page}</span>
							<button
								onClick={() => setPage(page + 1)}
								disabled={listings.length < 12}
								className='inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-slate-900 text-white text-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'>
								Next <ChevronRight size={16} />
							</button>
						</div>
					)}
				</div>
			</div>

			{/* Mobile filter drawer */}
			{showFilters && (
				<div className='fixed inset-0 z-[60] lg:hidden'>
					<div className='absolute inset-0 bg-black/40' onClick={() => setShowFilters(false)} />
					<div className='absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white p-5 overflow-y-auto'>
						<div className='flex items-center justify-between mb-5'>
							<h2 className='font-semibold text-slate-900'>Filters</h2>
							<button onClick={() => setShowFilters(false)} className='cursor-pointer'><X size={18} /></button>
						</div>
						{Filters}
						<button
							onClick={() => setShowFilters(false)}
							className='mt-6 w-full h-10 rounded-lg bg-slate-900 text-white text-sm font-medium cursor-pointer'>
							Show {results.length} results
						</button>
					</div>
				</div>
			)}
		</div>
	);
}

function Chip({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
	return (
		<span className='inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-white text-xs px-3 py-1'>
			{children}
			<button onClick={onClear} className='opacity-70 hover:opacity-100 cursor-pointer'><X size={12} /></button>
		</span>
	);
}

function ListingCard({ l }: { l: any }) {
	const img = l.thumbnail || l.images?.[0];
	const m = l.metrics || {};
	const sold = l.status === "sold";
	const multiple =
		m.monthlyRevenue > 0 && l.price ? (l.price / (m.monthlyRevenue * 12)).toFixed(1) : null;
	return (
		<Link href={`/marketplace/${l.slug || l._id}`} className='group'>
			<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden transition hover:shadow-lg hover:border-slate-300 hover:-translate-y-0.5'>
				<div className='relative h-44 bg-slate-100 overflow-hidden'>
					{img ? (
						<img src={img} alt={l.title} className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105' />
					) : (
						<div className='w-full h-full flex items-center justify-center'>
							<TrendingUp className='text-slate-300' size={36} />
						</div>
					)}
					<div className='absolute top-3 left-3 flex gap-2'>
						{l.featured && (
							<span className='inline-flex items-center gap-1 rounded-full bg-amber-500 text-white text-[11px] font-medium px-2 py-0.5'>
								<Star size={10} fill='currentColor' /> Featured
							</span>
						)}
					</div>
					<span className={`absolute top-3 right-3 rounded-full text-[11px] font-medium px-2 py-0.5 capitalize text-white ${sold ? "bg-rose-500" : "bg-emerald-500"}`}>
						{sold ? "Sold" : "Available"}
					</span>
				</div>
				<div className='p-4 flex-1 flex flex-col'>
					<p className='text-[11px] font-medium uppercase tracking-wide text-sky-600'>{l.category}</p>
					<h3 className='mt-1 font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-sky-700 transition-colors'>
						{l.title}
					</h3>
					<div className='mt-3 grid grid-cols-2 gap-2 text-center'>
						<Metric label='Revenue/mo' value={m.monthlyRevenue != null ? `$${fmt(m.monthlyRevenue)}` : "—"} />
						<Metric label='Traffic/mo' value={m.monthlyTraffic ? fmt(m.monthlyTraffic) : m.followers ? fmt(m.followers) : "—"} />
						<Metric label='Age' value={m.age ? `${m.age} mo` : "—"} />
						<Metric label='Ad Manager / ADX' value={l.details?.adManager || "—"} />
					</div>
					{l.details?.monetization && (
						<p className='mt-3 text-xs text-slate-500 line-clamp-1'>
							<span className='font-medium text-slate-600'>Monetization:</span> {l.details.monetization}
						</p>
					)}
					<div className='mt-auto pt-4 flex items-end justify-between border-t border-slate-100 mt-4'>
						<div>
							<p className='text-[11px] text-slate-500'>Asking price</p>
							<p className='text-xl font-semibold text-slate-900'>${fmt(l.price)}</p>
							{multiple && <p className='text-[11px] text-slate-500'>{multiple}x annual revenue</p>}
						</div>
						<div className='flex flex-col items-end gap-1 text-xs text-slate-500'>
							{m.country && (
								<span className='inline-flex items-center gap-1'><MapPin size={11} /> {m.country}</span>
							)}
							<span className='inline-flex items-center gap-1'><Eye size={11} /> {l.views || 0}</span>
						</div>
					</div>
				</div>
			</article>
		</Link>
	);
}

function Metric({ label, value }: { label: string; value: string }) {
	return (
		<div className='rounded-lg bg-slate-50 py-2 px-1'>
			<p className='text-[10px] text-slate-500'>{label}</p>
			<p className='text-xs font-semibold text-slate-900 truncate'>{value}</p>
		</div>
	);
}
