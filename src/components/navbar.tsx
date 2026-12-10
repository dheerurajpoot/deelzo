"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
	Menu,
	X,
	LogOut,
	ShoppingBag,
	BookOpen,
	LayoutDashboard,
	Shield,
	Book,
	Briefcase,
	Store,
	ArrowRight,
} from "lucide-react";
import { userContext } from "@/context/userContext";
import { useCart } from "@/context/CartContext";
import Image from "next/image";

export default function Navbar() {
	const router = useRouter();
	const pathname = usePathname();
	const [isOpen, setIsOpen] = useState(false);
	const { user, signOut } = userContext();
	const { itemCount } = useCart();

	const handleLogout = async () => {
		await signOut();
		setIsOpen(false);
		router.push("/");
	};

	const navLinks = [
		{ href: "/marketplace", label: "Marketplace", icon: Store },
		{ href: "/shop", label: "Shop", icon: ShoppingBag },
		{ href: "/services", label: "Services", icon: Briefcase },
		{ href: "/blogs", label: "Blogs", icon: Book },
		{ href: "/guide", label: "Guide", icon: BookOpen },
	];

	const hideAnnouncement =
		pathname?.startsWith("/admin") || pathname?.startsWith("/dashboard");

	return (
		<header className='sticky top-0 z-50'>
			{/* Top Announcement Strip */}
			{!hideAnnouncement && (
				<div className='bg-[#0b1220] text-slate-300 border-b border-white/10 px-4 py-1.5 text-[11px] sm:text-xs'>
					<div className='max-w-7xl mx-auto flex items-center justify-center gap-2 text-center'>
						<span className='rounded bg-orange-500/20 border border-orange-500/40 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-300 shrink-0'>
							NEW
						</span>
						<span className='truncate'>
							Buy &amp; sell verified digital assets, scripts &amp; tools with a low 5% platform fee
						</span>
						<Link
							href='/marketplace'
							className='inline-flex items-center gap-1 font-semibold text-white hover:text-orange-300 transition-colors shrink-0'>
							Explore <ArrowRight size={12} />
						</Link>
					</div>
				</div>
			)}

			{/* Main Navigation */}
			<nav className='bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8'>
					<div className='flex justify-between items-center h-16 md:h-[72px]'>
						{/* Logo */}
						<Link href='/' className='flex items-center gap-2 group shrink-0'>
							<Image
								src='/plogo.png'
								alt='Deelzo'
								width={116}
								height={36}
								className='transition-transform duration-300 group-hover:scale-[1.03]'
							/>
						</Link>

						{/* Desktop Menu */}
						<div className='hidden md:flex items-center gap-1'>
							{navLinks.map((link) => {
								const isActive =
									pathname === link.href ||
									pathname?.startsWith(link.href + "/");
								return (
									<Link
										key={link.href}
										href={link.href}
										className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
											isActive
												? "text-orange-600 bg-orange-50/80"
												: "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
										}`}>
										{link.label}
										{isActive && (
											<span className='absolute bottom-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-orange-500 rounded-full' />
										)}
									</Link>
								);
							})}
						</div>

						{/* Cart & Auth Buttons */}
						<div className='hidden md:flex items-center gap-2.5'>
							<Link
								href='/shop/cart'
								aria-label='Shopping cart'
								className='relative p-2 text-slate-600 hover:text-orange-600 hover:bg-slate-100 rounded-lg transition-colors'>
								<ShoppingBag size={20} />
								{itemCount > 0 && (
									<span className='absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] font-bold text-white'>
										{itemCount}
									</span>
								)}
							</Link>

							<div className='w-px h-5 bg-slate-200 mx-1' />

							{user ? (
								<div className='flex items-center gap-2'>
									{user.role === "admin" && (
										<Link href='/admin'>
											<Button
												variant='outline'
												size='sm'
												className='border-orange-200 text-orange-700 hover:bg-orange-50 gap-1.5 rounded-full px-3.5 cursor-pointer'>
												<Shield size={14} />
												Admin
											</Button>
										</Link>
									)}
									<Link href='/dashboard'>
										<Button
											size='sm'
											className='bg-[#0b1220] hover:bg-slate-800 text-white gap-1.5 rounded-full px-4 cursor-pointer'>
											<LayoutDashboard size={14} />
											Dashboard
										</Button>
									</Link>
									<Button
										onClick={handleLogout}
										variant='ghost'
										size='icon'
										title='Sign out'
										className='text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer'>
										<LogOut size={17} />
									</Button>
								</div>
							) : (
								<div className='flex items-center gap-2'>
									<Link
										href='/login'
										className='px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors'>
										Sign In
									</Link>
									<Link href='/signup'>
										<Button
											size='sm'
											className='bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 h-9 font-medium gap-1.5 shadow-sm cursor-pointer'>
											Get Started
											<ArrowRight size={14} />
										</Button>
									</Link>
								</div>
							)}
						</div>

						{/* Mobile Menu Trigger */}
						<div className='md:hidden flex items-center gap-2'>
							<Link
								href='/shop/cart'
								aria-label='Shopping cart'
								className='relative p-2 text-slate-600 hover:bg-slate-100 rounded-lg'>
								<ShoppingBag size={20} />
								{itemCount > 0 && (
									<span className='absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] font-bold text-white'>
										{itemCount}
									</span>
								)}
							</Link>
							{user && (
								<Link href='/dashboard'>
									<Button
										size='sm'
										className='h-8 px-3 rounded-full bg-[#0b1220] text-white text-xs'>
										Dashboard
									</Button>
								</Link>
							)}
							<button
								onClick={() => setIsOpen(!isOpen)}
								aria-label='Toggle menu'
								className='p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer'>
								{isOpen ? <X size={22} /> : <Menu size={22} />}
							</button>
						</div>
					</div>
				</div>

				{/* Mobile Menu Drawer */}
				{isOpen && (
					<div className='md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg'>
						{navLinks.map((link) => {
							const Icon = link.icon;
							const isActive =
								pathname === link.href ||
								pathname?.startsWith(link.href + "/");
							return (
								<Link
									key={link.href}
									href={link.href}
									onClick={() => setIsOpen(false)}
									className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
										isActive
											? "bg-orange-50 text-orange-700"
											: "text-slate-700 hover:bg-slate-50"
									}`}>
									<Icon size={17} />
									{link.label}
								</Link>
							);
						})}

						<div className='pt-3 mt-2 border-t border-slate-100 space-y-2'>
							{user ? (
								<>
									{user.role === "admin" && (
										<Link href='/admin' onClick={() => setIsOpen(false)} className='block'>
											<Button
												variant='outline'
												className='w-full justify-start gap-2 border-orange-200 text-orange-700'>
												<Shield size={16} />
												Admin Console
											</Button>
										</Link>
									)}
									<Button
										onClick={handleLogout}
										variant='outline'
										className='w-full justify-start gap-2 border-rose-200 text-rose-600 hover:bg-rose-50'>
										<LogOut size={16} />
										Sign Out
									</Button>
								</>
							) : (
								<div className='grid grid-cols-2 gap-2'>
									<Link href='/login' onClick={() => setIsOpen(false)}>
										<Button variant='outline' className='w-full rounded-xl'>
											Sign In
										</Button>
									</Link>
									<Link href='/signup' onClick={() => setIsOpen(false)}>
										<Button className='w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white'>
											Get Started
										</Button>
									</Link>
								</div>
							)}
						</div>
					</div>
				)}
			</nav>
		</header>
	);
}
