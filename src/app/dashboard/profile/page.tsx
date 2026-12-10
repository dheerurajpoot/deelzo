"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	User,
	Mail,
	Phone,
	Calendar,
	Shield,
	Star,
	Package,
	DollarSign,
	Camera,
	Loader2,
	Save,
	CheckCircle,
	AlertCircle,
	Edit3,
	MapPin,
	Briefcase,
	Lock,
	Sparkles,
	Copy,
	Check,
	ArrowUpRight,
	ShoppingBag,
	BookOpen,
	Clock,
	Fingerprint,
	X,
} from "lucide-react";
import { userContext } from "@/context/userContext";
import { toast } from "sonner";
import axios from "axios";
import { userService } from "@/services/userService";
import {
	DashboardShell,
	StatCard,
	Panel,
	StatusBadge,
} from "@/components/dashboard-ui";

export default function ProfilePage() {
	const { user, setUser } = userContext();
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [isEditing, setIsEditing] = useState(false);
	const [copiedId, setCopiedId] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [formData, setFormData] = useState({
		name: "",
		email: "",
		phone: "",
		bio: "",
		avatar: "",
		location: "",
		company: "",
	});

	useEffect(() => {
		if (user) {
			setFormData({
				name: user.name || "",
				email: user.email || "",
				phone: user.phone || "",
				bio: (user as any).bio || "",
				avatar: user.avatar || "",
				location: (user as any).location || "",
				company: (user as any).company || "",
			});
			setLoading(false);
		}
	}, [user]);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	const handleCancelEdit = () => {
		if (user) {
			setFormData({
				name: user.name || "",
				email: user.email || "",
				phone: user.phone || "",
				bio: (user as any).bio || "",
				avatar: user.avatar || "",
				location: (user as any).location || "",
				company: (user as any).company || "",
			});
		}
		setIsEditing(false);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!user) return;

		setSaving(true);
		try {
			await userService.updateUserProfile(user._id, {
				name: formData.name,
				phone: formData.phone,
				bio: formData.bio,
				avatar: formData.avatar,
				location: formData.location,
				company: formData.company,
			});

			setUser({
				...user,
				name: formData.name,
				phone: formData.phone,
				bio: formData.bio,
				avatar: formData.avatar,
				location: formData.location,
				company: formData.company,
			} as any);

			toast.success("Profile updated successfully");
			setIsEditing(false);
		} catch (error) {
			toast.error("Failed to update profile");
		} finally {
			setSaving(false);
		}
	};

	const handleAvatarClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file || !user) return;

		setUploading(true);
		try {
			const uploadData = new FormData();
			uploadData.append("file", file);

			const response = await axios.post("/api/upload", uploadData, {
				headers: { "Content-Type": "multipart/form-data" },
			});

			if (response.data.url) {
				setFormData((prev) => ({ ...prev, avatar: response.data.url }));
				toast.success("Avatar uploaded successfully");
			}
		} catch (error) {
			toast.error("Failed to upload avatar");
		} finally {
			setUploading(false);
		}
	};

	const handleCopyUserId = async () => {
		if (!user?._id) return;
		try {
			await navigator.clipboard.writeText(user._id);
			setCopiedId(true);
			toast.success("User ID copied to clipboard");
			setTimeout(() => setCopiedId(false), 2000);
		} catch {
			toast.error("Failed to copy User ID");
		}
	};

	const currentPlan = user?.currentPlan || (user as any)?.plan || "Free";
	const rating = Number((user as any)?.rating || 0);
	const reviewsCount = Array.isArray((user as any)?.reviews)
		? (user as any).reviews.length
		: 0;
	const totalSales = Number(user?.totalSales || 0);
	const memberSince = user?.createdAt
		? new Date(user.createdAt).toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				year: "numeric",
			})
		: "N/A";
	const updatedDate = (user as any)?.updatedAt
		? new Date((user as any).updatedAt).toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				year: "numeric",
			})
		: "N/A";

	if (loading) {
		return (
			<DashboardShell
				role='user'
				title='My Profile'
				breadcrumb={["Dashboard", "Profile"]}
				description='Manage your personal information and account settings'>
				<div className='flex items-center justify-center py-24'>
					<Loader2 className='animate-spin w-10 h-10 text-orange-500' />
				</div>
			</DashboardShell>
		);
	}

	return (
		<DashboardShell
			role='user'
			title='My Profile'
			breadcrumb={["Dashboard", "Profile"]}
			description='Manage your personal information, public bio, and account settings'>
			{/* Hidden avatar file input */}
			<input
				ref={fileInputRef}
				type='file'
				accept='image/*'
				className='hidden'
				onChange={handleFileChange}
			/>

			{/* Dark Navy Profile Hero Header */}
			<div className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-6 md:p-8 mb-6 shadow-lg'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='pointer-events-none absolute -bottom-24 left-1/4 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl' />

				<div className='relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between'>
					<div className='flex flex-col sm:flex-row sm:items-center gap-5 min-w-0'>
						{/* Avatar with Camera Upload Overlay */}
						<button
							type='button'
							onClick={handleAvatarClick}
							title='Change profile photo'
							className='relative w-20 h-20 md:w-24 md:h-24 rounded-2xl border-2 border-white/15 shadow-lg overflow-hidden cursor-pointer group bg-slate-800 shrink-0 focus:outline-none focus:ring-2 focus:ring-orange-500'>
							{formData.avatar ? (
								<Image
									src={formData.avatar}
									alt={formData.name || "Avatar"}
									fill
									className='object-cover'
								/>
							) : (
								<div className='w-full h-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center'>
									<span className='text-2xl md:text-3xl font-bold text-white'>
										{formData.name?.charAt(0).toUpperCase() || "U"}
									</span>
								</div>
							)}
							<div
								className={`absolute inset-0 bg-black/55 flex flex-col items-center justify-center gap-1 transition-opacity ${
									isEditing || uploading
										? "opacity-100"
										: "opacity-0 group-hover:opacity-100"
								}`}>
								{uploading ? (
									<Loader2 className='animate-spin text-white' size={20} />
								) : (
									<>
										<Camera className='text-white' size={20} />
										<span className='text-[10px] font-medium text-white/90'>
											Upload
										</span>
									</>
								)}
							</div>
						</button>

						<div className='min-w-0'>
							<div className='flex flex-wrap items-center gap-2 mb-2'>
								{user?.isEmailVerified ? (
									<span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-medium text-emerald-300'>
										<CheckCircle size={12} />
										Verified
									</span>
								) : (
									<span className='inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-xs font-medium text-amber-300'>
										<AlertCircle size={12} />
										Unverified
									</span>
								)}
								<span className='inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-xs font-medium text-slate-200 capitalize'>
									<Shield size={12} className='text-orange-400' />
									{user?.role || "User"}
								</span>
								<span className='inline-flex items-center gap-1 rounded-full bg-orange-500/20 border border-orange-400/30 px-2.5 py-0.5 text-xs font-medium text-orange-300 capitalize'>
									<Sparkles size={12} />
									{currentPlan} Plan
								</span>
							</div>

							<h2 className='text-2xl md:text-3xl font-semibold tracking-tight text-white truncate'>
								{formData.name || "Unnamed User"}
							</h2>
							<div className='mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400'>
								<span className='inline-flex items-center gap-1.5 truncate'>
									<Mail size={14} className='text-orange-400 shrink-0' />
									{formData.email}
								</span>
								<span className='inline-flex items-center gap-1.5'>
									<Calendar size={14} className='text-orange-400 shrink-0' />
									Member since {memberSince}
								</span>
							</div>
						</div>
					</div>

					{/* Hero Actions: Edit / Cancel / Save */}
					<div className='flex flex-wrap items-center gap-2.5 shrink-0'>
						{isEditing ? (
							<>
								<Button
									type='button'
									variant='outline'
									onClick={handleCancelEdit}
									className='gap-1.5 rounded-lg border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white h-10 px-4'>
									<X size={16} />
									Cancel
								</Button>
								<Button
									type='submit'
									form='profile-form'
									disabled={saving}
									className='gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white shadow-sm h-10 px-5'>
									{saving ? (
										<>
											<Loader2 size={16} className='animate-spin' />
											Saving...
										</>
									) : (
										<>
											<Save size={16} />
											Save Changes
										</>
									)}
								</Button>
							</>
						) : (
							<Button
								type='button'
								onClick={() => setIsEditing(true)}
								className='gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white shadow-sm h-10 px-5'>
								<Edit3 size={16} />
								Edit Profile
							</Button>
						)}
					</div>
				</div>
			</div>

			{/* StatCard Row */}
			<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
				<StatCard
					label='Total Sales'
					value={`$${totalSales.toLocaleString()}`}
					icon={DollarSign}
					tone='emerald'
					hint={`${user?.totalListings || 0} total listings`}
				/>
				<StatCard
					label='Seller Rating'
					value={rating.toFixed(1)}
					icon={Star}
					tone='amber'
					hint={`${reviewsCount} ${reviewsCount === 1 ? "review" : "reviews"}`}
				/>
				<StatCard
					label='Current Plan'
					value={<span className='capitalize'>{currentPlan}</span>}
					icon={Sparkles}
					tone='indigo'
					hint='Active subscription tier'
				/>
				<StatCard
					label='Account Status'
					value={user?.isEmailVerified ? "Verified" : "Unverified"}
					icon={Shield}
					tone={user?.isEmailVerified ? "emerald" : "amber"}
					hint={
						user?.isEmailVerified
							? "Email confirmed"
							: "Verification pending"
					}
				/>
			</div>

			{/* 2-Column Body */}
			<div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
				{/* Left Column: Account Overview & Identity + Quick Links */}
				<div className='lg:col-span-1 space-y-6'>
					<Panel
						title='Account Overview & Identity'
						subtitle='Core identifiers and contact summary'>
						<div className='space-y-3 text-sm'>
							{/* User ID with copy button */}
							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Fingerprint size={15} className='text-orange-500' />
									User ID
								</span>
								<div className='flex items-center gap-1.5 min-w-0'>
									<code className='text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded truncate max-w-[130px]'>
										{user?._id || "N/A"}
									</code>
									<button
										type='button'
										onClick={handleCopyUserId}
										title='Copy User ID'
										className='p-1 rounded-md text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors'>
										{copiedId ? (
											<Check size={14} className='text-emerald-600' />
										) : (
											<Copy size={14} />
										)}
									</button>
								</div>
							</div>

							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Mail size={15} className='text-orange-500' />
									Email
								</span>
								<span className='font-medium text-slate-900 truncate'>
									{formData.email || "—"}
								</span>
							</div>

							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Phone size={15} className='text-orange-500' />
									Phone
								</span>
								<span className='font-medium text-slate-900 truncate'>
									{formData.phone || "Not set"}
								</span>
							</div>

							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<MapPin size={15} className='text-orange-500' />
									Location
								</span>
								<span className='font-medium text-slate-900 truncate'>
									{formData.location || "Not set"}
								</span>
							</div>

							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Briefcase size={15} className='text-orange-500' />
									Company
								</span>
								<span className='font-medium text-slate-900 truncate'>
									{formData.company || "Not set"}
								</span>
							</div>

							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Calendar size={15} className='text-orange-500' />
									Member Since
								</span>
								<span className='font-medium text-slate-900'>
									{memberSince}
								</span>
							</div>

							<div className='flex items-center justify-between gap-2 py-2 border-b border-slate-100'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Clock size={15} className='text-orange-500' />
									Updated
								</span>
								<span className='font-medium text-slate-900'>
									{updatedDate}
								</span>
							</div>

							<div className='flex items-center justify-between gap-2 pt-2'>
								<span className='flex items-center gap-2 text-slate-500 shrink-0'>
									<Shield size={15} className='text-orange-500' />
									Verification
								</span>
								<StatusBadge
									status={user?.isEmailVerified ? "active" : "pending"}
								/>
							</div>
						</div>
					</Panel>

					{/* Quick Links Panel */}
					<Panel
						title='Quick Links'
						subtitle='Jump to your workspace sections'>
						<div className='space-y-2'>
							<Link
								href='/dashboard/listings'
								className='flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:border-orange-200 hover:bg-orange-50/60 hover:text-orange-700 transition-colors'>
								<span className='flex items-center gap-2.5'>
									<Package size={16} className='text-orange-500' />
									My Listings
								</span>
								<ArrowUpRight size={15} className='text-slate-400' />
							</Link>
							<Link
								href='/dashboard/orders'
								className='flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:border-orange-200 hover:bg-orange-50/60 hover:text-orange-700 transition-colors'>
								<span className='flex items-center gap-2.5'>
									<ShoppingBag size={16} className='text-orange-500' />
									My Orders
								</span>
								<ArrowUpRight size={15} className='text-slate-400' />
							</Link>
							<Link
								href='/dashboard/blogs'
								className='flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:border-orange-200 hover:bg-orange-50/60 hover:text-orange-700 transition-colors'>
								<span className='flex items-center gap-2.5'>
									<BookOpen size={16} className='text-orange-500' />
									My Blogs
								</span>
								<ArrowUpRight size={15} className='text-slate-400' />
							</Link>
						</div>
					</Panel>
				</div>

				{/* Right Column: Personal & Business Details + Bio + Plan & Security */}
				<div className='lg:col-span-2 space-y-6'>
					<Panel
						title='Personal & Business Details'
						subtitle={
							isEditing
								? "Update your personal details and public profile"
								: "Your public and contact information"
						}
						action={
							!isEditing ? (
								<button
									type='button'
									onClick={() => setIsEditing(true)}
									className='text-xs font-medium text-orange-600 hover:text-orange-700 inline-flex items-center gap-1'>
									<Edit3 size={13} />
									Edit
								</button>
							) : undefined
						}>
						{isEditing ? (
							<form
								id='profile-form'
								onSubmit={handleSubmit}
								className='space-y-5'>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
									{/* Full Name */}
									<div className='space-y-1.5'>
										<Label
											htmlFor='name'
											className='text-slate-700 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5'>
											<User size={14} className='text-orange-500' />
											Full Name
										</Label>
										<Input
											id='name'
											name='name'
											value={formData.name}
											onChange={handleChange}
											className='h-10 border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
											placeholder='Enter your full name'
										/>
									</div>

									{/* Email */}
									<div className='space-y-1.5'>
										<Label
											htmlFor='email'
											className='text-slate-700 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5'>
											<Mail size={14} className='text-orange-500' />
											Email Address
										</Label>
										<Input
											id='email'
											name='email'
											type='email'
											value={formData.email}
											disabled
											className='h-10 border-slate-200 bg-slate-50 text-slate-500'
										/>
										<p className='text-[11px] text-slate-400'>
											Email cannot be changed
										</p>
									</div>

									{/* Phone */}
									<div className='space-y-1.5'>
										<Label
											htmlFor='phone'
											className='text-slate-700 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5'>
											<Phone size={14} className='text-orange-500' />
											Phone Number
										</Label>
										<Input
											id='phone'
											name='phone'
											value={formData.phone}
											onChange={handleChange}
											className='h-10 border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
											placeholder='Enter your phone number'
										/>
									</div>

									{/* Company */}
									<div className='space-y-1.5'>
										<Label
											htmlFor='company'
											className='text-slate-700 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5'>
											<Briefcase size={14} className='text-orange-500' />
											Company
										</Label>
										<Input
											id='company'
											name='company'
											value={formData.company}
											onChange={handleChange}
											className='h-10 border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
											placeholder='Enter your company name'
										/>
									</div>

									{/* Location */}
									<div className='space-y-1.5'>
										<Label
											htmlFor='location'
											className='text-slate-700 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5'>
											<MapPin size={14} className='text-orange-500' />
											Location
										</Label>
										<Input
											id='location'
											name='location'
											value={formData.location}
											onChange={handleChange}
											className='h-10 border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
											placeholder='Enter your location'
										/>
									</div>

									{/* Role */}
									<div className='space-y-1.5'>
										<Label
											htmlFor='role'
											className='text-slate-700 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5'>
											<Shield size={14} className='text-orange-500' />
											Account Type
										</Label>
										<Input
											id='role'
											value={
												user?.role
													? user.role.charAt(0).toUpperCase() +
														user.role.slice(1)
													: "User"
											}
											disabled
											className='h-10 border-slate-200 bg-slate-50 text-slate-500 capitalize'
										/>
									</div>
								</div>

								{/* Bio */}
								<div className='space-y-1.5'>
									<Label
										htmlFor='bio'
										className='text-slate-700 text-xs font-semibold uppercase tracking-wider'>
										Bio
									</Label>
									<Textarea
										id='bio'
										name='bio'
										value={formData.bio}
										onChange={handleChange}
										rows={5}
										className='border-slate-200 focus:border-orange-500 focus:ring-orange-500/20 resize-none'
										placeholder='Tell us a little about yourself...'
									/>
								</div>

								{/* Form Actions */}
								<div className='flex items-center justify-end gap-3 pt-4 border-t border-slate-100'>
									<Button
										type='button'
										variant='outline'
										onClick={handleCancelEdit}
										className='border-slate-200 text-slate-700 hover:bg-slate-50 h-10 px-4'>
										Cancel
									</Button>
									<Button
										type='submit'
										disabled={saving}
										className='bg-orange-500 hover:bg-orange-600 text-white gap-2 h-10 px-5 shadow-sm'>
										{saving ? (
											<>
												<Loader2 size={16} className='animate-spin' />
												Saving...
											</>
										) : (
											<>
												<Save size={16} />
												Save Changes
											</>
										)}
									</Button>
								</div>
							</form>
						) : (
							<dl className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm'>
								<div className='rounded-lg border border-slate-100 bg-slate-50/50 p-3.5'>
									<dt className='text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
										<User size={13} className='text-orange-500' />
										Full Name
									</dt>
									<dd className='mt-1 font-medium text-slate-900'>
										{formData.name || "Not provided"}
									</dd>
								</div>

								<div className='rounded-lg border border-slate-100 bg-slate-50/50 p-3.5'>
									<dt className='text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
										<Mail size={13} className='text-orange-500' />
										Email Address
									</dt>
									<dd className='mt-1 font-medium text-slate-900 truncate'>
										{formData.email || "Not provided"}
									</dd>
								</div>

								<div className='rounded-lg border border-slate-100 bg-slate-50/50 p-3.5'>
									<dt className='text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
										<Phone size={13} className='text-orange-500' />
										Phone Number
									</dt>
									<dd className='mt-1 font-medium text-slate-900'>
										{formData.phone || "Not provided"}
									</dd>
								</div>

								<div className='rounded-lg border border-slate-100 bg-slate-50/50 p-3.5'>
									<dt className='text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
										<Briefcase size={13} className='text-orange-500' />
										Company
									</dt>
									<dd className='mt-1 font-medium text-slate-900'>
										{formData.company || "Not provided"}
									</dd>
								</div>

								<div className='rounded-lg border border-slate-100 bg-slate-50/50 p-3.5'>
									<dt className='text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
										<MapPin size={13} className='text-orange-500' />
										Location
									</dt>
									<dd className='mt-1 font-medium text-slate-900'>
										{formData.location || "Not provided"}
									</dd>
								</div>

								<div className='rounded-lg border border-slate-100 bg-slate-50/50 p-3.5'>
									<dt className='text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5'>
										<Shield size={13} className='text-orange-500' />
										Account Type
									</dt>
									<dd className='mt-1 font-medium text-slate-900 capitalize'>
										{user?.role || "User"}
									</dd>
								</div>
							</dl>
						)}
					</Panel>

					{/* Bio Section */}
					{!isEditing && (
						<Panel
							title='Bio'
							subtitle='About you and your business'>
							{formData.bio ? (
								<p className='text-sm leading-relaxed text-slate-700 whitespace-pre-line'>
									{formData.bio}
								</p>
							) : (
								<p className='text-sm text-slate-400 italic'>
									No bio added yet. Click Edit Profile to tell buyers and
									sellers more about yourself.
								</p>
							)}
						</Panel>
					)}

					{/* Plan & Security Info */}
					<Panel
						title='Plan & Security'
						subtitle='Subscription tier, verification, and account protection'>
						<div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4'>
							<div className='rounded-lg border border-slate-100 bg-[#fdf8f1] p-3.5'>
								<p className='text-xs font-medium text-slate-500'>
									Active Plan
								</p>
								<p className='mt-1 text-base font-semibold text-slate-900 capitalize flex items-center gap-1.5'>
									<Sparkles size={15} className='text-orange-500' />
									{currentPlan}
								</p>
							</div>
							<div className='rounded-lg border border-slate-100 bg-[#fdf8f1] p-3.5'>
								<p className='text-xs font-medium text-slate-500'>
									Email Status
								</p>
								<div className='mt-1.5'>
									<StatusBadge
										status={
											user?.isEmailVerified ? "active" : "pending"
										}
									/>
								</div>
							</div>
							<div className='rounded-lg border border-slate-100 bg-[#fdf8f1] p-3.5'>
								<p className='text-xs font-medium text-slate-500'>
									Account Role
								</p>
								<p className='mt-1 text-base font-semibold text-slate-900 capitalize'>
									{user?.role || "User"}
								</p>
							</div>
						</div>

						<div className='flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-500'>
							<Lock size={14} className='text-slate-400 shrink-0 mt-0.5' />
							<span>
								Primary email and account role are locked for security.
								Click your avatar in the header above at any time to
								upload a new profile photo.
							</span>
						</div>
					</Panel>
				</div>
			</div>
		</DashboardShell>
	);
}
