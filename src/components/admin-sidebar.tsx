"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
	LayoutDashboard,
	FileText,
	Users,
	LogOut,
	BookOpen,
	Plus,
	User,
	ShoppingBag,
	ShoppingBasket,
	Tag,
	Store,
	ExternalLink,
	type LucideIcon,
} from "lucide-react";
import { userContext } from "@/context/userContext";

interface AdminSidebarProps {
	role?: "admin" | "user";
}

export interface MenuItem {
	icon: LucideIcon;
	label: string;
	href: string;
}

// Export flat menu items so they can be used by mobile-bottom-nav
export const adminMenuItems: MenuItem[] = [
	{ icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
	{ icon: FileText, label: "Listings", href: "/admin/listings" },
	{ icon: ShoppingBag, label: "Products", href: "/admin/products" },
	{ icon: ShoppingBasket, label: "Orders", href: "/admin/orders" },
	{ icon: Tag, label: "Coupons", href: "/admin/coupons" },
	{ icon: Users, label: "Users", href: "/admin/users" },
	{ icon: BookOpen, label: "Blogs", href: "/admin/blogs" },
];

export const userMenuItems: MenuItem[] = [
	{ icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
	{ icon: Plus, label: "Listings", href: "/dashboard/listings" },
	{ icon: ShoppingBag, label: "Orders", href: "/dashboard/orders" },
	{ icon: BookOpen, label: "My Blogs", href: "/dashboard/blogs" },
	{ icon: User, label: "Profile", href: "/dashboard/profile" },
];

const adminGroups: { title: string; items: MenuItem[] }[] = [
	{
		title: "Admin Center",
		items: [
			{ icon: LayoutDashboard, label: "Admin Overview", href: "/admin" },
			{ icon: FileText, label: "All Listings", href: "/admin/listings" },
			{ icon: ShoppingBag, label: "Products", href: "/admin/products" },
			{ icon: ShoppingBasket, label: "All Orders", href: "/admin/orders" },
			{ icon: Tag, label: "Coupons", href: "/admin/coupons" },
			{ icon: Users, label: "Users", href: "/admin/users" },
			{ icon: BookOpen, label: "All Blogs", href: "/admin/blogs" },
		],
	},
];

const userGroups: { title: string; items: MenuItem[] }[] = [
	{
		title: "My Workspace",
		items: [
			{ icon: LayoutDashboard, label: "My Dashboard", href: "/dashboard" },
			{ icon: Plus, label: "My Listings", href: "/dashboard/listings" },
			{ icon: ShoppingBag, label: "My Orders", href: "/dashboard/orders" },
			{ icon: BookOpen, label: "My Blogs", href: "/dashboard/blogs" },
			{ icon: User, label: "Profile", href: "/dashboard/profile" },
		],
	},
];

export default function AdminSidebar({ role = "admin" }: AdminSidebarProps) {
	const { signOut, user } = userContext();
	const pathname = usePathname();

	const isAdmin = role === "admin" || user?.role === "admin";
	const groups = isAdmin ? [...adminGroups, ...userGroups] : userGroups;
	const accent = "bg-orange-500";

	const handleLogout = async () => {
		await signOut();
		window.location.href = "/";
	};

	return (
		<aside className='fixed left-0 top-20 h-[calc(100vh-5rem)] w-64 bg-[#0b1220] text-slate-300 border-r border-white/5 z-40 hidden md:flex flex-col'>
			{/* Workspace label */}
			<div className='px-5 pt-5 pb-4 border-b border-slate-800/80'>
				<Link href='/' className='flex items-center gap-2.5'>
					<Image src='/plogo.png' alt='Deelzo' width={32} height={32} className='rounded-md bg-white p-0.5' />
					<div className='leading-tight'>
						<p className='text-sm font-semibold text-white'>Deelzo</p>
						<p className='text-[11px] text-slate-500'>{isAdmin ? "Admin Console" : "Seller Workspace"}</p>
					</div>
				</Link>
			</div>

			{/* Navigation */}
			<nav className='flex-1 overflow-y-auto px-3 py-4 space-y-6'>
				{groups.map((group) => (
					<div key={group.title}>
						<p className='px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500'>
							{group.title}
						</p>
						<div className='space-y-0.5'>
							{group.items.map((item) => {
								const Icon = item.icon;
								const isRoot = item.href === "/admin" || item.href === "/dashboard";
								const isActive = isRoot
									? pathname === item.href
									: pathname === item.href || pathname.startsWith(item.href + "/");
								return (
									<Link
										key={item.href}
										href={item.href}
										className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
											isActive
												? "bg-orange-500/10 text-white ring-1 ring-orange-500/30"
												: "text-slate-400 hover:bg-white/5 hover:text-white"
										}`}>
										{isActive && (
											<span className={`absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full ${accent}`} />
										)}
										<Icon
											size={17}
											className={isActive ? "text-orange-400" : "text-slate-500 group-hover:text-slate-300"}
										/>
										{item.label}
									</Link>
								);
							})}
						</div>
					</div>
				))}

				<div>
					<p className='px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500'>Shortcuts</p>
					<Link
						href='/marketplace'
						className='flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-colors'>
						<Store size={17} className='text-slate-500' />
						Marketplace
						<ExternalLink size={12} className='ml-auto text-slate-600' />
					</Link>
				</div>
			</nav>

			{/* User card */}
			<div className='border-t border-slate-800/80 p-3'>
				{user && (
					<div className='flex items-center gap-3 rounded-lg px-2 py-2'>
						<div className={`w-9 h-9 rounded-full ${accent} text-white flex items-center justify-center font-semibold text-sm shrink-0`}>
							{user.name?.charAt(0).toUpperCase() || "U"}
						</div>
						<div className='min-w-0 flex-1'>
							<p className='text-sm font-medium text-white truncate'>{user.name || "User"}</p>
							<p className='text-[11px] text-slate-500 truncate'>{user.email || (isAdmin ? "Administrator" : "Member")}</p>
						</div>
						<button
							onClick={handleLogout}
							title='Sign out'
							className='p-2 rounded-md text-slate-500 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer'>
							<LogOut size={16} />
						</button>
					</div>
				)}
			</div>
		</aside>
	);
}
