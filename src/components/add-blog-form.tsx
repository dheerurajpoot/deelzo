"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Loader2,
	Upload,
	X,
	ArrowLeft,
	Image as ImageIcon,
	Save,
	Send,
	CheckCircle2,
	Circle,
	FileText,
	Globe,
	Sparkles,
	BookOpen,
	ExternalLink,
	Clock,
	AlignLeft,
} from "lucide-react";
import Image from "next/image";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "sonner";
import axios from "axios";
import { userContext } from "@/context/userContext";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
} from "@/components/ui/dialog";
import Link from "next/link";

// Dynamic import for ReactQuill to avoid SSR issues
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const CATEGORIES = [
	"General",
	"Technology",
	"Business",
	"Lifestyle",
	"Health",
	"Travel",
	"Food",
	"Education",
];

interface AddBlogFormProps {
	redirectPath?: string;
	title?: string;
	initialData?: any;
}

export default function AddBlogForm({
	redirectPath,
	title = "Create New Blog",
	initialData,
}: AddBlogFormProps) {
	const router = useRouter();
	const { user } = userContext();
	const [loading, setLoading] = useState(false);
	const [uploadingImage, setUploadingImage] = useState(false);
	const [showGuidelines, setShowGuidelines] = useState(false);

	const [formData, setFormData] = useState({
		title: "",
		slug: "",
		content: "",
		category: "General",
		image: "",
		seo: {
			metaTitle: "",
			metaDescription: "",
			keywords: "",
		},
	});
	const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

	// Helper function to slugify title
	const slugifyTitle = (value: string) => {
		return value
			.toString()
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9\s-]/g, "")
			.replace(/\s+/g, "-")
			.replace(/-+/g, "-");
	};

	useEffect(() => {
		if (initialData) {
			setFormData({
				title: initialData.title || "",
				slug: initialData.slug || "",
				content: initialData.content || "",
				category: initialData.category || "General",
				image: initialData.image || "",
				seo: {
					metaTitle: initialData.seo?.metaTitle || "",
					metaDescription: initialData.seo?.metaDescription || "",
					keywords: initialData.seo?.keywords || "",
				},
			});
			setIsSlugManuallyEdited(!!initialData.slug);
		}
	}, [initialData]);

	// Auto-generate slug from title when title changes (if slug hasn't been manually edited)
	useEffect(() => {
		if (!isSlugManuallyEdited && formData.title) {
			const generatedSlug = slugifyTitle(formData.title);
			setFormData((prev) => ({ ...prev, slug: generatedSlug }));
		}
	}, [formData.title, isSlugManuallyEdited]);

	useEffect(() => {
		if (!initialData) {
			setShowGuidelines(true);
		}
	}, [initialData]);

	const modules = useMemo(
		() => ({
			toolbar: [
				[{ header: [1, 2, 3, 4, 5, 6, false] }],
				["bold", "italic", "underline", "strike", "blockquote"],
				[
					{ list: "ordered" },
					{ list: "bullet" },
					{ indent: "-1" },
					{ indent: "+1" },
				],
				["link", "image"],
				["clean"],
			],
		}),
		[],
	);

	const formats = useMemo(
		() => [
			"header",
			"bold",
			"italic",
			"underline",
			"strike",
			"blockquote",
			"list",
			"indent",
			"link",
			"image",
			"size",
			"align",
			"code",
			"code-block",
		],
		[],
	);

	// Live word count, reading time, and plain text excerpt
	const { wordCount, readingTimeMinutes, plainTextExcerpt } = useMemo(() => {
		const plainText = formData.content
			.replace(/<[^>]*>/g, " ")
			.replace(/&nbsp;/g, " ")
			.replace(/\s+/g, " ")
			.trim();
		const words = plainText ? plainText.split(" ").filter(Boolean).length : 0;
		const minutes = Math.max(1, Math.ceil(words / 200));
		const excerpt =
			plainText.length > 155
				? `${plainText.slice(0, 155).trim()}...`
				: plainText;
		return {
			wordCount: words,
			readingTimeMinutes: words === 0 ? 0 : minutes,
			plainTextExcerpt: excerpt,
		};
	}, [formData.content]);

	const handleImageUpload = async (
		e: React.ChangeEvent<HTMLInputElement>,
	) => {
		const file = e.target.files?.[0];
		if (!file) return;

		setUploadingImage(true);
		try {
			// Get ImageKit auth
			const authRes = await axios.get("/api/imagekit/auth");
			const { token, expire, signature, publicKey } = authRes.data;

			const form = new FormData();
			form.append("file", file);
			form.append("fileName", file.name);
			form.append("publicKey", publicKey);
			form.append("signature", signature);
			form.append("expire", String(expire));
			form.append("token", token);
			form.append("useUniqueFileName", "true");

			const uploadRes = await axios.post(
				"https://upload.imagekit.io/api/v1/files/upload",
				form,
			);

			if (uploadRes.data && uploadRes.data.url) {
				setFormData((prev) => ({ ...prev, image: uploadRes.data.url }));
				toast.success("Image uploaded successfully");
			} else {
				throw new Error("No URL returned");
			}
		} catch (error: any) {
			console.error("Upload failed:", error);
			// Fallback to local upload if ImageKit fails or not configured
			try {
				const localFormData = new FormData();
				localFormData.append("file", file);
				const localRes = await axios.post("/api/upload", localFormData);
				if (localRes.data.success) {
					setFormData((prev) => ({
						...prev,
						image: localRes.data.url,
					}));
					toast.success("Image uploaded successfully (local)");
				} else {
					toast.error("Failed to upload image");
				}
			} catch (localError) {
				toast.error("Image upload failed");
			}
		} finally {
			setUploadingImage(false);
		}
	};

	const removeImage = () => {
		setFormData((prev) => ({ ...prev, image: "" }));
	};

	const handleSubmit = async (status: "published" | "draft") => {
		if (!formData.title || !formData.content) {
			toast.error("Title and content are required");
			return;
		}
		if (!user) {
			toast.error("Please login to create a blog");
			return;
		}

		setLoading(true);
		try {
			const isAdmin = user?.role === "admin";
			let finalStatus: string = status;

			if (!isAdmin && status === "published") {
				finalStatus = "pending";
			}

			if (!isAdmin && initialData?._id) {
				const currentStatus = initialData.status;
				if (
					currentStatus === "rejected" ||
					currentStatus === "pending"
				) {
					finalStatus = status === "published" ? "pending" : status;
				} else if (
					currentStatus === "published" &&
					status === "published"
				) {
					finalStatus = "pending";
				}
			}

			const payload = {
				...formData,
				status: finalStatus,
				author: {
					_id: user?._id,
					name: user?.name,
					email: user?.email,
				},
			};

			if (initialData?._id) {
				const { ref, update } = await import("firebase/database");
				const { db } = await import("@/lib/firebase");
				await update(ref(db, `blogs/${initialData._id}`), {
					...payload,
					updatedAt: new Date().toISOString(),
				});
			} else {
				const { ref, push, set } = await import("firebase/database");
				const { db } = await import("@/lib/firebase");
				const newBlogRef = push(ref(db, "blogs"));
				await set(newBlogRef, {
					...payload,
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString(),
				});
			}

			let toastMsg = "";
			if (finalStatus === "draft") {
				toastMsg = "Draft saved successfully!";
			} else if (finalStatus === "pending") {
				toastMsg = "Blog submitted for review!";
			} else if (finalStatus === "published") {
				toastMsg = "Blog published successfully!";
			}
			toast.success(toastMsg);

			if (redirectPath) {
				router.push(redirectPath);
			} else {
				router.push(isAdmin ? "/admin/blogs" : "/dashboard/blogs");
			}
		} catch (error: any) {
			toast.error("An error occurred while saving the blog");
		} finally {
			setLoading(false);
		}
	};

	const isAdmin = user?.role === "admin";
	const hasTitle = formData.title.trim().length > 0;
	const hasSlug = formData.slug.trim().length > 0;
	const hasContent = wordCount > 0;
	const hasCoverImage = Boolean(formData.image);
	const hasSeo =
		formData.seo.metaTitle.trim().length > 0 &&
		formData.seo.metaDescription.trim().length > 0;

	const checklist = [
		{ label: "Article title", done: hasTitle, required: true },
		{ label: "URL slug", done: hasSlug, required: true },
		{ label: "Article body content", done: hasContent, required: true },
		{ label: "Cover image", done: hasCoverImage, required: false },
		{ label: "SEO title & description", done: hasSeo, required: false },
	];

	const statusBadgeStyles: Record<string, string> = {
		published: "bg-emerald-50 text-emerald-700 border-emerald-200",
		pending: "bg-amber-50 text-amber-700 border-amber-200",
		draft: "bg-slate-100 text-slate-700 border-slate-200",
		rejected: "bg-rose-50 text-rose-700 border-rose-200",
	};

	const previewTitle =
		formData.seo.metaTitle.trim() ||
		formData.title.trim() ||
		"Your Article Title — Deelzo Editorial";
	const previewSlug = formData.slug.trim() || "your-article-slug";
	const previewDescription =
		formData.seo.metaDescription.trim() ||
		plainTextExcerpt ||
		"Add a meta description to preview how your article will appear in Google search results.";

	return (
		<div className='max-w-7xl mx-auto space-y-6'>
			{/* Writing Guidelines Dialog */}
			<Dialog open={showGuidelines} onOpenChange={setShowGuidelines}>
				<DialogContent className='sm:max-w-lg border-slate-200'>
					<DialogHeader>
						<div className='inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1'>
							<BookOpen className='h-3.5 w-3.5' />
							Editorial Standards
						</div>
						<DialogTitle className='text-xl font-bold text-[#0b1220]'>
							Writing Guidelines
						</DialogTitle>
						<DialogDescription className='text-slate-500'>
							Keep posts clear, helpful, and engaging for Deelzo readers.
						</DialogDescription>
					</DialogHeader>
					<div className='space-y-2.5 text-sm text-slate-700 bg-[#fdf8f1] border border-orange-100 rounded-xl p-4'>
						<p>• Use a concise, descriptive title (Only English)</p>
						<p>
							• Structure with headings (H2/H3) like{" "}
							<Link
								className='font-semibold text-orange-600 hover:underline'
								target='_blank'
								href='https://www.deelzo.com/blogs/what-fountain-is-gwynn-at'>
								Demo Blog
							</Link>
						</p>
						<p>
							• Add a featured image (Under 100KB) and relevant
							category
						</p>
						<p>• Include internal/external links where useful</p>
						<p>
							• Casino/Gambling/Betting related content is
							strictly prohibited
						</p>
						<p>
							• Fill SEO fields: meta title, description, keywords
						</p>
						<p>• Proofread for grammar and clarity</p>
						<p>• Every post must be original and not plagiarized</p>
						<p>
							• All Posts and Links are reviewed by Deelzo Team.
						</p>
					</div>
					<DialogFooter>
						<Button
							onClick={() => setShowGuidelines(false)}
							className='bg-[#0b1220] hover:bg-[#162136] text-white'>
							Got it
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Editorial Studio Top Header */}
			<div className='rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm'>
				<div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
					<div className='flex items-center gap-3.5'>
						<Button
							type='button'
							variant='outline'
							size='icon'
							onClick={() => router.back()}
							className='h-10 w-10 rounded-lg border-slate-200 text-[#0b1220] hover:bg-[#fdf8f1] hover:border-orange-200 shrink-0'>
							<ArrowLeft className='h-4 w-4' />
						</Button>
						<div>
							<div className='flex items-center gap-2.5 flex-wrap'>
								<span className='inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-600'>
									<Sparkles className='h-3 w-3' />
									Editorial Studio
								</span>
								{initialData?.status && (
									<span
										className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
											statusBadgeStyles[initialData.status] ||
											"bg-slate-100 text-slate-700 border-slate-200"
										}`}>
										{initialData.status}
									</span>
								)}
							</div>
							<h1 className='text-xl md:text-2xl font-bold tracking-tight text-[#0b1220]'>
								{initialData ? "Edit Blog" : title}
							</h1>
							<p className='text-xs md:text-sm text-slate-500'>
								{initialData
									? "Refine your article, cover media, and search metadata"
									: "Craft and publish a high-craft article for Deelzo"}
							</p>
						</div>
					</div>

					<div className='flex items-center gap-2.5 self-start sm:self-center'>
						<Button
							type='button'
							variant='outline'
							size='sm'
							onClick={() => setShowGuidelines(true)}
							className='border-slate-200 text-slate-700 hover:bg-[#fdf8f1] hover:text-[#0b1220] hover:border-orange-200'>
							<BookOpen className='h-4 w-4 mr-1.5 text-orange-600' />
							Guidelines
						</Button>
					</div>
				</div>
			</div>

			{/* 2-Column Editorial Workspace */}
			<div className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
				{/* Left 8 Columns: Article Header, Cover Image, Rich Content Editor */}
				<div className='lg:col-span-8 space-y-6'>
					{/* (a) Article Header Card */}
					<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
						<div className='px-6 py-4 bg-[#fdf8f1] border-b border-slate-200 flex items-center justify-between'>
							<div className='flex items-center gap-2.5'>
								<div className='h-8 w-8 rounded-lg bg-[#0b1220] text-white flex items-center justify-center'>
									<FileText className='h-4 w-4 text-orange-400' />
								</div>
								<div>
									<h2 className='text-sm font-bold text-[#0b1220]'>
										Article Header
									</h2>
									<p className='text-xs text-slate-500'>
										Headline, permalink slug, and topic category
									</p>
								</div>
							</div>
						</div>

						<div className='p-6 space-y-5'>
							<div className='space-y-2'>
								<Label
									htmlFor='title'
									className='text-xs font-semibold uppercase tracking-wider text-slate-600'>
									Blog Title <span className='text-orange-600'>*</span>
								</Label>
								<Input
									id='title'
									value={formData.title}
									onChange={(e) =>
										setFormData({
											...formData,
											title: e.target.value,
										})
									}
									placeholder='Enter a clear, compelling headline...'
									className='h-12 text-base md:text-lg font-semibold text-[#0b1220] border-slate-200 focus-visible:ring-orange-500/30 focus-visible:border-orange-500'
								/>
							</div>

							<div className='grid grid-cols-1 md:grid-cols-12 gap-4'>
								<div className='md:col-span-7 space-y-2'>
									<div className='flex items-center justify-between'>
										<Label
											htmlFor='slug'
											className='text-xs font-semibold uppercase tracking-wider text-slate-600'>
											URL Slug
										</Label>
										<span className='text-[11px] font-medium text-slate-400'>
											{isSlugManuallyEdited
												? "Custom slug"
												: "Auto-synced"}
										</span>
									</div>
									<div className='flex items-center rounded-md border border-slate-200 bg-slate-50/70 focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:border-orange-500 overflow-hidden'>
										<span className='px-3 py-2 text-xs font-mono text-slate-500 bg-slate-100 border-r border-slate-200 select-none shrink-0'>
											/blogs/
										</span>
										<Input
											id='slug'
											value={formData.slug}
											onChange={(e) => {
												setFormData({
													...formData,
													slug: slugifyTitle(e.target.value),
												});
												setIsSlugManuallyEdited(true);
											}}
											placeholder='blog-post-url-slug'
											className='border-0 bg-transparent font-mono text-sm text-[#0b1220] focus-visible:ring-0 focus-visible:ring-offset-0'
										/>
									</div>
								</div>

								<div className='md:col-span-5 space-y-2'>
									<Label className='text-xs font-semibold uppercase tracking-wider text-slate-600'>
										Category
									</Label>
									<Select
										value={formData.category}
										onValueChange={(value) =>
											setFormData({
												...formData,
												category: value,
											})
										}>
										<SelectTrigger className='h-10 border-slate-200 text-[#0b1220] focus:ring-orange-500/30'>
											<SelectValue placeholder='Select category' />
										</SelectTrigger>
										<SelectContent>
											{CATEGORIES.map((cat) => (
												<SelectItem key={cat} value={cat}>
													{cat}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>
						</div>
					</div>

					{/* (b) Cover Image Card */}
					<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
						<div className='px-6 py-4 bg-[#fdf8f1] border-b border-slate-200 flex items-center justify-between flex-wrap gap-2'>
							<div className='flex items-center gap-2.5'>
								<div className='h-8 w-8 rounded-lg bg-[#0b1220] text-white flex items-center justify-center'>
									<ImageIcon className='h-4 w-4 text-orange-400' />
								</div>
								<div>
									<h2 className='text-sm font-bold text-[#0b1220]'>
										Cover Image
									</h2>
									<p className='text-xs text-slate-500'>
										16:9 featured thumbnail (recommended under 100KB)
									</p>
								</div>
							</div>
							<Link
								target='_blank'
								className='inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline'
								href='https://www.canva.com/design/DAG_UdJDzos/de15RUfbt_iJ5W2MT42WuA/edit?utm_content=DAG_UdJDzos&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton'>
								Canva Thumbnail Template
								<ExternalLink className='h-3 w-3' />
							</Link>
						</div>

						<div className='p-6'>
							{formData.image && formData.image !== "" ? (
								<div className='relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group'>
									<Image
										src={formData.image}
										alt='Featured'
										fill
										className='object-cover'
									/>
									<div className='absolute inset-0 bg-[#0b1220]/0 group-hover:bg-[#0b1220]/20 transition-colors' />
									<Button
										type='button'
										variant='destructive'
										size='sm'
										className='absolute top-3 right-3 h-8 px-3 shadow-md'
										onClick={removeImage}>
										<X className='h-4 w-4 mr-1' />
										Remove
									</Button>
								</div>
							) : (
								<div className='border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center gap-2 bg-[#fdf8f1]/50 hover:bg-[#fdf8f1] hover:border-orange-300 transition-colors cursor-pointer relative'>
									<Input
										type='file'
										accept='image/*'
										className='absolute inset-0 h-full opacity-0 cursor-pointer'
										onChange={handleImageUpload}
										disabled={uploadingImage}
									/>
									{uploadingImage ? (
										<div className='flex flex-col items-center gap-2 py-2'>
											<Loader2 className='h-8 w-8 animate-spin text-orange-600' />
											<span className='text-sm font-medium text-[#0b1220]'>
												Uploading cover image...
											</span>
										</div>
									) : (
										<div className='flex flex-col items-center text-center'>
											<div className='p-3.5 bg-white border border-orange-100 shadow-sm rounded-full mb-3 text-orange-600'>
												<Upload className='h-5 w-5' />
											</div>
											<span className='text-sm font-semibold text-[#0b1220]'>
												Click to upload cover image
											</span>
											<span className='text-xs text-slate-500 mt-1'>
												Supports JPG, PNG, WebP (1200×675 recommended)
											</span>
										</div>
									)}
								</div>
							)}
						</div>
					</div>

					{/* (c) Rich Content Editor Card */}
					<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
						<div className='px-6 py-4 bg-[#fdf8f1] border-b border-slate-200 flex items-center justify-between flex-wrap gap-3'>
							<div className='flex items-center gap-2.5'>
								<div className='h-8 w-8 rounded-lg bg-[#0b1220] text-white flex items-center justify-center'>
									<AlignLeft className='h-4 w-4 text-orange-400' />
								</div>
								<div>
									<h2 className='text-sm font-bold text-[#0b1220]'>
										Article Content <span className='text-orange-600'>*</span>
									</h2>
									<p className='text-xs text-slate-500'>
										Write with structured headings, lists, links, and media
									</p>
								</div>
							</div>

							<div className='flex items-center gap-2'>
								<span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-[#0b1220]'>
									<AlignLeft className='h-3.5 w-3.5 text-orange-600' />
									{wordCount.toLocaleString()} {wordCount === 1 ? "word" : "words"}
								</span>
								<span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-[#0b1220]'>
									<Clock className='h-3.5 w-3.5 text-orange-600' />
									{readingTimeMinutes} min read
								</span>
							</div>
						</div>

						<div className='p-6 pb-16'>
							<div className='pro-editor h-[580px]'>
								<ReactQuill
									theme='snow'
									placeholder='Write your content here...'
									value={formData.content}
									onChange={(value: string) =>
										setFormData({
											...formData,
											content: value,
										})
									}
									modules={{
										...modules,
										toolbar: [
											[
												{
													header: [
														1,
														2,
														3,
														4,
														5,
														6,
														false,
													],
												},
											],
											[
												{
													size: [
														"small",
														false,
														"large",
														"huge",
													],
												},
											],
											[
												"bold",
												"italic",
												"underline",
												"strike",
												"blockquote",
											],
											[
												{ list: "ordered" },
												{ list: "bullet" },
												{ indent: "-1" },
												{ indent: "+1" },
											],
											[{ align: [] }],
											["link", "image"],
											["clean"],
										],
									}}
									formats={formats}
									className='h-full'
								/>
							</div>
							<style jsx>{`
								.pro-editor :global(.ql-toolbar) {
									border: 1px solid #e2e8f0;
									border-radius: 12px 12px 0 0;
									background: #fdf8f1;
									padding: 12px 14px;
									position: sticky;
									top: 0;
									z-index: 10;
								}
								.pro-editor
									:global(.ql-toolbar .ql-formats button),
								.pro-editor :global(.ql-toolbar .ql-picker),
								.pro-editor
									:global(.ql-toolbar .ql-picker-label),
								.pro-editor
									:global(.ql-toolbar .ql-picker-item) {
									font-size: 15px;
								}
								.pro-editor :global(.ql-container) {
									border: 1px solid #e2e8f0;
									border-top: none;
									border-radius: 0 0 12px 12px;
									box-shadow: 0 10px 16px -4px
										rgba(11, 18, 32, 0.06);
									height: calc(100% - 10px);
								}
								.pro-editor :global(.ql-editor) {
									font-size: 18px;
									line-height: 1.9;
									letter-spacing: 0.01em;
									word-spacing: 0.06em;
									color: #0b1220;
									padding: 24px;
								}
								.pro-editor :global(.ql-editor p) {
									margin: 0 0 1.2em 0;
								}
								.pro-editor :global(.ql-editor h1) {
									font-size: 2.25rem;
									line-height: 1.2;
									margin: 1.2em 0 0.6em;
									font-weight: 800;
									letter-spacing: -0.01em;
									color: #0b1220;
								}
								.pro-editor :global(.ql-editor h2) {
									font-size: 1.745rem;
									line-height: 1.25;
									margin: 1.1em 0 0.55em;
									font-weight: 700;
									color: #0b1220;
								}
								.pro-editor :global(.ql-editor h3) {
									font-size: 1.5rem;
									line-height: 1.35;
									margin: 1em 0 0.5em;
									font-weight: 700;
									color: #0b1220;
								}
								.pro-editor :global(.ql-editor blockquote) {
									border-left: 4px solid #ea580c;
									padding: 12px 16px;
									margin: 1.2em 0;
									color: #334155;
									background: #fdf8f1;
									border-radius: 8px;
								}
								.pro-editor :global(.ql-editor a) {
									color: #ea580c;
									text-decoration: underline;
									font-weight: 600;
								}
								.pro-editor :global(.ql-editor ul),
								.pro-editor :global(.ql-editor ol) {
									padding-left: 1.25rem;
									margin: 0.8em 0 1.2em;
								}
								.pro-editor :global(.ql-editor img) {
									border-radius: 12px;
									box-shadow: 0 12px 20px -6px
										rgba(11, 18, 32, 0.2);
									margin: 1rem auto;
									display: block;
									max-width: 100%;
								}
								.pro-editor :global(.ql-editor pre),
								.pro-editor :global(.ql-editor code) {
									background: #0b1220;
									color: #e5e7eb;
									border-radius: 8px;
									padding: 0.5rem 0.75rem;
									font-family:
										ui-monospace, SFMono-Regular, Menlo,
										Monaco, Consolas, "Liberation Mono",
										"Courier New", monospace;
								}
								.pro-editor
									:global(.ql-editor.ql-blank::before) {
									color: #94a3b8;
									font-size: 1rem;
								}
							`}</style>
						</div>
					</div>
				</div>

				{/* Right 4 Columns (Sticky): Publish / Save Changes + SEO & Metadata */}
				<div className='lg:col-span-4 space-y-6 lg:sticky lg:top-6'>
					{/* (a) Publish / Save Changes Card */}
					<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
						<div className='px-5 py-4 bg-[#0b1220] text-white flex items-center justify-between'>
							<div>
								<h2 className='text-sm font-bold'>
									{initialData ? "Save Changes" : "Publish Article"}
								</h2>
								<p className='text-xs text-slate-300'>
									{isAdmin
										? "Direct publish to Deelzo"
										: "Submitted for editorial review"}
								</p>
							</div>
							<span className='px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-500/20 text-orange-300 border border-orange-400/30'>
								{isAdmin ? "Admin" : "Author"}
							</span>
						</div>

						<div className='p-5 space-y-5'>
							{/* Pre-flight Validation Checklist */}
							<div className='space-y-2.5'>
								<p className='text-xs font-semibold uppercase tracking-wider text-slate-500'>
									Readiness Checklist
								</p>
								<div className='space-y-2 rounded-lg bg-[#fdf8f1] border border-orange-100 p-3.5'>
									{checklist.map((item) => (
										<div
											key={item.label}
											className='flex items-center justify-between text-xs'>
											<div className='flex items-center gap-2'>
												{item.done ? (
													<CheckCircle2 className='h-4 w-4 text-emerald-600 shrink-0' />
												) : (
													<Circle className='h-4 w-4 text-slate-300 shrink-0' />
												)}
												<span
													className={
														item.done
															? "text-[#0b1220] font-medium"
															: "text-slate-500"
													}>
													{item.label}
												</span>
											</div>
											<span className='text-[10px] font-medium text-slate-400'>
												{item.required ? "Required" : "Optional"}
											</span>
										</div>
									))}
								</div>
							</div>

							{/* Action Buttons */}
							<div className='space-y-2.5 pt-1'>
								<Button
									type='button'
									onClick={() => handleSubmit("published")}
									disabled={loading}
									className='w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-semibold shadow-sm'>
									{loading ? (
										<Loader2 className='h-4 w-4 animate-spin mr-2' />
									) : (
										<Send className='h-4 w-4 mr-2' />
									)}
									{isAdmin
										? initialData
											? "Update & Publish"
											: "Publish Article"
										: "Submit for Review"}
								</Button>

								<Button
									type='button'
									variant='outline'
									onClick={() => handleSubmit("draft")}
									disabled={loading}
									className='w-full h-10 border-slate-200 text-[#0b1220] hover:bg-[#fdf8f1] hover:border-orange-200 font-medium'>
									{loading ? (
										<Loader2 className='h-4 w-4 animate-spin mr-2' />
									) : (
										<Save className='h-4 w-4 mr-2 text-slate-500' />
									)}
									Save as Draft
								</Button>
							</div>
						</div>
					</div>

					{/* (b) SEO & Metadata Card with Live Google Search Snippet Preview */}
					<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
						<div className='px-5 py-4 bg-[#fdf8f1] border-b border-slate-200 flex items-center gap-2.5'>
							<div className='h-8 w-8 rounded-lg bg-[#0b1220] text-white flex items-center justify-center'>
								<Globe className='h-4 w-4 text-orange-400' />
							</div>
							<div>
								<h2 className='text-sm font-bold text-[#0b1220]'>
									SEO &amp; Metadata
								</h2>
								<p className='text-xs text-slate-500'>
									Search appearance &amp; keyword targeting
								</p>
							</div>
						</div>

						<div className='p-5 space-y-4'>
							{/* Live Google Search Snippet Preview */}
							<div className='rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1'>
								<div className='text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5'>
									Google Search Preview
								</div>
								<div className='text-xs text-slate-600 truncate'>
									https://www.deelzo.com › blogs ›{" "}
									<span className='font-medium text-slate-700'>
										{previewSlug}
									</span>
								</div>
								<div className='text-[15px] font-medium text-[#1a0dab] leading-snug line-clamp-1'>
									{previewTitle}
								</div>
								<div className='text-xs text-slate-600 leading-relaxed line-clamp-2'>
									{previewDescription}
								</div>
							</div>

							<div className='space-y-1.5'>
								<div className='flex justify-between items-center'>
									<Label className='text-xs font-semibold text-slate-700'>
										Meta Title
									</Label>
									<span
										className={`text-[11px] font-mono ${
											formData.seo.metaTitle.length > 60
												? "text-red-500 font-semibold"
												: "text-slate-400"
										}`}>
										{formData.seo.metaTitle.length}/60
									</span>
								</div>
								<Input
									value={formData.seo.metaTitle}
									onChange={(e) =>
										setFormData({
											...formData,
											seo: {
												...formData.seo,
												metaTitle: e.target.value,
											},
										})
									}
									placeholder='SEO Title'
									className='border-slate-200 focus-visible:ring-orange-500/30 focus-visible:border-orange-500'
								/>
							</div>

							<div className='space-y-1.5'>
								<div className='flex justify-between items-center'>
									<Label className='text-xs font-semibold text-slate-700'>
										Meta Description
									</Label>
									<span
										className={`text-[11px] font-mono ${
											formData.seo.metaDescription.length >
											160
												? "text-red-500 font-semibold"
												: "text-slate-400"
										}`}>
										{formData.seo.metaDescription.length}/160
									</span>
								</div>
								<Textarea
									value={formData.seo.metaDescription}
									onChange={(e) =>
										setFormData({
											...formData,
											seo: {
												...formData.seo,
												metaDescription: e.target.value,
											},
										})
									}
									placeholder='Brief description for search engines'
									className='resize-none border-slate-200 focus-visible:ring-orange-500/30 focus-visible:border-orange-500'
									rows={3}
								/>
							</div>

							<div className='space-y-1.5'>
								<Label className='text-xs font-semibold text-slate-700'>
									Keywords
								</Label>
								<Input
									value={formData.seo.keywords}
									onChange={(e) =>
										setFormData({
											...formData,
											seo: {
												...formData.seo,
												keywords: e.target.value,
											},
										})
									}
									placeholder='Comma separated keywords'
									className='border-slate-200 focus-visible:ring-orange-500/30 focus-visible:border-orange-500'
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
