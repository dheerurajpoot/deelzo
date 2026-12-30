"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
	Plus,
} from "lucide-react";
import { userContext } from "@/context/userContext";
import { useCart } from "@/context/CartContext";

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

	return (
		<header className='sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/75'>
			<nav className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8'>
				<div className='flex justify-between items-center h-16'>
					{/* Brand Logo */}
					<Link href='/' className='flex items-center group shrink-0'>
						<Image
							src='/plogo.png'
							alt='Deelzo'
							width={116}
							height={36}
							priority
							className='h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]'
						/>
					</Link>

					{/* Desktop Nav Links */}
					<div className='hidden md:flex items-center gap-1'>
						{navLinks.map((link) => {
							const isActive =
								pathname === link.href || pathname?.startsWith(link.href + "/");
							return (
								<Link
									key={link.href}
									href={link.href}
									className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
										isActive
											? "text-emerald-800 bg-emerald-50/80"
											: "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
									}`}>
									{link.label}
									{isActive && (
										<span className='absolute bottom-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-emerald-700 rounded-full' />
									)}
								</Link>
							);
						})}
					</div>

					{/* Right Actions */}
					<div className='hidden md:flex items-center gap-2.5'>
						<Link
							href='/shop/cart'
							aria-label='Shopping cart'
							className='relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/60 rounded-lg transition-colors'>
							<ShoppingBag size={19} />
							{itemCount > 0 && (
								<span className='absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-bold text-white'>
									{itemCount}
								</span>
							)}
						</Link>

						{user ? (
							<div className='flex items-center gap-2'>
								{user.role === "admin" && (
									<Link href='/admin'>
										<Button
											variant='outline'
											size='sm'
											className='border-emerald-200 text-emerald-800 hover:bg-emerald-50 gap-1.5 rounded-lg px-3 cursor-pointer'>
											<Shield size={14} />
											Admin
										</Button>
									</Link>
								)}
								<Link href='/dashboard'>
									<Button
										variant='outline'
										size='sm'
										className='border-slate-200 text-slate-800 hover:bg-slate-50 gap-1.5 rounded-lg px-3.5 cursor-pointer'>
										<LayoutDashboard size={14} />
										Dashboard
									</Button>
								</Link>
								<Link href='/dashboard/create-listing'>
									<Button
										size='sm'
										className='bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg px-4 h-9 font-semibold gap-1.5 shadow-sm cursor-pointer'>
										List an Asset
										<ArrowRight size={14} />
									</Button>
								</Link>
								<Button
									onClick={handleLogout}
									variant='ghost'
									size='icon'
									title='Sign out'
									className='text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer'>
									<LogOut size={16} />
								</Button>
							</div>
						) : (
							<div className='flex items-center gap-2'>
								<Link
									href='/login'
									className='px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors'>
									Sign In
								</Link>
								<Link href='/dashboard/create-listing'>
									<Button
										size='sm'
										className='bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg px-4 h-9 font-semibold gap-1.5 shadow-sm cursor-pointer'>
										List an Asset
										<ArrowRight size={14} />
									</Button>
								</Link>
							</div>
						)}
					</div>

					{/* Mobile Controls */}
					<div className='md:hidden flex items-center gap-1.5'>
						<Link
							href='/shop/cart'
							aria-label='Shopping cart'
							className='relative p-2 text-slate-600 hover:bg-slate-100 rounded-lg'>
							<ShoppingBag size={20} />
							{itemCount > 0 && (
								<span className='absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-bold text-white'>
									{itemCount}
								</span>
							)}
						</Link>
						{user ? (
							<Link href='/dashboard'>
								<Button
									size='sm'
									className='h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold'>
									Dashboard
								</Button>
							</Link>
						) : (
							<Link href='/dashboard/create-listing'>
								<Button
									size='sm'
									className='h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold gap-1'>
									<Plus size={13} /> List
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

				{/* Mobile Drawer */}
				{isOpen && (
					<div className='md:hidden border-t border-slate-200 bg-white py-4 space-y-1.5'>
						{navLinks.map((link) => {
							const Icon = link.icon;
							const isActive =
								pathname === link.href || pathname?.startsWith(link.href + "/");
							return (
								<Link
									key={link.href}
									href={link.href}
									onClick={() => setIsOpen(false)}
									className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
										isActive
											? "bg-emerald-50 text-emerald-800"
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
									<Link
										href='/dashboard/create-listing'
										onClick={() => setIsOpen(false)}
										className='block'>
										<Button className='w-full bg-emerald-700 hover:bg-emerald-800 text-white gap-2'>
											List an Asset <ArrowRight size={14} />
										</Button>
									</Link>
									{user.role === "admin" && (
										<Link href='/admin' onClick={() => setIsOpen(false)} className='block'>
											<Button
												variant='outline'
												className='w-full justify-start gap-2 border-emerald-200 text-emerald-800'>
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
										<Button className='w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white'>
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
