"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
	Plus,
	Pencil,
	Trash2,
	FileText,
	Calendar,
	CheckCircle,
	Clock,
	Search,
	Eye,
	ExternalLink,
	X,
} from "lucide-react";
import { userContext } from "@/context/userContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { blogService } from "@/services/blogService";
import {
	DashboardShell,
	StatCard,
	StatusBadge,
	EmptyState,
	TableCard,
	thCls,
	tdCls,
} from "@/components/dashboard-ui";

const STATUS_TABS = [
	{ key: "all", label: "All" },
	{ key: "published", label: "Published" },
	{ key: "pending", label: "Pending" },
	{ key: "draft", label: "Draft" },
	{ key: "rejected", label: "Rejected" },
] as const;

export default function UserBlogsPage() {
	const { user } = userContext();
	const router = useRouter();
	const [blogs, setBlogs] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [filterStatus, setFilterStatus] = useState("all");

	const fetchBlogs = async () => {
		if (!user) return;
		try {
			const allBlogs = await blogService.getBlogs();
			// Filter blogs for current user
			const userBlogs = allBlogs.filter(
				(b) =>
					b.author === user._id ||
					b.author?._id === user._id ||
					b.author?.email === user.email ||
					b.userId === user._id,
			);
			setBlogs(userBlogs);
		} catch (error) {
			console.error("Failed to fetch blogs:", error);
			toast.error("Failed to load blogs");
		} finally {
			setLoading(false);
		}
	};

	const updateBlogStatus = async (
		blogId: string,
		newStatus: "draft" | "published" | "rejected" | "pending",
	) => {
		try {
			const isAdmin = user?.role === "admin";
			let finalStatus: typeof newStatus = newStatus;

			if (!isAdmin && newStatus === "published") {
				finalStatus = "pending";
				toast.info("Blog submitted for admin review");
			}

			const { ref, update } = await import("firebase/database");
			const { db } = await import("@/lib/firebase");
			await update(ref(db, `blogs/${blogId}`), {
				status: finalStatus,
				updatedAt: new Date().toISOString(),
			});

			// Update the blog in state
			setBlogs((prev) =>
				prev.map((blog) =>
					blog._id === blogId
						? {
								...blog,
								status: finalStatus,
								updatedAt: new Date().toISOString(),
							}
						: blog,
				),
			);
			if (finalStatus === newStatus) {
				toast.success(`Blog status updated to ${finalStatus}`);
			}
		} catch (error: any) {
			toast.error("Failed to update status");
		}
	};

	const filteredBlogs = blogs.filter((blog) => {
		const matchesSearch =
			blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			blog.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
			blog.seo?.metaDescription
				?.toLowerCase()
				.includes(searchTerm.toLowerCase());

		const matchesStatus =
			filterStatus === "all" || blog.status === filterStatus;

		return matchesSearch && matchesStatus;
	});

	useEffect(() => {
		fetchBlogs();
	}, [user?._id]);

	const handleDelete = async (id: string) => {
		if (!confirm("Are you sure you want to delete this blog?")) return;
		try {
			await blogService.deleteBlog(id);
			toast.success("Blog deleted successfully");
			setBlogs(blogs.filter((blog) => blog._id !== id));
		} catch (error) {
			toast.error("An error occurred");
		}
	};

	const formatDate = (dateString: string) => {
		if (!dateString) return "N/A";
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const getExcerpt = (blog: any) => {
		const raw =
			blog.seo?.metaDescription ||
			(blog.content || "").replace(/<[^>]*>?/gm, "");
		return raw.length > 75 ? `${raw.substring(0, 75)}...` : raw;
	};

	const totalCount = blogs.length;
	const publishedCount = blogs.filter((b) => b.status === "published").length;
	const pendingCount = blogs.filter((b) => b.status === "pending").length;
	const totalViews = blogs.reduce(
		(sum, b) => sum + (Number(b.views) || 0),
		0,
	);

	const statusCounts: Record<string, number> = {
		all: totalCount,
		published: publishedCount,
		pending: pendingCount,
		draft: blogs.filter((b) => b.status === "draft").length,
		rejected: blogs.filter((b) => b.status === "rejected").length,
	};

	return (
		<DashboardShell
			role='user'
			title='My Blogs'
			breadcrumb={["Dashboard", "My Blogs"]}
			description='Manage your stories, drafts, and publication status'
			actions={
				<Link href='/dashboard/add-blog'>
					<Button className='bg-orange-500 hover:bg-orange-600 text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors'>
						<Plus size={16} className='mr-1.5' />
						New Blog
					</Button>
				</Link>
			}>
			{/* Stat Cards */}
			<div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
				<StatCard
					label='Total Blogs'
					value={totalCount}
					icon={FileText}
					tone='indigo'
					hint='All authored posts'
				/>
				<StatCard
					label='Published'
					value={publishedCount}
					icon={CheckCircle}
					tone='emerald'
					hint='Live on marketplace'
				/>
				<StatCard
					label='Pending Review'
					value={pendingCount}
					icon={Clock}
					tone='amber'
					hint='Awaiting approval'
				/>
				<StatCard
					label='Total Views'
					value={totalViews.toLocaleString()}
					icon={Eye}
					tone='sky'
					hint='Across all articles'
				/>
			</div>

			{/* Search & Status Tabs Toolbar */}
			<div className='rounded-xl border border-slate-200 bg-white p-4 shadow-sm mb-5'>
				<div className='flex flex-col lg:flex-row lg:items-center justify-between gap-4'>
					{/* Status Tabs */}
					<div className='flex flex-wrap items-center gap-1.5'>
						{STATUS_TABS.map((tab) => {
							const active = filterStatus === tab.key;
							return (
								<button
									key={tab.key}
									type='button'
									onClick={() => setFilterStatus(tab.key)}
									className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
										active
											? "bg-orange-500 text-white shadow-sm"
											: "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
									}`}>
									<span>{tab.label}</span>
									<span
										className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
											active
												? "bg-white/20 text-white"
												: "bg-slate-200/80 text-slate-600"
										}`}>
										{statusCounts[tab.key] ?? 0}
									</span>
								</button>
							);
						})}
					</div>

					{/* Search Input */}
					<div className='relative w-full lg:w-72'>
						<Search
							size={16}
							className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
						/>
						<input
							type='text'
							placeholder='Search blogs by title or content...'
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className='w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-8 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all'
						/>
						{searchTerm && (
							<button
								type='button'
								onClick={() => setSearchTerm("")}
								className='absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600'
								aria-label='Clear search'>
								<X size={14} />
							</button>
						)}
					</div>
				</div>
			</div>

			{/* Loading Skeleton */}
			{loading ? (
				<TableCard>
					<div className='divide-y divide-slate-100 p-4 space-y-3'>
						{[...Array(5)].map((_, idx) => (
							<div
								key={idx}
								className='flex items-center justify-between gap-4 pt-3 first:pt-0 animate-pulse'>
								<div className='flex items-center gap-3 flex-1 min-w-0'>
									<div className='w-12 h-12 rounded-lg bg-slate-200 shrink-0' />
									<div className='space-y-2 flex-1'>
										<div className='h-4 w-48 bg-slate-200 rounded' />
										<div className='h-3 w-72 max-w-full bg-slate-100 rounded' />
									</div>
								</div>
								<div className='hidden md:block h-5 w-20 bg-slate-100 rounded-full' />
								<div className='hidden md:block h-5 w-20 bg-slate-100 rounded-full' />
								<div className='hidden md:block h-8 w-28 bg-slate-100 rounded-lg' />
							</div>
						))}
					</div>
				</TableCard>
			) : filteredBlogs.length === 0 ? (
				<TableCard>
					<EmptyState
						icon={FileText}
						title='No blogs found'
						text={
							searchTerm || filterStatus !== "all"
								? "Try adjusting your search query or status filter."
								: "Get started by writing your first blog post."
						}
					/>
					{!searchTerm && filterStatus === "all" && (
						<div className='pb-10 flex justify-center'>
							<Button
								onClick={() =>
									router.push("/dashboard/add-blog")
								}
								className='bg-orange-500 hover:bg-orange-600 text-white rounded-lg px-4 py-2 text-sm font-medium'>
								<Plus size={16} className='mr-1.5' />
								Create Your First Blog
							</Button>
						</div>
					)}
				</TableCard>
			) : (
				<>
					{/* Desktop Dense Table */}
					<div className='hidden md:block'>
						<TableCard>
							<div className='overflow-x-auto'>
								<table className='w-full'>
									<thead className='border-b border-slate-200'>
										<tr>
											<th className={thCls}>Blog</th>
											<th className={thCls}>Category</th>
											<th className={thCls}>Status</th>
											<th className={thCls}>
												Views / Date
											</th>
											<th
												className={`${thCls} text-right`}>
												Actions
											</th>
										</tr>
									</thead>
									<tbody className='divide-y divide-slate-100'>
										{filteredBlogs.map((blog: any) => (
											<tr
												key={blog._id}
												className='hover:bg-slate-50/70 transition-colors'>
												{/* Thumbnail + Title */}
												<td className={tdCls}>
													<div className='flex items-center gap-3'>
														{blog.image ? (
															<img
																src={blog.image}
																alt={blog.title}
																className='w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0'
															/>
														) : (
															<div className='w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0'>
																<FileText
																	className='text-slate-400'
																	size={18}
																/>
															</div>
														)}
														<div className='min-w-0 max-w-xs lg:max-w-sm'>
															<p className='font-medium text-slate-900 truncate'>
																{blog.title}
															</p>
															<p className='text-xs text-slate-500 truncate mt-0.5'>
																{getExcerpt(
																	blog,
																)}
															</p>
														</div>
													</div>
												</td>

												{/* Category */}
												<td className={tdCls}>
													<span className='inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 capitalize'>
														{blog.category ||
															"General"}
													</span>
												</td>

												{/* Status + Inline Status Selector */}
												<td className={tdCls}>
													<div className='flex items-center gap-2'>
														<StatusBadge
															status={blog.status}
														/>
														<select
															aria-label={`Change status for ${blog.title}`}
															value={blog.status}
															onChange={(e) =>
																updateBlogStatus(
																	blog._id,
																	e.target
																		.value as
																		| "draft"
																		| "published"
																		| "rejected",
																)
															}
															className='text-xs border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-600 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500'>
															<option value='draft'>
																Draft
															</option>
															<option value='published'>
																Published
															</option>
															<option value='rejected'>
																Rejected
															</option>
														</select>
													</div>
												</td>

												{/* Views / Date */}
												<td className={tdCls}>
													<div className='text-xs space-y-1'>
														<div className='flex items-center gap-1.5 font-medium text-slate-700'>
															<Eye
																size={13}
																className='text-slate-400'
															/>
															<span>
																{(
																	Number(
																		blog.views,
																	) || 0
																).toLocaleString()}{" "}
																views
															</span>
														</div>
														<div className='flex items-center gap-1.5 text-slate-500'>
															<Calendar
																size={12}
																className='text-slate-400'
															/>
															<span>
																{formatDate(
																	blog.createdAt,
																)}
															</span>
														</div>
													</div>
												</td>

												{/* Actions */}
												<td
													className={`${tdCls} text-right`}>
													<div className='inline-flex items-center justify-end gap-1.5'>
														<Link
															href={`/blogs/${blog.slug || blog._id}`}
															target='_blank'
															title='View blog'>
															<Button
																variant='outline'
																size='sm'
																className='h-8 px-2.5 border-slate-200 text-slate-600 hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50'>
																<ExternalLink
																	size={13}
																	className='mr-1'
																/>
																View
															</Button>
														</Link>
														<Link
															href={`/dashboard/add-blog?id=${blog._id}`}
															title='Edit blog'>
															<Button
																variant='outline'
																size='sm'
																className='h-8 px-2.5 border-slate-200 text-slate-700 hover:bg-slate-50'>
																<Pencil
																	size={13}
																	className='mr-1'
																/>
																Edit
															</Button>
														</Link>
														<Button
															variant='outline'
															size='sm'
															title='Delete blog'
															onClick={() =>
																handleDelete(
																	blog._id,
																)
															}
															className='h-8 px-2.5 border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200'>
															<Trash2
																size={13}
																className='mr-1'
															/>
															Delete
														</Button>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</TableCard>
					</div>

					{/* Mobile Card View */}
					<div className='md:hidden space-y-3'>
						{filteredBlogs.map((blog: any) => (
							<div
								key={blog._id}
								className='rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3'>
								<div className='flex items-start gap-3'>
									{blog.image ? (
										<img
											src={blog.image}
											alt={blog.title}
											className='w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0'
										/>
									) : (
										<div className='w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0'>
											<FileText
												className='text-slate-400'
												size={18}
											/>
										</div>
									)}
									<div className='min-w-0 flex-1'>
										<div className='flex items-start justify-between gap-2'>
											<h3 className='text-sm font-semibold text-slate-900 line-clamp-1'>
												{blog.title}
											</h3>
											<StatusBadge status={blog.status} />
										</div>
										<p className='text-xs text-slate-500 line-clamp-2 mt-1'>
											{getExcerpt(blog)}
										</p>
										<div className='flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500'>
											<span className='rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700 capitalize'>
												{blog.category || "General"}
											</span>
											<span className='inline-flex items-center gap-1'>
												<Eye size={12} />
												{(
													Number(blog.views) || 0
												).toLocaleString()}
											</span>
											<span className='inline-flex items-center gap-1'>
												<Calendar size={12} />
												{formatDate(blog.createdAt)}
											</span>
										</div>
									</div>
								</div>

								<div className='pt-3 border-t border-slate-100 flex flex-col gap-2'>
									<select
										aria-label={`Change status for ${blog.title}`}
										value={blog.status}
										onChange={(e) =>
											updateBlogStatus(
												blog._id,
												e.target.value as
													| "draft"
													| "published"
													| "rejected",
											)
										}
										className='w-full text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50 text-slate-700 focus:border-orange-500 focus:outline-none'>
										<option value='draft'>
											Set as Draft
										</option>
										<option value='published'>
											Set as Published
										</option>
										<option value='rejected'>
											Set as Rejected
										</option>
									</select>

									<div className='grid grid-cols-3 gap-2'>
										<Link
											href={`/blogs/${blog.slug || blog._id}`}
											target='_blank'>
											<Button
												variant='outline'
												size='sm'
												className='w-full h-8 text-xs border-slate-200 text-slate-700'>
												<ExternalLink
													size={12}
													className='mr-1'
												/>
												View
											</Button>
										</Link>
										<Link
											href={`/dashboard/add-blog?id=${blog._id}`}>
											<Button
												variant='outline'
												size='sm'
												className='w-full h-8 text-xs border-slate-200 text-slate-700'>
												<Pencil
													size={12}
													className='mr-1'
												/>
												Edit
											</Button>
										</Link>
										<Button
											variant='outline'
											size='sm'
											onClick={() =>
												handleDelete(blog._id)
											}
											className='w-full h-8 text-xs border-slate-200 text-rose-600 hover:bg-rose-50'>
											<Trash2
												size={12}
												className='mr-1'
											/>
											Delete
										</Button>
									</div>
								</div>
							</div>
						))}
					</div>
				</>
			)}
		</DashboardShell>
	);
}
