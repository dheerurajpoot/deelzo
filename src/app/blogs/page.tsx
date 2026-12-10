"use client";

import { useState, useEffect } from "react";
import { Search, Calendar, User, ArrowRight, Clock, Eye, BookOpen, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { blogService } from "@/services/blogService";

const CATEGORIES = [
	"All",
	"General",
	"Technology",
	"Business",
	"Lifestyle",
	"Health",
	"Travel",
	"Food",
	"Education",
];

const getReadTime = (html?: string) => {
	const words = (html || "").replace(/<[^>]*>?/gm, "").trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
};

const getExcerpt = (blog: any, len = 140) => {
	if (blog.seo?.metaDescription) return blog.seo.metaDescription;
	const text = (blog.content || "").replace(/<[^>]*>/g, "").trim();
	return text.length > len ? text.slice(0, len) + "..." : text || "Read the full article on Deelzo.";
};

export default function BlogsPage() {
	const [blogs, setBlogs] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState("All");

	const fetchBlogs = async () => {
		setLoading(true);
		try {
			const allBlogs = await blogService.getBlogs();
			let filtered = allBlogs.filter((b: any) => b.status === "published");

			if (search) {
				const s = search.toLowerCase();
				filtered = filtered.filter(
					(b: any) =>
						b.title?.toLowerCase().includes(s) ||
						b.content?.toLowerCase().includes(s) ||
						b.category?.toLowerCase().includes(s)
				);
			}

			if (category !== "All") {
				filtered = filtered.filter((b: any) => b.category === category);
			}

			setBlogs(filtered);
		} catch (error) {
			console.error("Failed to fetch blogs:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		const timeout = setTimeout(() => {
			fetchBlogs();
		}, 350);
		return () => clearTimeout(timeout);
	}, [search, category]);

	const showFeatured = !loading && category === "All" && !search.trim() && blogs.length > 0;
	const leadBlog = showFeatured ? blogs[0] : null;
	const gridBlogs = showFeatured ? blogs.slice(1) : blogs;

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-20'>
			{/* Dark Navy Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='relative max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14'>
					<p className='text-xs font-semibold uppercase tracking-widest text-orange-400 mb-2'>
						Deelzo Editorial
					</p>
					<h1 className='text-3xl md:text-5xl font-bold tracking-tight max-w-3xl'>
						Insights, guides &amp; digital growth playbooks
					</h1>
					<p className='mt-3 text-slate-400 max-w-2xl text-sm md:text-base'>
						Learn how to build, monetize, scale, and exit digital assets from experienced operators.
					</p>

					{/* Search Bar */}
					<div className='relative mt-6 max-w-xl'>
						<Search
							className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'
							size={18}
						/>
						<input
							placeholder='Search articles by topic or keyword...'
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className='w-full h-12 pl-11 pr-10 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:ring-2 focus:ring-orange-400'
						/>
						{search && (
							<button
								type='button'
								onClick={() => setSearch("")}
								className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer'>
								<X size={16} />
							</button>
						)}
					</div>
				</div>
			</section>

			{/* Category Tabs Bar */}
			<div className='bg-white border-b border-slate-200/80 sticky top-16 md:top-[72px] z-30'>
				<div className='max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-4'>
					<div className='flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0'>
						{CATEGORIES.map((cat) => {
							const active = category === cat;
							return (
								<button
									key={cat}
									type='button'
									onClick={() => setCategory(cat)}
									className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
										active
											? "bg-[#0b1220] text-white"
											: "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
									}`}>
									{cat}
								</button>
							);
						})}
					</div>
					<span className='hidden sm:inline-block text-xs text-slate-500 shrink-0'>
						{loading ? "Loading..." : `${blogs.length} ${blogs.length === 1 ? "article" : "articles"}`}
					</span>
				</div>
			</div>

			{/* Content */}
			<div className='max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-10 space-y-8'>
				{loading ? (
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
						{[...Array(6)].map((_, i) => (
							<div key={i} className='rounded-xl border border-slate-200 bg-white overflow-hidden'>
								<div className='h-44 bg-slate-100 animate-pulse' />
								<div className='p-5 space-y-3'>
									<div className='h-3 w-1/3 bg-slate-100 rounded animate-pulse' />
									<div className='h-5 w-4/5 bg-slate-100 rounded animate-pulse' />
									<div className='h-3 w-full bg-slate-100 rounded animate-pulse' />
								</div>
							</div>
						))}
					</div>
				) : blogs.length > 0 ? (
					<>
						{/* Lead Featured Article */}
						{leadBlog && (
							<Link href={`/blogs/${leadBlog.slug || leadBlog._id}`} className='group block'>
								<article className='grid md:grid-cols-12 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all hover:shadow-lg hover:border-orange-300'>
									<div className='md:col-span-6 relative min-h-[240px] md:min-h-[320px] bg-slate-100 overflow-hidden'>
										{leadBlog.image ? (
											<Image
												src={leadBlog.image}
												alt={leadBlog.title}
												fill
												className='object-cover group-hover:scale-105 transition-transform duration-500'
											/>
										) : (
											<div className='w-full h-full flex items-center justify-center'>
												<BookOpen size={40} className='text-slate-300' />
											</div>
										)}
										<span className='absolute top-3 left-3 rounded-md bg-orange-600 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 shadow'>
											Featured
										</span>
									</div>

									<div className='md:col-span-6 p-6 md:p-8 flex flex-col justify-center'>
										<div className='flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-3'>
											<span className='rounded-md bg-orange-50 text-orange-700 px-2.5 py-0.5 font-semibold'>
												{leadBlog.category || "General"}
											</span>
											<span className='inline-flex items-center gap-1'>
												<Calendar size={13} />
												{new Date(leadBlog.createdAt).toLocaleDateString()}
											</span>
											<span className='inline-flex items-center gap-1'>
												<Clock size={13} />
												{getReadTime(leadBlog.content)} min read
											</span>
										</div>

										<h2 className='text-2xl md:text-3xl font-bold text-[#0b1220] group-hover:text-orange-600 transition-colors leading-snug mb-3'>
											{leadBlog.title}
										</h2>

										<p className='text-sm md:text-base text-slate-600 line-clamp-3 leading-relaxed mb-6'>
											{getExcerpt(leadBlog, 180)}
										</p>

										<div className='flex items-center justify-between pt-4 border-t border-slate-100'>
											<span className='inline-flex items-center gap-2 text-xs font-medium text-slate-700'>
												<User size={14} className='text-slate-400' />
												{leadBlog.author?.name || "Deelzo Team"}
											</span>
											<span className='inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 group-hover:translate-x-0.5 transition-transform'>
												Read article <ArrowRight size={15} />
											</span>
										</div>
									</div>
								</article>
							</Link>
						)}

						{/* Remaining Articles Grid */}
						{gridBlogs.length > 0 && (
							<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
								{gridBlogs.map((blog) => (
									<Link
										href={`/blogs/${blog.slug || blog._id}`}
										key={blog._id}
										className='group'>
										<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
											<div className='relative h-48 w-full overflow-hidden bg-slate-100'>
												{blog.image ? (
													<Image
														src={blog.image}
														alt={blog.title}
														fill
														className='object-cover transition-transform duration-500 group-hover:scale-105'
													/>
												) : (
													<div className='flex items-center justify-center h-full text-slate-300'>
														<BookOpen size={36} />
													</div>
												)}
												<span className='absolute top-3 left-3 rounded-md bg-[#0b1220]/85 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-0.5'>
													{blog.category || "General"}
												</span>
											</div>

											<div className='p-5 flex-1 flex flex-col'>
												<div className='flex items-center gap-3 text-xs text-slate-500 mb-2.5'>
													<span className='inline-flex items-center gap-1'>
														<Calendar size={12} />
														{new Date(blog.createdAt).toLocaleDateString()}
													</span>
													<span className='inline-flex items-center gap-1'>
														<Clock size={12} />
														{getReadTime(blog.content)} min
													</span>
													{blog.views > 0 && (
														<span className='inline-flex items-center gap-1 ml-auto'>
															<Eye size={12} />
															{blog.views}
														</span>
													)}
												</div>

												<h3 className='text-lg font-bold text-[#0b1220] mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors leading-snug'>
													{blog.title}
												</h3>

												<p className='text-slate-600 mb-4 line-clamp-3 text-sm flex-1 leading-relaxed'>
													{getExcerpt(blog, 130)}
												</p>

												<div className='flex items-center justify-between pt-3.5 border-t border-slate-100 mt-auto'>
													<span className='text-xs text-slate-500 font-medium truncate'>
														By {blog.author?.name || "Admin"}
													</span>
													<span className='inline-flex items-center gap-1 text-xs font-semibold text-orange-600 group-hover:translate-x-0.5 transition-transform'>
														Read More <ArrowRight size={14} />
													</span>
												</div>
											</div>
										</article>
									</Link>
								))}
							</div>
						)}
					</>
				) : (
					<div className='rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center'>
						<Search className='w-10 h-10 text-slate-300 mx-auto mb-3' />
						<h3 className='text-lg font-semibold text-slate-900 mb-1'>
							No articles found
						</h3>
						<p className='text-sm text-slate-500 mb-4'>
							Try adjusting your search or category filter.
						</p>
						{(search || category !== "All") && (
							<button
								type='button'
								onClick={() => {
									setSearch("");
									setCategory("All");
								}}
								className='rounded-lg bg-[#0b1220] text-white px-4 py-2 text-xs font-semibold cursor-pointer'>
								Clear Filters
							</button>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
