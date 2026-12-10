"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { userContext } from "@/context/userContext";
import { toast } from "sonner";
import { listingService } from "@/services/listingService";
import {
	X,
	Upload,
	CheckCircle2,
	Loader2,
	ArrowLeft,
	Image as ImageIcon,
	TrendingUp,
	DollarSign,
	MapPin,
	Link as LinkIcon,
	Sparkles,
	AlertCircle,
	Save,
	Eye,
} from "lucide-react";
import { DashboardShell, Panel } from "@/components/dashboard-ui";

const categories = [
	{ id: "website", label: "Website" },
	{ id: "youtube", label: "YouTube Channel" },
	{ id: "facebook", label: "Facebook Page" },
	{ id: "instagram", label: "Instagram Page" },
	{ id: "tiktok", label: "TikTok Account" },
	{ id: "twitter", label: "Twitter Account" },
	{ id: "play-console", label: "Play Console" },
	{ id: "adsense", label: "AdSense Dashboard" },
	{ id: "shopify", label: "Shopify Store" },
	{ id: "dropshipping", label: "Dropshipping Store" },
	{ id: "saas", label: "SaaS" },
	{ id: "mobile-app", label: "Mobile App" },
	{ id: "other", label: "Other" },
];

type ListingFormState = {
	title: string;
	description: string;
	category: string;
	price: string;
	thumbnail: string;
	images: string[];
	slug?: string;
	status?: string;
	seller?: any;
	user?: any;
	metrics: {
		monthlyRevenue: string;
		monthlyTraffic: string;
		followers: string;
		subscribers: string;
		engagement: string;
		age: string;
		assetLink: string;
		country: string;
	};
	details: {
		niche: string;
		monetization: string;
		trafficSource: string;
		growthPotential: string;
		paymentReceived: string;
		adManager: string;
		domainProvider: string;
		domainExpiry: string;
		platform: string;
		issue: string;
	};
};

export default function EditListing() {
	const router = useRouter();
	const params = useParams();
	const { user } = userContext();
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [uploadingImages, setUploadingImages] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [formData, setFormData] = useState<ListingFormState>({
		title: "",
		description: "",
		category: "",
		price: "",
		thumbnail: "",
		images: [],
		metrics: {
			monthlyRevenue: "",
			monthlyTraffic: "",
			followers: "",
			subscribers: "",
			engagement: "",
			age: "",
			assetLink: "",
			country: "",
		},
		details: {
			niche: "",
			monetization: "",
			trafficSource: "",
			growthPotential: "",
			paymentReceived: "",
			adManager: "",
			domainProvider: "",
			domainExpiry: "",
			platform: "",
			issue: "",
		},
	});

	useEffect(() => {
		const fetchListing = async () => {
			try {
				const listing = await listingService.getListing(params.id as string);
				if (listing) {
					let imagesArray: string[] = [];
					if (Array.isArray(listing.images)) {
						imagesArray = listing.images.filter(
							(img: string) => img && img !== listing.thumbnail
						);
					} else if (listing.images && typeof listing.images === "string") {
						if (listing.images !== listing.thumbnail) {
							imagesArray = [listing.images];
						}
					}

					setFormData({
						...listing,
						title: listing.title || "",
						description: listing.description || "",
						category: listing.category || "",
						price: listing.price?.toString() || "",
						thumbnail: listing.thumbnail || "",
						images: imagesArray,
						metrics: {
							monthlyRevenue: listing.metrics?.monthlyRevenue?.toString() || "",
							monthlyTraffic: listing.metrics?.monthlyTraffic?.toString() || "",
							followers: listing.metrics?.followers?.toString() || "",
							subscribers: listing.metrics?.subscribers?.toString() || "",
							engagement: listing.metrics?.engagement?.toString() || "",
							age: listing.metrics?.age?.toString() || "",
							assetLink: listing.metrics?.assetLink || "",
							country: listing.metrics?.country || "",
						},
						details: {
							niche: listing.details?.niche || "",
							monetization: listing.details?.monetization || "",
							trafficSource: listing.details?.trafficSource || "",
							growthPotential: listing.details?.growthPotential || "",
							paymentReceived: listing.details?.paymentReceived || "",
							adManager: listing.details?.adManager || "",
							domainProvider: listing.details?.domainProvider || "",
							domainExpiry: listing.details?.domainExpiry || "",
							platform: listing.details?.platform || "",
							issue: listing.details?.issue || "",
						},
					} as any);
				}
			} catch (error) {
				console.error("Failed to fetch listing:", error);
				toast.error("Failed to load listing. Please try again.");
			} finally {
				setLoading(false);
			}
		};

		if (params.id) {
			fetchListing();
		}
	}, [params.id]);

	const sanitizeUrl = (url: string): string => {
		if (!url) return "";
		const sanitized = url.trim();
		if (/^https?:\/\//i.test(sanitized)) return sanitized;
		if (/^www\./i.test(sanitized)) return `https://${sanitized}`;
		return `https://${sanitized}`;
	};

	const clearError = (key: string) => {
		if (errors[key]) {
			setErrors((prev) => {
				const next = { ...prev };
				delete next[key];
				return next;
			});
		}
	};

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
		clearError(name);
	};

	const handleMetricsChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			metrics: { ...prev.metrics, [name]: value },
		}));
		clearError(name);
	};

	const handleDetailsChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			details: { ...prev.details, [name]: value },
		}));
		clearError(`details.${name}`);
	};

	const handleImageUpload = async (
		e: React.ChangeEvent<HTMLInputElement>,
		isThumbnail = false
	) => {
		const files = Array.from((e.target.files as FileList) || []);
		if (files.length === 0) return;

		if (!isThumbnail && formData.images.length + files.length > 6) {
			toast.error(
				`Maximum 6 images allowed. You already have ${formData.images.length} images.`
			);
			e.target.value = "";
			return;
		}

		setUploadingImages(true);

		try {
			const uploadPromises = files.map(async (file) => {
				try {
					const authRes = await fetch("/api/imagekit/auth");
					if (!authRes.ok) throw new Error("Failed to get ImageKit auth");
					const { token, expire, signature, publicKey } = await authRes.json();

					const form = new FormData();
					form.append("file", file);
					form.append("fileName", file.name);
					form.append("publicKey", publicKey);
					form.append("signature", signature);
					form.append("expire", String(expire));
					form.append("token", token);
					form.append("useUniqueFileName", "true");

					const uploadRes = await fetch(
						"https://upload.imagekit.io/api/v1/files/upload",
						{ method: "POST", body: form }
					);

					if (!uploadRes.ok) {
						const errorData = await uploadRes.json().catch(() => ({}));
						throw new Error(errorData.message || `Failed to upload ${file.name}`);
					}

					const data = await uploadRes.json();
					if (data && data.url) {
						return { success: true as const, url: data.url, fileName: file.name };
					}
					throw new Error(`No URL returned for ${file.name}`);
				} catch (error: any) {
					console.error(`Upload failed for ${file.name}:`, error);
					return { success: false as const, fileName: file.name, error: error.message };
				}
			});

			const results = await Promise.allSettled(uploadPromises);
			const successfulUploads: string[] = [];
			const failedUploads: string[] = [];

			results.forEach((result, index) => {
				if (result.status === "fulfilled" && result.value.success) {
					successfulUploads.push(result.value.url);
				} else {
					const fileName =
						result.status === "fulfilled"
							? result.value.fileName
							: files[index]?.name || `File ${index + 1}`;
					failedUploads.push(fileName);
				}
			});

			if (successfulUploads.length === 0) {
				throw new Error("No images were uploaded successfully. Please try again.");
			}

			if (failedUploads.length > 0) {
				toast.warning(
					`${successfulUploads.length} uploaded, ${failedUploads.length} failed`
				);
			}

			if (isThumbnail && successfulUploads.length > 0) {
				setFormData((prev) => ({ ...prev, thumbnail: successfulUploads[0] }));
				clearError("thumbnail");
				toast.success("Thumbnail uploaded successfully!");
			} else if (successfulUploads.length > 0) {
				setFormData((prev) => ({
					...prev,
					images: [...prev.images, ...successfulUploads],
				}));
				toast.success(`${successfulUploads.length} image(s) uploaded successfully!`);
			}

			e.target.value = "";
		} catch (error: any) {
			console.error("Upload failed:", error);
			toast.error(error?.message || "Failed to upload images. Please try again.");
		} finally {
			setUploadingImages(false);
		}
	};

	const removeImage = (index: number) => {
		setFormData((prev) => ({
			...prev,
			images: prev.images.filter((_, i) => i !== index),
		}));
	};

	const removeThumbnail = () => {
		setFormData((prev) => ({ ...prev, thumbnail: "" }));
	};

	const hasFollowers = () => {
		return [
			"YouTube Channel",
			"Facebook Page",
			"Instagram Page",
			"Twitter Account",
			"TikTok Account",
		].includes(formData.category);
	};

	const validateAll = (): boolean => {
		const newErrors: Record<string, string> = {};
		if (!formData.category) newErrors.category = "Please select a category";
		if (!formData.title || formData.title.trim().length < 3)
			newErrors.title = "Title must be at least 3 characters";
		if (!formData.description || formData.description.trim().length < 10)
			newErrors.description = "Description must be at least 10 characters";
		if (!formData.thumbnail) newErrors.thumbnail = "Please upload a thumbnail image";
		if (!formData.price || Number.parseFloat(formData.price) <= 0)
			newErrors.price = "Please enter a valid price greater than 0";

		setErrors(newErrors);
		if (Object.keys(newErrors).length > 0) {
			toast.error("Please complete all required fields highlighted in red");
			return false;
		}
		return true;
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!validateAll()) return;

		setSaving(true);
		if (!user) {
			toast.error("User not found! Please login again.");
			setSaving(false);
			router.push("/login");
			return;
		}

		try {
			const submitData: any = {
				...formData,
				price: Number.parseFloat(formData.price),
				metrics: {
					...formData.metrics,
					assetLink: formData.metrics.assetLink
						? sanitizeUrl(formData.metrics.assetLink)
						: "",
				},
			};

			if (submitData.seller && typeof submitData.seller === "object") {
				submitData.seller = submitData.seller._id;
			}
			if (submitData.user && typeof submitData.user === "object") {
				submitData.user = submitData.user._id;
			}

			await listingService.updateListing(params.id as string, submitData);
			toast.success("Listing updated successfully!");
			router.push("/dashboard/listings");
		} catch (error: any) {
			console.error("Failed to update listing:", error);
			toast.error(
				error.response?.data?.message ||
					error.message ||
					"Failed to update listing. Please try again."
			);
			if (error.response?.data?.errors) {
				setErrors(error.response.data.errors);
			}
		} finally {
			setSaving(false);
		}
	};

	const priceNum = Number.parseFloat(formData.price) || 0;
	const revNum = Number.parseFloat(formData.metrics.monthlyRevenue) || 0;
	const multiple = revNum > 0 && priceNum > 0 ? (priceNum / (revNum * 12)).toFixed(1) : null;

	const checklist = [
		{ label: "Asset category", ok: Boolean(formData.category) },
		{ label: "Listing title (3+ chars)", ok: formData.title.trim().length >= 3 },
		{ label: "Description (10+ chars)", ok: formData.description.trim().length >= 10 },
		{ label: "Thumbnail image", ok: Boolean(formData.thumbnail) },
		{ label: "Asking price (> $0)", ok: priceNum > 0 },
	];
	const completedCount = checklist.filter((c) => c.ok).length;

	if (loading) {
		return (
			<DashboardShell role='user' title='Edit Listing' breadcrumb={["Workspace", "My Listings", "Edit"]}>
				<div className='flex items-center justify-center py-32'>
					<Loader2 className='animate-spin w-8 h-8 text-orange-500' />
				</div>
			</DashboardShell>
		);
	}

	return (
		<DashboardShell
			role='user'
			title='Edit Listing'
			breadcrumb={["Workspace", "My Listings", "Edit"]}
			description='Update your digital asset details, metrics, screenshots, or pricing.'
			actions={
				<div className='flex items-center gap-2'>
					<Link href={`/marketplace/${formData.slug || params.id}`} target='_blank'>
						<Button variant='outline' size='sm' className='gap-1.5 cursor-pointer'>
							<Eye size={14} />
							View Live
						</Button>
					</Link>
					<Link href='/dashboard/listings'>
						<Button variant='outline' size='sm' className='gap-1.5 cursor-pointer'>
							<ArrowLeft size={14} />
							Back to Listings
						</Button>
					</Link>
				</div>
			}>
			<form onSubmit={handleSubmit} className='grid lg:grid-cols-12 gap-6 items-start'>
				{/* Left Column: Organized Sections */}
				<div className='lg:col-span-8 space-y-6 min-w-0'>
					{/* Section 1: Category & Core Info */}
					<Panel
						title='1. Category & Core Information'
						subtitle='Select your asset type and update your headline & description'>
						<div className='space-y-5'>
							<div className='grid sm:grid-cols-3 gap-4'>
								<div className='sm:col-span-1'>
									<Label htmlFor='category' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
										Asset Category <span className='text-rose-500'>*</span>
									</Label>
									<select
										id='category'
										name='category'
										value={formData.category}
										onChange={handleChange}
										className='h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'>
										<option value=''>Select category...</option>
										{categories.map((cat) => (
											<option key={cat.id} value={cat.label}>
												{cat.label}
											</option>
										))}
									</select>
									{errors.category && (
										<p className='text-xs text-rose-600 mt-1 flex items-center gap-1'>
											<AlertCircle size={12} /> {errors.category}
										</p>
									)}
								</div>

								<div className='sm:col-span-2'>
									<Label htmlFor='title' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
										Listing Title <span className='text-rose-500'>*</span>
									</Label>
									<Input
										id='title'
										name='title'
										value={formData.title}
										onChange={handleChange}
										placeholder='e.g., Profitable Tech AdSense Blog with 25K Monthly Visitors'
										className='h-10 border-slate-200'
									/>
									{errors.title && (
										<p className='text-xs text-rose-600 mt-1'>{errors.title}</p>
									)}
								</div>
							</div>

							<div>
								<div className='flex items-center justify-between mb-1.5'>
									<Label htmlFor='description' className='text-xs font-semibold text-slate-700'>
										Description <span className='text-rose-500'>*</span>
									</Label>
									<span className='text-[11px] text-slate-400'>
										{formData.description.length} characters
									</span>
								</div>
								<textarea
									id='description'
									name='description'
									rows={5}
									value={formData.description}
									onChange={handleChange}
									placeholder='Describe your asset history, revenue model, included files/accounts, and why you are selling...'
									className='w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500'
								/>
								{errors.description && (
									<p className='text-xs text-rose-600 mt-1'>{errors.description}</p>
								)}
							</div>

							<div className='grid sm:grid-cols-2 gap-4'>
								<div>
									<Label htmlFor='assetLink' className='text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5'>
										<LinkIcon size={13} className='text-orange-600' />
										Live Asset URL (Optional)
									</Label>
									<Input
										id='assetLink'
										name='assetLink'
										value={formData.metrics.assetLink}
										onChange={handleMetricsChange}
										placeholder='https://example.com'
										className='h-10 border-slate-200'
									/>
								</div>
								<div>
									<Label htmlFor='country' className='text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5'>
										<MapPin size={13} className='text-orange-600' />
										Primary Country / Audience
									</Label>
									<Input
										id='country'
										name='country'
										value={formData.metrics.country}
										onChange={handleMetricsChange}
										placeholder='e.g., United States, India, Global'
										className='h-10 border-slate-200'
									/>
								</div>
							</div>
						</div>
					</Panel>

					{/* Section 2: Media & Screenshots */}
					<Panel
						title='2. Thumbnail & Proof Screenshots'
						subtitle='Update your cover image and up to 6 analytics/revenue screenshots'>
						<div className='space-y-5'>
							<div>
								<Label className='text-xs font-semibold text-slate-700 mb-2 block'>
									Main Thumbnail <span className='text-rose-500'>*</span>
								</Label>
								{formData.thumbnail ? (
									<div className='relative w-full max-w-sm rounded-xl overflow-hidden border border-slate-200 bg-slate-50'>
										<img
											src={formData.thumbnail}
											alt='Thumbnail preview'
											className='w-full h-44 object-cover'
										/>
										<button
											type='button'
											onClick={removeThumbnail}
											className='absolute top-2.5 right-2.5 rounded-full bg-rose-600 text-white p-1.5 shadow hover:bg-rose-700 cursor-pointer'>
											<X size={14} />
										</button>
									</div>
								) : (
									<label className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#fdf8f1]/50 p-6 text-center hover:border-orange-400 hover:bg-orange-50/30 transition cursor-pointer'>
										{uploadingImages ? (
											<Loader2 className='animate-spin text-orange-500 mb-2' size={24} />
										) : (
											<Upload className='text-orange-500 mb-2' size={24} />
										)}
										<span className='text-sm font-medium text-slate-800'>
											Click to upload cover thumbnail
										</span>
										<span className='text-xs text-slate-500 mt-0.5'>
											PNG, JPG or WebP recommended
										</span>
										<input
											type='file'
											accept='image/*'
											onChange={(e) => handleImageUpload(e, true)}
											disabled={uploadingImages}
											className='hidden'
										/>
									</label>
								)}
								{errors.thumbnail && (
									<p className='text-xs text-rose-600 mt-1.5'>{errors.thumbnail}</p>
								)}
							</div>

							<div>
								<Label className='text-xs font-semibold text-slate-700 mb-2 block'>
									Gallery &amp; Proof Screenshots ({formData.images.length}/6)
								</Label>
								<div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
									{formData.images.map((img, idx) => (
										<div
											key={idx}
											className='relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-50'>
											<img src={img} alt={`Screenshot ${idx + 1}`} className='w-full h-full object-cover' />
											<button
												type='button'
												onClick={() => removeImage(idx)}
												className='absolute top-1.5 right-1.5 rounded-full bg-rose-600 text-white p-1 shadow hover:bg-rose-700 cursor-pointer'>
												<X size={12} />
											</button>
										</div>
									))}
									{formData.images.length < 6 && (
										<label className='aspect-video flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 hover:border-orange-400 hover:bg-orange-50/30 transition cursor-pointer p-3 text-center'>
											{uploadingImages ? (
												<Loader2 className='animate-spin text-orange-500 mb-1' size={18} />
											) : (
												<ImageIcon className='text-slate-400 mb-1' size={18} />
											)}
											<span className='text-xs font-medium text-slate-600'>
												Add Screenshots
											</span>
											<input
												type='file'
												accept='image/*'
												multiple
												onChange={(e) => handleImageUpload(e, false)}
												disabled={uploadingImages}
												className='hidden'
											/>
										</label>
									)}
								</div>
							</div>
						</div>
					</Panel>

					{/* Section 3: Performance Metrics */}
					<Panel
						title='3. Financial & Performance Metrics'
						subtitle='Keep your numbers up to date for buyers'>
						<div className='grid sm:grid-cols-2 gap-4'>
							<div>
								<Label htmlFor='monthlyRevenue' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
									Monthly Revenue (USD)
								</Label>
								<Input
									id='monthlyRevenue'
									name='monthlyRevenue'
									type='number'
									min='0'
									value={formData.metrics.monthlyRevenue}
									onChange={handleMetricsChange}
									placeholder='e.g., 450'
									className='h-10 border-slate-200'
								/>
							</div>
							<div>
								<Label htmlFor='monthlyTraffic' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
									Monthly Traffic / Views
								</Label>
								<Input
									id='monthlyTraffic'
									name='monthlyTraffic'
									type='number'
									min='0'
									value={formData.metrics.monthlyTraffic}
									onChange={handleMetricsChange}
									placeholder='e.g., 25000'
									className='h-10 border-slate-200'
								/>
							</div>
							{hasFollowers() && (
								<div>
									<Label htmlFor='followers' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
										Followers / Subscribers
									</Label>
									<Input
										id='followers'
										name='followers'
										type='number'
										min='0'
										value={formData.metrics.followers}
										onChange={handleMetricsChange}
										placeholder='e.g., 50000'
										className='h-10 border-slate-200'
									/>
								</div>
							)}
							<div>
								<Label htmlFor='age' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
									Asset Age (Months)
								</Label>
								<Input
									id='age'
									name='age'
									type='number'
									min='0'
									value={formData.metrics.age}
									onChange={handleMetricsChange}
									placeholder='e.g., 18'
									className='h-10 border-slate-200'
								/>
							</div>
						</div>
					</Panel>

					{/* Section 4: Operational & Technical Details */}
					<Panel
						title='4. Operational & Technical Details'
						subtitle='Domain, monetization, and platform specifics'>
						<div className='grid sm:grid-cols-2 gap-4'>
							{[
								{ name: "niche", label: "Niche / Industry", placeholder: "e.g., Tech, Finance, Health" },
								{ name: "monetization", label: "Monetization Method", placeholder: "e.g., Google AdSense, SaaS" },
								{ name: "trafficSource", label: "Primary Traffic Source", placeholder: "e.g., Organic Search, Social" },
								{ name: "growthPotential", label: "Growth Potential", placeholder: "e.g., High, Email marketing" },
								{ name: "paymentReceived", label: "Payments Received", placeholder: "e.g., 3x AdSense payouts" },
								{ name: "adManager", label: "Ad Manager / Network", placeholder: "e.g., AdSense, Ezoic, Mediavine" },
								{ name: "domainProvider", label: "Domain Registrar", placeholder: "e.g., GoDaddy, Namecheap" },
								{ name: "domainExpiry", label: "Domain Expiry", placeholder: "e.g., Dec 2027" },
								{ name: "platform", label: "Platform / Tech Stack", placeholder: "e.g., WordPress, Next.js, Shopify" },
							].map((field) => (
								<div key={field.name}>
									<Label htmlFor={field.name} className='text-xs font-semibold text-slate-700 mb-1.5 block'>
										{field.label}
									</Label>
									<Input
										id={field.name}
										name={field.name}
										value={(formData.details as any)[field.name]}
										onChange={handleDetailsChange}
										placeholder={field.placeholder}
										className='h-10 border-slate-200'
									/>
								</div>
							))}

							<div className='sm:col-span-2'>
								<Label htmlFor='issue' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
									Known Issues / Notes (Optional)
								</Label>
								<textarea
									id='issue'
									name='issue'
									rows={2}
									value={formData.details.issue}
									onChange={handleDetailsChange}
									placeholder='Any policy history, pending renewals, or notes buyers should know...'
									className='w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500'
								/>
							</div>
						</div>
					</Panel>

					{/* Section 5: Pricing */}
					<Panel
						title='5. Asking Price'
						subtitle='Update your asking price'>
						<div className='grid sm:grid-cols-2 gap-4 items-center'>
							<div>
								<Label htmlFor='price' className='text-xs font-semibold text-slate-700 mb-1.5 block'>
									Asking Price (USD) <span className='text-rose-500'>*</span>
								</Label>
								<div className='relative'>
									<DollarSign
										size={16}
										className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
									/>
									<Input
										id='price'
										name='price'
										type='number'
										min='1'
										step='any'
										value={formData.price}
										onChange={handleChange}
										placeholder='e.g., 2500'
										className='h-11 pl-9 border-slate-200 text-base font-semibold'
									/>
								</div>
								{errors.price && (
									<p className='text-xs text-rose-600 mt-1.5'>{errors.price}</p>
								)}
							</div>

							<div className='rounded-xl bg-[#fdf8f1] border border-slate-200 p-4 space-y-1'>
								<div className='flex justify-between text-xs text-slate-600'>
									<span>Estimated Payout (95%)</span>
									<span className='font-bold text-emerald-700'>
										${Math.round(priceNum * 0.95).toLocaleString()}
									</span>
								</div>
								<div className='flex justify-between text-xs text-slate-500'>
									<span>Deelzo Platform Fee (5%)</span>
									<span>${Math.round(priceNum * 0.05).toLocaleString()}</span>
								</div>
								{multiple && (
									<div className='flex justify-between text-xs text-slate-600 pt-1 border-t border-slate-200/70'>
										<span>Revenue Multiple</span>
										<span className='font-semibold text-slate-900'>{multiple}x annual</span>
									</div>
								)}
							</div>
						</div>
					</Panel>
				</div>

				{/* Right Sticky Column: Live Card Preview & Save */}
				<div className='lg:col-span-4 lg:sticky lg:top-24 space-y-5'>
					<div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
						<div className='bg-[#0b1220] text-white px-4 py-3 flex items-center justify-between'>
							<span className='text-xs font-semibold uppercase tracking-wider text-orange-400 inline-flex items-center gap-1.5'>
								<Sparkles size={13} />
								Live Card Preview
							</span>
							<span className='text-[11px] text-slate-400 capitalize'>
								{formData.status || "Listing"}
							</span>
						</div>

						<div className='p-4'>
							<div className='rounded-xl border border-slate-200 overflow-hidden bg-white'>
								<div className='relative h-36 bg-slate-100 flex items-center justify-center'>
									{formData.thumbnail ? (
										<img
											src={formData.thumbnail}
											alt='Preview'
											className='w-full h-full object-cover'
										/>
									) : (
										<TrendingUp size={28} className='text-slate-300' />
									)}
									<span className='absolute top-2.5 right-2.5 rounded-full bg-emerald-500 text-white text-[10px] font-semibold px-2 py-0.5 capitalize'>
										{formData.status || "Available"}
									</span>
								</div>
								<div className='p-3.5'>
									<p className='text-[10px] font-semibold uppercase tracking-wide text-orange-600'>
										{formData.category || "Category"}
									</p>
									<h3 className='mt-1 font-semibold text-slate-900 text-sm line-clamp-2'>
										{formData.title || "Your listing title"}
									</h3>
									<div className='mt-3 pt-3 border-t border-slate-100 flex items-center justify-between'>
										<div>
											<p className='text-[10px] text-slate-500'>Asking price</p>
											<p className='text-base font-bold text-slate-900'>
												${priceNum.toLocaleString()}
											</p>
										</div>
										<div className='text-right text-[11px] text-slate-500'>
											<p>{revNum > 0 ? `$${revNum.toLocaleString()}/mo` : "Rev: —"}</p>
											<p>{formData.metrics.country || "Global"}</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4'>
						<div className='flex items-center justify-between'>
							<h3 className='text-sm font-semibold text-slate-900'>
								Validation Checklist
							</h3>
							<span className='text-xs font-semibold text-orange-600'>
								{completedCount}/{checklist.length} ready
							</span>
						</div>

						<ul className='space-y-2'>
							{checklist.map((item) => (
								<li
									key={item.label}
									className='flex items-center gap-2 text-xs text-slate-600'>
									<CheckCircle2
										size={14}
										className={
											item.ok ? "text-emerald-500 shrink-0" : "text-slate-300 shrink-0"
										}
									/>
									<span className={item.ok ? "text-slate-900 font-medium" : ""}>
										{item.label}
									</span>
								</li>
							))}
						</ul>

						<Button
							type='submit'
							disabled={saving || uploadingImages}
							className='w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl gap-2 cursor-pointer'>
							{saving ? (
								<>
									<Loader2 size={16} className='animate-spin' />
									Saving Changes...
								</>
							) : (
								<>
									<Save size={16} />
									Save Changes
								</>
							)}
						</Button>
					</div>
				</div>
			</form>
		</DashboardShell>
	);
}
