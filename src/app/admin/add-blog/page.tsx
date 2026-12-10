"use client";

import AddBlogForm from "@/components/add-blog-form";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-ui";
import { blogService } from "@/services/blogService";

function AddBlogContent() {
	const searchParams = useSearchParams();
	const id = searchParams.get("id");
	const [initialData, setInitialData] = useState(null);
	const [loading, setLoading] = useState(!!id);

	useEffect(() => {
		if (id) {
            blogService.getBlog(id)
                .then((blog) => {
                    if (blog) {
                        setInitialData(blog);
                    }
                })
                .finally(() => setLoading(false));
		}
	}, [id]);

	if (loading) {
		return (
			<div className='flex justify-center p-8'>
				<Loader2 className='animate-spin' />
			</div>
		);
	}

	return (
		<AddBlogForm
			redirectPath='/admin/blogs'
			initialData={initialData}
			title={id ? "Edit Blog" : "Create New Blog"}
		/>
	);
}

export default function AdminAddBlogPage() {
	return (
		<DashboardShell role='admin' title='Blog Editor' breadcrumb={["Admin", "Blogs", "Editor"]}>
			<Suspense
				fallback={
					<div className='flex justify-center p-8'>
						<Loader2 className='animate-spin' />
					</div>
				}>
				<AddBlogContent />
			</Suspense>
		</DashboardShell>
	);
}
