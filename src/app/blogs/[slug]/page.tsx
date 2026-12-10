"use client";

import { useState, useEffect } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
	Calendar,
	User,
	Clock,
	ChevronRight,
	ArrowLeft,
	ArrowRight,
	Image as ImageIcon,
	BookCheck,
	Loader2,
	Eye,
	Share2,
	Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { blogService } from "@/services/blogService";
import { userContext } from "@/context/userContext";
import { toast } from "sonner";
import DOMPurify from "dompurify";

export default function BlogPostPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { user } = userContext();
	const [blog, setBlog] = useState<any>(null);
	const [latestBlogs, setLatestBlogs] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [notAllowed, setNotAllowed] = useState(false);

	useEffect(() => {
		(async () => {
			const { slug } = await params;
			const blogData = await blogService.getBlog(slug);

			if (!blogData) {
				notFound();
				return;
			}

			const isAdmin = user?.role === "admin";
			const isAuthor =
				blogData.author?._id === user?._id ||
				blogData.author === user?._id ||
				blogData.author?.email === user?.email;

			if (blogData.status !== "published" && !isAdmin && !isAuthor) {
				setNotAllowed(true);
				setLoading(false);
				return;
			}

			blogService
				.updateBlog(blogData._id, {
					views: (blogData.views || 0) + 1,
				})
				.catch((e) => console.error("Failed to increment views", e));

			setBlog(blogData);

			const allBlogs = await blogService.getBlogs();
			const latest = allBlogs
				.filter((b: any) => b._id !== blogData._id && b.status === "published")
				.slice(0, 3);
			setLatestBlogs(latest);
			setLoading(false);
		})();
	}, []);

	const handleShare = () => {
		try {
			navigator.clipboard.writeText(window.location.href);
			toast.success("Article link copied to clipboard");
		} catch {
			toast.error("Failed to copy link");
		}
	};

	if (loading) {
		return (
			<div className='min-h-[75vh] bg-[#fdf8f1] flex items-center justify-center'>
				<Loader2 className='animate-spin w-9 h-9 text-orange-500' />
			</div>
		);
	}

	if (notAllowed || !blog) {
		return (
			<div className='min-h-[75vh] bg-[#fdf8f1] flex flex-col items-center justify-center py-20 px-4'>
				<div className='bg-white border border-slate-200 rounded-2xl p-8 max-w-md text-center shadow-sm'>
					<BookCheck size={44} className='mx-auto text-orange-500 mb-3' />
					<h1 className='text-xl font-bold text-slate-900 mb-2'>
						{notAllowed ? "Not Yet Published" : "Blog Not Found"}
					</h1>
					<p className='text-sm text-slate-600 mb-6'>
						{notAllowed
							? "This article is currently under review and not available to the public."
							: "The blog you are looking for does not exist."}
					</p>
					<Link href='/blogs'>
						<Button className='bg-[#0b1220] hover:bg-slate-800 text-white rounded-xl'>
							Back to Blogs
						</Button>
					</Link>
				</div>
			</div>
		);
	}

	const wordCount = (blog.content || "")
		.replace(/<[^>]*>?/gm, "")
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;
	const readTime = Math.max(1, Math.ceil(wordCount / 200));
	const isUnpublished = blog.status !== "published";
	const tags: string[] = Array.isArray(blog.tags)
		? blog.tags
		: typeof blog.seo?.keywords === "string"
		? blog.seo.keywords
				.split(",")
				.map((s: string) => s.trim())
				.filter(Boolean)
		: [];

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-16'>
			{isUnpublished && (
				<div className='bg-amber-500 text-amber-950 text-center py-2 text-xs font-bold uppercase tracking-wider px-4'>
					Preview Mode — This post is in &ldquo;{blog.status}&rdquo; status and not visible to the public
				</div>
			)}

			{/* Dark Navy Article Header */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='relative max-w-4xl mx-auto px-4 md:px-6 py-7 md:py-10'>
					<div className='flex flex-wrap items-center justify-between gap-3 mb-5'>
						<nav className='flex items-center gap-1.5 text-xs text-slate-400 flex-wrap'>
							<Link href='/' className='hover:text-white transition-colors'>
								Home
							</Link>
							<ChevronRight size={13} className='text-slate-600' />
							<Link href='/blogs' className='hover:text-white transition-colors'>
								Blogs
							</Link>
							<ChevronRight size={13} className='text-slate-600' />
							<span className='text-slate-200 font-medium truncate max-w-[200px] sm:max-w-sm'>
								{blog.title}
							</span>
						</nav>

						<Link
							href='/blogs'
							className='inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 transition-colors'>
							<ArrowLeft size={13} />
							All Articles
						</Link>
					</div>

					<div className='flex flex-wrap items-center gap-2 mb-3'>
						<span className='rounded-md bg-orange-500/20 border border-orange-500/30 px-2.5 py-1 text-xs font-semibold text-orange-300'>
							{blog.category || "General"}
						</span>
						<span className='rounded-md bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-slate-300 inline-flex items-center gap-1'>
							<Clock size={12} /> {readTime} min read
						</span>
						{blog.views > 0 && (
							<span className='rounded-md bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-slate-300 inline-flex items-center gap-1'>
								<Eye size={12} /> {blog.views} views
							</span>
						)}
					</div>

					<h1 className='text-2xl sm:text-4xl md:text-[42px] font-bold tracking-tight leading-tight text-white'>
						{blog.title}
					</h1>

					<div className='mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4'>
						<Link
							href={blog.author?._id ? `/profile/${blog.author._id}` : "/blogs"}
							className='flex items-center gap-3 group'>
							<div className='w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center overflow-hidden relative font-semibold text-sm border border-white/20'>
								{blog.author?.avatar ? (
									<Image
										src={blog.author.avatar}
										alt={blog.author.name || "Author"}
										fill
										className='object-cover'
									/>
								) : (
									blog.author?.name?.charAt(0).toUpperCase() || "A"
								)}
							</div>
							<div>
								<p className='text-sm font-semibold text-white group-hover:text-orange-300 transition-colors'>
									{blog.author?.name || "Deelzo Team"}
								</p>
								<p className='text-xs text-slate-400 flex items-center gap-1'>
									<Calendar size={11} />
									{new Date(blog.createdAt).toLocaleDateString("en-US", {
										year: "numeric",
										month: "long",
										day: "numeric",
									})}
								</p>
							</div>
						</Link>

						<button
							type='button'
							onClick={handleShare}
							className='inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer'>
							<Share2 size={13} />
							Share
						</button>
					</div>
				</div>
			</section>

			{/* Article Body */}
			<article className='max-w-4xl mx-auto px-4 md:px-6 pt-8'>
				{blog.image && (
					<div className='relative w-full aspect-video rounded-2xl overflow-hidden mb-8 border border-slate-200 shadow-lg bg-white'>
						<Image
							src={blog.image}
							alt={blog.title}
							fill
							className='object-cover'
							priority
						/>
					</div>
				)}

				<div
					className='prose prose-base md:prose-lg prose-slate max-w-none
					prose-headings:font-bold prose-headings:text-[#0b1220]
					prose-p:text-slate-700 prose-p:leading-relaxed
					prose-a:text-orange-600 prose-a:no-underline hover:prose-a:underline
					prose-img:rounded-xl prose-img:shadow-md
					prose-blockquote:border-l-4 prose-blockquote:border-orange-500 prose-blockquote:bg-[#fdf8f1] prose-blockquote:px-5 prose-blockquote:py-3 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
					bg-white p-6 sm:p-10 rounded-2xl shadow-sm border border-slate-200'
					style={{ overflowWrap: "break-word", wordBreak: "break-word" }}
					dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content || "") }}
				/>

				{tags.length > 0 && (
					<div className='mt-6 flex flex-wrap items-center gap-2'>
						<Tag size={14} className='text-slate-400' />
						{tags.map((t) => (
							<span
								key={t}
								className='rounded-md bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600'>
								{t}
							</span>
						))}
					</div>
				)}

				{/* Author Card */}
				<div className='mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs'>
					<div className='flex items-center gap-3.5'>
						<div className='w-12 h-12 rounded-full bg-[#0b1220] text-white flex items-center justify-center overflow-hidden relative font-semibold shrink-0'>
							{blog.author?.avatar ? (
								<Image
									src={blog.author.avatar}
									alt={blog.author.name || "Author"}
									fill
									className='object-cover'
								/>
							) : (
								blog.author?.name?.charAt(0).toUpperCase() || <User size={18} />
							)}
						</div>
						<div>
							<p className='text-[11px] font-semibold uppercase tracking-wider text-orange-600'>
								Written By
							</p>
							<p className='text-base font-bold text-[#0b1220]'>
								{blog.author?.name || "Deelzo Editorial"}
							</p>
						</div>
					</div>
					{blog.author?._id && (
						<Link href={`/profile/${blog.author._id}`}>
							<Button variant='outline' size='sm' className='gap-1.5 cursor-pointer'>
								View Author Profile <ArrowRight size={14} />
							</Button>
						</Link>
					)}
				</div>
			</article>

			{/* Latest Posts */}
			{latestBlogs.length > 0 && (
				<section className='max-w-7xl mx-auto px-4 md:px-8 mt-14 pt-10 border-t border-slate-200/80'>
					<div className='flex items-end justify-between gap-4 mb-6'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1'>
								Keep Reading
							</p>
							<h2 className='text-2xl font-bold text-[#0b1220]'>Latest Articles</h2>
						</div>
						<Link
							href='/blogs'
							className='inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700'>
							View All <ArrowRight size={15} />
						</Link>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
						{latestBlogs.map((latestBlog: any) => (
							<Link
								href={`/blogs/${latestBlog.slug || latestBlog._id}`}
								key={latestBlog._id}
								className='group'>
								<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
									<div className='relative h-44 w-full overflow-hidden bg-slate-100'>
										{latestBlog.image ? (
											<Image
												src={latestBlog.image}
												alt={latestBlog.title}
												fill
												className='object-cover transition-transform duration-500 group-hover:scale-105'
											/>
										) : (
											<div className='flex items-center justify-center h-full text-slate-300'>
												<ImageIcon size={32} />
											</div>
										)}
										<span className='absolute top-3 left-3 rounded-md bg-[#0b1220]/85 text-white text-[11px] font-medium px-2.5 py-0.5'>
											{latestBlog.category || "General"}
										</span>
									</div>

									<div className='p-5 flex-1 flex flex-col'>
										<div className='flex items-center gap-3 text-xs text-slate-500 mb-2'>
											<span className='inline-flex items-center gap-1'>
												<Calendar size={12} />
												{new Date(latestBlog.createdAt).toLocaleDateString()}
											</span>
											<span className='inline-flex items-center gap-1'>
												<Clock size={12} />
												{Math.max(
													1,
													Math.ceil(
														(latestBlog.content || "").split(/\s+/).length / 200
													)
												)}{" "}
												min
											</span>
										</div>

										<h3 className='text-base font-bold text-[#0b1220] mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors'>
											{latestBlog.title}
										</h3>

										<p className='text-slate-600 mb-4 line-clamp-2 text-sm flex-1'>
											{latestBlog.seo?.metaDescription ||
												(latestBlog.content || "")
													.replace(/<[^>]*>/g, "")
													.substring(0, 110) + "..."}
										</p>

										<span className='inline-flex items-center gap-1 text-xs font-semibold text-orange-600 mt-auto'>
											Read Article <ArrowRight size={13} />
										</span>
									</div>
								</article>
							</Link>
						))}
					</div>
				</section>
			)}
		</div>
	);
}
