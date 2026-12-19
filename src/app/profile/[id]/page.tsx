"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Mail,
	MessageCircle,
	Star,
	TrendingUp,
	ShoppingBag,
	DollarSign,
	Loader2,
	CheckCircle,
	Shield,
	Eye,
	Phone,
	AlertCircle,
	Edit2,
	Save,
	X,
	BookOpen,
	ArrowRight,
	Calendar,
	MapPin,
	Building2,
	Share2,
	ChevronRight,
	Package,
} from "lucide-react";
import { userContext } from "@/context/userContext";
import { toast } from "sonner";
import { userService } from "@/services/userService";
import { listingService } from "@/services/listingService";
import { blogService } from "@/services/blogService";

export default function ProfilePage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const router = useRouter();
	const { user: currentUser } = userContext();
	const [user, setUser] = useState<any>(null);
	const [listings, setListings] = useState<any[]>([]);
	const [blogs, setBlogs] = useState<any[]>([]);
	const [ratings, setRatings] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [listingTab, setListingTab] = useState("all");
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isRateModalOpen, setIsRateModalOpen] = useState(false);
	const [selectedRating, setSelectedRating] = useState(5);
	const [hoverRating, setHoverRating] = useState(0);
	const [ratingComment, setRatingComment] = useState("");
	const [submittingRating, setSubmittingRating] = useState(false);
	const [editFormData, setEditFormData] = useState({
		name: "",
		email: "",
		phone: "",
		bio: "",
	});
	const [saving, setSaving] = useState(false);

	const isOwnProfile = Boolean(currentUser && currentUser._id === id);

	const fetchRatings = async () => {
		try {
			const list = await userService.getUserRatings(id);
			setRatings(Array.isArray(list) ? list : []);
			if (currentUser?._id) {
				const mine = (Array.isArray(list) ? list : []).find(
					(r: any) => r.raterId === currentUser._id || r._id === currentUser._id
				);
				if (mine) {
					setSelectedRating(Number(mine.rating) || 5);
					setRatingComment(mine.comment || "");
				}
			}
		} catch (err) {
			console.log(err);
		}
	};

	const fetchUserProfile = async () => {
		try {
			const [userData, sellerListingsRes] = await Promise.all([
				userService.getUser(id),
				listingService.getListings({ seller: id }),
			]);
			if (!userData) throw new Error("User not found");
			setUser(userData);

			const fetchedListings = sellerListingsRes?.listings || [];
			const embeddedListings = Array.isArray(userData.listings)
				? userData.listings
				: [];
			const merged = fetchedListings.length > 0 ? fetchedListings : embeddedListings;
			setListings(merged);

			setEditFormData({
				name: userData.name || "",
				email: userData.email || "",
				phone: userData.phone || "",
				bio: userData.bio || "",
			});
		} catch (err) {
			console.log(err);
		} finally {
			setLoading(false);
		}
	};

	const fetchBlogs = async () => {
		try {
			const allBlogs = await blogService.getBlogs();
			const authorMatches = (b: any) =>
				b.author === id ||
				b.author?._id === id ||
				(b.userId && b.userId === id);

			const isOwner =
				currentUser &&
				(currentUser._id === id || currentUser.role === "admin");

			const userBlogs = allBlogs.filter((b: any) => {
				if (!authorMatches(b)) return false;
				if (isOwner) return true;
				return b.status === "published";
			});
			setBlogs(userBlogs);
		} catch (err) {
			console.log(err);
		}
	};

	useEffect(() => {
		fetchUserProfile();
		fetchBlogs();
		fetchRatings();
	}, [id, currentUser?._id]);

	const handleOpenRateModal = () => {
		if (!currentUser) {
			router.push(`/login?redirect=${encodeURIComponent(`/profile/${id}`)}`);
			return;
		}
		if (isOwnProfile) {
			toast.error("You cannot rate your own profile");
			return;
		}
		setIsRateModalOpen(true);
	};

	const handleSubmitRating = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!currentUser || !user) return;
		setSubmittingRating(true);
		try {
			const res = await userService.rateUser(
				id,
				currentUser,
				selectedRating,
				ratingComment
			);
			setUser((prev: any) => ({
				...prev,
				rating: res.rating,
				reviews: res.reviews,
			}));
			setRatings(res.entries || []);
			setIsRateModalOpen(false);
			toast.success("Thank you! Your rating has been submitted.");
		} catch (err) {
			console.error("Failed to submit rating:", err);
			toast.error("Failed to submit rating. Please try again.");
		} finally {
			setSubmittingRating(false);
		}
	};

	const handleOpenEditDialog = () => {
		if (user) {
			setEditFormData({
				name: user.name || "",
				email: user.email || "",
				phone: user.phone || "",
				bio: user.bio || "",
			});
			setIsEditDialogOpen(true);
		}
	};

	const handleSaveProfile = async () => {
		if (!currentUser || !user) return;

		setSaving(true);
		try {
			await userService.updateUserProfile(id, {
				name: editFormData.name,
				email: editFormData.email,
				phone: editFormData.phone,
				bio: editFormData.bio,
			});

			setUser({ ...user, ...editFormData });
			if (currentUser._id === id) {
				const updatedUser = { ...currentUser, ...editFormData };
				localStorage.setItem("user", JSON.stringify(updatedUser));
			}
			toast.success("Profile updated successfully!");
			setIsEditDialogOpen(false);
			window.location.reload();
		} catch (error: any) {
			console.error("Failed to update profile:", error);
			toast.error("Failed to update profile");
		} finally {
			setSaving(false);
		}
	};

	const handleShare = () => {
		try {
			navigator.clipboard.writeText(window.location.href);
			toast.success("Profile link copied to clipboard");
		} catch {
			toast.error("Failed to copy link");
		}
	};

	if (loading) {
		return (
			<div className='flex items-center justify-center min-h-[75vh] bg-[#fdf8f1]'>
				<Loader2 className='h-10 w-10 animate-spin text-orange-500' />
			</div>
		);
	}

	if (!user) {
		return (
			<div className='min-h-[75vh] bg-[#fdf8f1] flex items-center justify-center p-4'>
				<div className='bg-white border border-slate-200 rounded-2xl shadow-sm max-w-md w-full p-8 text-center'>
					<AlertCircle className='h-12 w-12 text-slate-300 mx-auto mb-3' />
					<h1 className='text-xl font-bold text-slate-900 mb-1.5'>
						Profile Not Found
					</h1>
					<p className='text-sm text-slate-500 mb-6'>
						The user profile you&apos;re looking for doesn&apos;t exist.
					</p>
					<Link href='/marketplace'>
						<Button className='bg-[#0b1220] hover:bg-slate-800 text-white rounded-xl'>
							Back to Marketplace
						</Button>
					</Link>
				</div>
			</div>
		);
	}

	const activeListings = listings.filter((l: any) => l.status === "active").length;
	const soldListings = listings.filter((l: any) => l.status === "sold").length;
	const visibleListings = listings.filter((l: any) => {
		if (!isOwnProfile && currentUser?.role !== "admin") {
			if (l.status !== "active" && l.status !== "sold") return false;
		}
		if (listingTab === "all") return true;
		return l.status === listingTab;
	});

	return (
		<div className='min-h-screen bg-[#fdf8f1] pb-16'>
			{/* Dark Navy Profile Hero */}
			<section className='relative overflow-hidden bg-[#0b1220] text-white border-b border-white/10'>
				<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
				<div className='relative max-w-7xl mx-auto px-4 md:px-8 py-7 md:py-10'>
					{/* Breadcrumbs */}
					<nav className='flex items-center gap-1.5 text-xs text-slate-400 mb-6'>
						<Link href='/' className='hover:text-white transition-colors'>
							Home
						</Link>
						<ChevronRight size={13} className='text-slate-600' />
						<Link href='/marketplace' className='hover:text-white transition-colors'>
							Marketplace
						</Link>
						<ChevronRight size={13} className='text-slate-600' />
						<span className='text-slate-200 font-medium truncate'>
							{user.name || "Seller Profile"}
						</span>
					</nav>

					<div className='flex flex-col lg:flex-row lg:items-center justify-between gap-6'>
						<div className='flex flex-col sm:flex-row sm:items-center gap-5 min-w-0'>
							{/* Avatar */}
							<div className='relative w-20 h-20 sm:w-24 sm:h-24 shrink-0'>
								<div className='w-full h-full rounded-2xl bg-orange-500 border-2 border-white/20 flex items-center justify-center overflow-hidden shadow-lg'>
									{user.avatar ? (
										<img
											src={user.avatar}
											alt={user.name || "User"}
											className='w-full h-full object-cover'
										/>
									) : (
										<span className='text-3xl font-bold text-white'>
											{user.name?.charAt(0).toUpperCase() || "U"}
										</span>
									)}
								</div>
								{user.verified && (
									<span
										title='Verified Account'
										className='absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-emerald-500 rounded-full border-2 border-[#0b1220] flex items-center justify-center'>
										<CheckCircle size={13} className='text-white' />
									</span>
								)}
							</div>

							{/* Identity & Meta */}
							<div className='min-w-0 space-y-2'>
								<div className='flex flex-wrap items-center gap-2'>
									<h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-white'>
										{user.name || "Unknown User"}
									</h1>
									{user.verified && (
										<span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300'>
											<CheckCircle size={11} /> Verified
										</span>
									)}
									{user.role === "admin" && (
										<span className='inline-flex items-center gap-1 rounded-full bg-orange-500/20 border border-orange-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300'>
											<Shield size={11} /> Admin
										</span>
									)}
								</div>

								{user.bio && (
									<p className='text-sm text-slate-300 max-w-2xl leading-relaxed'>
										{user.bio}
									</p>
								)}

								<div className='flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400 pt-1'>
									<span className='inline-flex items-center gap-1 text-amber-400 font-semibold'>
										<Star size={13} className='fill-amber-400' />
										{(user.rating || 0).toFixed(1)} rating ({user.reviews ?? ratings.length} reviews)
									</span>
									{user.location && (
										<span className='inline-flex items-center gap-1.5'>
											<MapPin size={13} className='text-orange-400' />
											{user.location}
										</span>
									)}
									{user.company && (
										<span className='inline-flex items-center gap-1.5'>
											<Building2 size={13} className='text-slate-400' />
											{user.company}
										</span>
									)}
									{user.createdAt && (
										<span className='inline-flex items-center gap-1.5'>
											<Calendar size={13} className='text-slate-400' />
											Joined {new Date(user.createdAt).toLocaleDateString()}
										</span>
									)}
								</div>
							</div>
						</div>

						{/* Action Buttons */}
						<div className='flex flex-wrap items-center gap-2.5 shrink-0'>
							{isOwnProfile ? (
								<Button
									onClick={handleOpenEditDialog}
									className='bg-orange-600 hover:bg-orange-700 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-1.5 cursor-pointer'>
									<Edit2 size={14} />
									Edit Profile
								</Button>
							) : (
								<Button
									onClick={handleOpenRateModal}
									className='bg-orange-600 hover:bg-orange-700 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-1.5 cursor-pointer'>
									<Star size={14} className='fill-white' />
									Rate User
								</Button>
							)}
							{user.email && (
								<a href={`mailto:${user.email}`}>
									<Button
										variant='outline'
										className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-xl h-10 px-4 text-xs font-semibold gap-1.5 cursor-pointer'>
										<Mail size={14} />
										Email
									</Button>
								</a>
							)}
							{user.phone && (
								<a
									href={`https://wa.me/${user.phone.replace(/\D/g, "")}`}
									target='_blank'
									rel='noopener noreferrer'>
									<Button className='bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-1.5 cursor-pointer'>
										<MessageCircle size={14} />
										WhatsApp
									</Button>
								</a>
							)}
							<Button
								variant='outline'
								onClick={handleShare}
								className='bg-white/5 border-white/15 text-white hover:bg-white/10 hover:text-white rounded-xl h-10 px-3.5 text-xs font-semibold gap-1.5 cursor-pointer'>
								<Share2 size={14} />
								Share
							</Button>
						</div>
					</div>
				</div>
			</section>

			<div className='max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-10'>
				{/* Stats Row */}
				<div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
					{[
						{
							label: "Total Listings",
							value: listings.length,
							icon: ShoppingBag,
							tone: "bg-slate-100 text-slate-700",
						},
						{
							label: "Active Listings",
							value: activeListings,
							icon: TrendingUp,
							tone: "bg-emerald-50 text-emerald-600",
						},
						{
							label: "Sold Assets",
							value: soldListings,
							icon: CheckCircle,
							tone: "bg-orange-50 text-orange-600",
						},
						{
							label: "Total Sales",
							value: `$${(user.totalSales || 0).toLocaleString()}`,
							icon: DollarSign,
							tone: "bg-sky-50 text-sky-600",
						},
					].map((stat) => {
						const Icon = stat.icon;
						return (
							<div
								key={stat.label}
								className='rounded-xl border border-slate-200 bg-white p-5 shadow-xs'>
								<div className='flex items-start justify-between'>
									<p className='text-xs font-medium text-slate-500'>{stat.label}</p>
									<span
										className={`w-9 h-9 rounded-lg flex items-center justify-center ${stat.tone}`}>
										<Icon size={17} />
									</span>
								</div>
								<p className='mt-2.5 text-2xl font-bold text-[#0b1220]'>
									{stat.value}
								</p>
							</div>
						);
					})}
				</div>

				{/* Listings Section */}
				<section className='space-y-5'>
					<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-0.5'>
								Seller Portfolio
							</p>
							<h2 className='text-xl md:text-2xl font-bold text-[#0b1220]'>
								Marketplace Listings ({visibleListings.length})
							</h2>
						</div>

						<div className='flex flex-wrap gap-1.5'>
							{(isOwnProfile
								? ["all", "active", "sold", "pending", "draft"]
								: ["all", "active", "sold"]
							).map((tab) => (
								<button
									key={tab}
									type='button'
									onClick={() => setListingTab(tab)}
									className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
										listingTab === tab
											? "bg-[#0b1220] text-white"
											: "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
									}`}>
									{tab}
								</button>
							))}
						</div>
					</div>

					{visibleListings.length > 0 ? (
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
							{visibleListings.map((listing: any) => {
								const img = listing.thumbnail || listing.images?.[0];
								const sold = listing.status === "sold";
								return (
									<Link
										key={listing._id}
										href={`/marketplace/${listing.slug || listing._id}`}
										className='group'>
										<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
											<div className='relative h-44 bg-slate-100 overflow-hidden'>
												{img ? (
													<img
														src={img}
														alt={listing.title}
														className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
													/>
												) : (
													<div className='w-full h-full flex items-center justify-center'>
														<Package className='text-slate-300' size={36} />
													</div>
												)}
												<span
													className={`absolute top-3 right-3 rounded-full text-[10px] font-semibold px-2.5 py-0.5 capitalize text-white ${
														sold
															? "bg-rose-500"
															: listing.status === "active"
															? "bg-emerald-500"
															: "bg-amber-500"
													}`}>
													{listing.status}
												</span>
											</div>

											<div className='p-4 flex-1 flex flex-col'>
												<p className='text-[11px] font-semibold uppercase tracking-wide text-orange-600'>
													{listing.category}
												</p>
												<h3 className='mt-1 font-semibold text-slate-900 text-base line-clamp-2 group-hover:text-orange-600 transition-colors'>
													{listing.title}
												</h3>
												<div className='mt-auto pt-4 mt-4 border-t border-slate-100 flex items-center justify-between'>
													<div>
														<p className='text-[10px] text-slate-500'>Price</p>
														<p className='text-lg font-bold text-slate-900'>
															${Number(listing.price || 0).toLocaleString()}
														</p>
													</div>
													<span className='inline-flex items-center gap-1 text-xs text-slate-500'>
														<Eye size={13} /> {listing.views || 0} views
													</span>
												</div>
											</div>
										</article>
									</Link>
								);
							})}
						</div>
					) : (
						<div className='rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center'>
							<ShoppingBag size={36} className='mx-auto text-slate-300 mb-2' />
							<p className='text-sm font-semibold text-slate-700'>
								No listings in this category
							</p>
						</div>
					)}
				</section>

				{/* Published Blogs Section */}
				{blogs.length > 0 && (
					<section className='space-y-5 pt-4 border-t border-slate-200/80'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-widest text-orange-600 mb-0.5'>
								Insights &amp; Guides
							</p>
							<h2 className='text-xl md:text-2xl font-bold text-[#0b1220]'>
								Published Articles ({blogs.length})
							</h2>
						</div>

						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
							{blogs.map((blog: any) => (
								<Link
									key={blog._id}
									href={`/blogs/${blog.slug || blog._id}`}
									className='group'>
									<article className='h-full flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5'>
										{blog.image && (
											<div className='h-40 bg-slate-100 overflow-hidden'>
												<img
													src={blog.image}
													alt={blog.title}
													className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
												/>
											</div>
										)}
										<div className='p-4 flex-1 flex flex-col'>
											<div className='flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5'>
												<span className='font-semibold uppercase text-orange-600'>
													{blog.category || "Article"}
												</span>
												<span>{new Date(blog.createdAt).toLocaleDateString()}</span>
											</div>
											<h3 className='font-semibold text-slate-900 text-base line-clamp-2 group-hover:text-orange-600 transition-colors'>
												{blog.title}
											</h3>
											<p className='mt-1.5 text-xs text-slate-500 line-clamp-2'>
												{blog.seo?.metaDescription ||
													blog.content?.replace(/<[^>]*>?/gm, "").slice(0, 120)}
											</p>
											<span className='mt-auto pt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-600'>
												Read article <ArrowRight size={13} />
											</span>
										</div>
									</article>
								</Link>
							))}
						</div>
					</section>
				)}

				{/* Ratings & Reviews Section */}
				<section className='mt-12 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
					<div className='px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
						<div className='flex items-center gap-3'>
							<div className='w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0'>
								<Star size={18} className='text-amber-500 fill-amber-500' />
							</div>
							<div>
								<h2 className='text-base sm:text-lg font-bold text-slate-900'>
									Ratings &amp; Reviews ({user.reviews ?? ratings.length})
								</h2>
								<div className='flex items-center gap-2 text-xs text-slate-500 mt-0.5'>
									<span className='font-semibold text-slate-900'>
										{(user.rating || 0).toFixed(1)} / 5.0
									</span>
									<div className='flex items-center gap-0.5'>
										{[1, 2, 3, 4, 5].map((s) => (
											<Star
												key={s}
												size={12}
												className={
													s <= Math.round(user.rating || 0)
														? "text-amber-500 fill-amber-500"
														: "text-slate-300"
												}
											/>
										))}
									</div>
								</div>
							</div>
						</div>
						{!isOwnProfile && (
							<Button
								onClick={handleOpenRateModal}
								size='sm'
								className='bg-[#0b1220] hover:bg-slate-800 text-white rounded-xl h-9 px-4 text-xs font-semibold gap-1.5 cursor-pointer self-start sm:self-auto'>
								<Star size={13} className='text-amber-400 fill-amber-400' />
								{ratings.some((r) => r.raterId === currentUser?._id)
									? "Update Your Rating"
									: "Leave a Rating"}
							</Button>
						)}
					</div>

					{ratings.length === 0 ? (
						<div className='p-8 text-center'>
							<Star size={28} className='text-slate-300 mx-auto mb-2' />
							<p className='text-sm font-medium text-slate-700'>No reviews yet</p>
							<p className='text-xs text-slate-500 mt-0.5'>
								{isOwnProfile
									? "Reviews from buyers and community members will appear here."
									: "Be the first to rate your experience with this user."}
							</p>
						</div>
					) : (
						<div className='divide-y divide-slate-100'>
							{ratings.map((rev: any) => (
								<div key={rev._id} className='p-4 sm:p-5 flex items-start gap-3.5'>
									<div className='w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0 overflow-hidden'>
										{rev.raterAvatar ? (
											<img
												src={rev.raterAvatar}
												alt={rev.raterName}
												className='w-full h-full object-cover'
											/>
										) : (
											(rev.raterName || "M").charAt(0).toUpperCase()
										)}
									</div>
									<div className='min-w-0 flex-1'>
										<div className='flex flex-wrap items-center justify-between gap-2'>
											<p className='text-sm font-semibold text-slate-900'>
												{rev.raterName || "Deelzo Member"}
											</p>
											<span className='text-[11px] text-slate-400'>
												{rev.updatedAt || rev.createdAt
													? new Date(rev.updatedAt || rev.createdAt).toLocaleDateString()
													: ""}
											</span>
										</div>
										<div className='flex items-center gap-0.5 mt-1'>
											{[1, 2, 3, 4, 5].map((s) => (
												<Star
													key={s}
													size={12}
													className={
														s <= (Number(rev.rating) || 0)
															? "text-amber-500 fill-amber-500"
															: "text-slate-200"
													}
												/>
											))}
										</div>
										{rev.comment && (
											<p className='mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed'>
												{rev.comment}
											</p>
										)}
									</div>
								</div>
							))}
						</div>
					)}
				</section>
			</div>

			{/* Rate User Modal */}
			{isRateModalOpen && (
				<div
					className='fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4'
					onClick={() => setIsRateModalOpen(false)}>
					<div
						className='w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden'
						onClick={(e) => e.stopPropagation()}>
						<div className='flex items-center justify-between bg-[#0b1220] text-white px-6 py-4'>
							<div className='flex items-center gap-2'>
								<Star size={16} className='text-amber-400 fill-amber-400' />
								<h2 className='text-base font-semibold'>Rate {user.name || "User"}</h2>
							</div>
							<button
								type='button'
								onClick={() => setIsRateModalOpen(false)}
								className='text-slate-400 hover:text-white cursor-pointer'>
								<X size={18} />
							</button>
						</div>

						<form onSubmit={handleSubmitRating} className='p-6 space-y-5'>
							<div className='text-center'>
								<p className='text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3'>
									Select Your Rating
								</p>
								<div className='flex items-center justify-center gap-2'>
									{[1, 2, 3, 4, 5].map((starVal) => {
										const active = starVal <= (hoverRating || selectedRating);
										return (
											<button
												key={starVal}
												type='button'
												onMouseEnter={() => setHoverRating(starVal)}
												onMouseLeave={() => setHoverRating(0)}
												onClick={() => setSelectedRating(starVal)}
												className='p-1 transition-transform hover:scale-110 cursor-pointer'
												aria-label={`Rate ${starVal} stars`}>
												<Star
													size={30}
													className={
														active
															? "text-amber-500 fill-amber-500"
															: "text-slate-200"
													}
												/>
											</button>
										);
									})}
								</div>
								<p className='text-xs font-medium text-slate-600 mt-2'>
									{selectedRating} out of 5 stars
								</p>
							</div>

							<div>
								<Label htmlFor='ratingComment' className='text-xs font-semibold text-slate-700'>
									Review Comment (Optional)
								</Label>
								<textarea
									id='ratingComment'
									rows={3}
									value={ratingComment}
									onChange={(e) => setRatingComment(e.target.value)}
									placeholder='Share your experience communicating or trading with this user...'
									className='mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none'
								/>
							</div>

							<div className='flex justify-end gap-2 pt-1'>
								<Button
									type='button'
									variant='outline'
									onClick={() => setIsRateModalOpen(false)}>
									Cancel
								</Button>
								<Button
									type='submit'
									disabled={submittingRating}
									className='bg-orange-600 hover:bg-orange-700 text-white gap-1.5 cursor-pointer'>
									{submittingRating ? (
										<Loader2 size={15} className='animate-spin' />
									) : (
										<Star size={15} className='fill-white' />
									)}
									Submit Rating
								</Button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* Edit Profile Modal */}
			{isEditDialogOpen && (
				<div
					className='fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4'
					onClick={() => setIsEditDialogOpen(false)}>
					<div
						className='w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden'
						onClick={(e) => e.stopPropagation()}>
						<div className='flex items-center justify-between bg-[#0b1220] text-white px-6 py-4'>
							<div className='flex items-center gap-2'>
								<Edit2 size={16} className='text-orange-400' />
								<h2 className='text-base font-semibold'>Edit Profile</h2>
							</div>
							<button
								type='button'
								onClick={() => setIsEditDialogOpen(false)}
								className='text-slate-400 hover:text-white cursor-pointer'>
								<X size={18} />
							</button>
						</div>

						<div className='p-6 space-y-4'>
							<div>
								<Label htmlFor='name' className='text-xs font-semibold text-slate-700'>
									Name
								</Label>
								<Input
									id='name'
									value={editFormData.name}
									onChange={(e) =>
										setEditFormData({ ...editFormData, name: e.target.value })
									}
									className='mt-1.5 h-10 border-slate-200'
								/>
							</div>
							<div>
								<Label htmlFor='email' className='text-xs font-semibold text-slate-700'>
									Email
								</Label>
								<Input
									id='email'
									type='email'
									value={editFormData.email}
									onChange={(e) =>
										setEditFormData({ ...editFormData, email: e.target.value })
									}
									className='mt-1.5 h-10 border-slate-200'
								/>
							</div>
							<div>
								<Label htmlFor='phone' className='text-xs font-semibold text-slate-700'>
									Phone
								</Label>
								<Input
									id='phone'
									value={editFormData.phone}
									onChange={(e) =>
										setEditFormData({ ...editFormData, phone: e.target.value })
									}
									className='mt-1.5 h-10 border-slate-200'
								/>
							</div>
							<div>
								<Label htmlFor='bio' className='text-xs font-semibold text-slate-700'>
									Bio
								</Label>
								<textarea
									id='bio'
									rows={3}
									value={editFormData.bio}
									onChange={(e) =>
										setEditFormData({ ...editFormData, bio: e.target.value })
									}
									className='mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500'
								/>
							</div>
							<div className='flex justify-end gap-2 pt-2'>
								<Button
									variant='outline'
									onClick={() => setIsEditDialogOpen(false)}>
									Cancel
								</Button>
								<Button
									onClick={handleSaveProfile}
									disabled={saving}
									className='bg-orange-600 hover:bg-orange-700 text-white gap-1.5 cursor-pointer'>
									{saving ? (
										<Loader2 size={15} className='animate-spin' />
									) : (
										<Save size={15} />
									)}
									Save Changes
								</Button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
