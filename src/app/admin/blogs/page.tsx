"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle, XCircle, Plus, Pencil, Trash2, Eye, Search, FileText, Clock } from "lucide-react";
import Image from "next/image";
import { DashboardShell, StatCard, TableCard, EmptyState, StatusBadge, thCls, tdCls } from "@/components/dashboard-ui";
import { blogService } from "@/services/blogService";
import Link from "next/link";

export default function AdminBlogsPage() {
	const [blogs, setBlogs] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");

	const fetchBlogs = async () => {
		try {
            const allBlogs = await blogService.getBlogs();
			setBlogs(allBlogs);
		} catch (error) {
			console.error("Failed to fetch blogs:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchBlogs();
	}, []);

	const handleDelete = async (id: string) => {
		if (!confirm("Are you sure you want to delete this blog?")) return;
		try {
            const { ref, remove } = await import("firebase/database");
            const { db } = await import("@/lib/firebase");
            await remove(ref(db, `blogs/${id}`));
            toast.success("Blog deleted successfully");
            fetchBlogs();
		} catch (error) {
			toast.error("An error occurred");
		}
	};

	const handleStatusChange = async (id: string, status: string) => {
		try {
            const { ref, update } = await import("firebase/database");
            const { db } = await import("@/lib/firebase");
            await update(ref(db, `blogs/${id}`), { status, updatedAt: new Date().toISOString() });
            toast.success(`Blog ${status} successfully`);
            fetchBlogs();
		} catch (error) {
			toast.error("An error occurred");
		}
	};

	const count = (s: string) => blogs.filter((b) => b.status === s).length;
	const filtered = blogs.filter((b) => {
		const q = search.toLowerCase();
		const matches = !q || (b.title || "").toLowerCase().includes(q) || (b.author?.name || "").toLowerCase().includes(q);
		return matches && (statusFilter === "all" || b.status === statusFilter);
	});
	const filters = ["all", "published", "pending", "draft", "rejected"];

	return (
		<DashboardShell
			role='admin'
			title='Blogs'
			breadcrumb={["Admin", "Blogs"]}
			description='Review and manage all blog posts'
			actions={
				<Link href='/admin/add-blog'>
					<Button className='gap-2 bg-orange-500 hover:bg-orange-600 text-white'>
						<Plus size={16} /> New Blog
					</Button>
				</Link>
			}>
			<div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
				<StatCard label='Total posts' value={blogs.length} icon={FileText} tone='indigo' />
				<StatCard label='Published' value={count("published")} icon={CheckCircle} tone='emerald' />
				<StatCard label='Pending review' value={count("pending")} icon={Clock} tone='amber' />
				<StatCard label='Rejected' value={count("rejected")} icon={XCircle} tone='rose' />
			</div>

			<TableCard>
				<div className='flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between'>
					<div className='relative w-full lg:max-w-xs'>
						<Search className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4' />
						<Input placeholder='Search title or author...' value={search} onChange={(e) => setSearch(e.target.value)} className='pl-9' />
					</div>
					<div className='flex flex-wrap gap-1.5'>
						{filters.map((f) => {
							const tabCount = f === "all" ? blogs.length : count(f);
							return (
								<button
									key={f}
									onClick={() => setStatusFilter(f)}
									className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize border transition ${
										statusFilter === f ? "bg-orange-500 border-orange-500 text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
									}`}>
									<span>{f}</span>
									<span className={`rounded-full px-1.5 py-0.2 text-[10px] ${statusFilter === f ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
										{tabCount}
									</span>
								</button>
							);
						})}
					</div>
				</div>

				{loading ? (
					<div className='overflow-x-auto'>
						<table className='w-full min-w-[820px]'>
							<thead>
								<tr>
									<th className={thCls}>Post</th>
									<th className={thCls}>Author</th>
									<th className={thCls}>Category / Views</th>
									<th className={thCls}>Status</th>
									<th className={thCls}>Date</th>
									<th className={`${thCls} text-right`}>Actions</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{Array.from({ length: 5 }).map((_, i) => (
									<tr key={i} className='animate-pulse'>
										<td className={tdCls}>
											<div className='flex items-center gap-3'>
												<div className='h-12 w-16 shrink-0 rounded-md bg-slate-200/70' />
												<div className='space-y-1.5'>
													<div className='h-4 w-48 rounded bg-slate-200/70' />
													<div className='h-3 w-28 rounded bg-slate-200/70' />
												</div>
											</div>
										</td>
										<td className={tdCls}><div className='h-4 w-24 rounded bg-slate-200/70' /></td>
										<td className={tdCls}><div className='h-4 w-20 rounded bg-slate-200/70' /></td>
										<td className={tdCls}><div className='h-5 w-16 rounded-full bg-slate-200/70' /></td>
										<td className={tdCls}><div className='h-4 w-20 rounded bg-slate-200/70' /></td>
										<td className={`${tdCls} text-right`}><div className='ml-auto h-7 w-24 rounded bg-slate-200/70' /></td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : filtered.length === 0 ? (
					<EmptyState icon={FileText} title='No blogs found' text={blogs.length === 0 ? "Create your first blog post." : "Try adjusting your search or filters."} />
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full min-w-[820px]'>
							<thead>
								<tr>
									<th className={thCls}>Post</th>
									<th className={thCls}>Author</th>
									<th className={thCls}>Category / Views</th>
									<th className={thCls}>Status</th>
									<th className={thCls}>Date</th>
									<th className={`${thCls} text-right`}>Actions</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-slate-100'>
								{filtered.map((blog: any) => (
									<tr key={blog._id} className='hover:bg-orange-50/40 transition-colors'>
										<td className={tdCls}>
											<div className='flex items-center gap-3 min-w-0'>
												<div className='relative h-12 w-16 shrink-0 overflow-hidden rounded-md border border-slate-200/70 bg-slate-100 flex items-center justify-center'>
													{blog.image ? (
														<Image src={blog.image} alt={blog.title || "Blog thumbnail"} fill sizes='64px' className='object-cover' />
													) : (
														<FileText className='h-4 w-4 text-slate-400' />
													)}
												</div>
												<div className='min-w-0'>
													<p className='font-medium text-slate-900 line-clamp-2 max-w-md'>{blog.title}</p>
													{blog.slug && <p className='text-[11px] text-slate-400 truncate max-w-xs'>/{blog.slug}</p>}
												</div>
											</div>
										</td>
										<td className={tdCls}>
											<p className='font-medium text-slate-800'>{blog.author?.name || "—"}</p>
										</td>
										<td className={tdCls}>
											<span className='inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700'>
												{blog.category || "General"}
											</span>
											<p className='mt-1 flex items-center gap-1 text-[11px] text-slate-500'>
												<Eye className='h-3 w-3 text-slate-400' />
												{typeof blog.views === "number" ? blog.views.toLocaleString() : 0} views
											</p>
										</td>
										<td className={tdCls}><StatusBadge status={blog.status} /></td>
										<td className={`${tdCls} whitespace-nowrap text-xs text-slate-500`}>{blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : "—"}</td>
										<td className={`${tdCls} text-right`}>
											<div className='inline-flex items-center gap-1'>
												{blog.status === "pending" && (
													<>
														<Button size='sm' className='h-8 bg-emerald-600 hover:bg-emerald-700 text-white' onClick={() => handleStatusChange(blog._id, "published")}>
															<CheckCircle size={14} className='mr-1' /> Approve
														</Button>
														<Button size='sm' variant='destructive' className='h-8' onClick={() => handleStatusChange(blog._id, "rejected")}>
															<XCircle size={14} className='mr-1' /> Reject
														</Button>
													</>
												)}
												<Link href={`/admin/add-blog?id=${blog._id}`}>
													<Button variant='ghost' size='icon' className='h-8 w-8 text-slate-600 hover:text-orange-600 hover:bg-orange-50' title='Edit'><Pencil size={16} /></Button>
												</Link>
												<Link href={`/blogs/${blog.slug}`} target='_blank'>
													<Button variant='ghost' size='icon' className='h-8 w-8 text-slate-600 hover:text-orange-600 hover:bg-orange-50' title='View'><Eye size={16} /></Button>
												</Link>
												<Button variant='ghost' size='icon' className='h-8 w-8 text-rose-500 hover:bg-rose-50 hover:text-rose-600' title='Delete' onClick={() => handleDelete(blog._id)}>
													<Trash2 size={16} />
												</Button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</TableCard>
		</DashboardShell>
	);
}
