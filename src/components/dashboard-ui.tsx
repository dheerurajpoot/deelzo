"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import AdminSidebar from "@/components/admin-sidebar";

/** Page frame: sidebar + padded content + consistent header. */
export function DashboardShell({
	role = "admin",
	title,
	description,
	breadcrumb,
	actions,
	children,
}: {
	role?: "admin" | "user";
	title: string;
	description?: string;
	breadcrumb?: string[];
	actions?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className='flex min-h-[calc(100vh-5rem)] bg-[#fdf8f1]'>
			<AdminSidebar role={role} />
			<main className='flex-1 min-w-0 md:ml-64 px-4 md:px-8 py-6 pb-24 md:pb-10'>
				<div className='max-w-[1400px] mx-auto'>
					<div className='mb-5 flex items-center justify-between gap-3 text-xs'>
						<div className='flex items-center gap-2'>
							<span className='rounded-md border border-slate-200 bg-white px-2 py-1 font-semibold uppercase tracking-wider text-slate-500'>{role === "admin" ? "Admin" : "Workspace"}</span>
							<span className='font-semibold text-slate-800 text-sm'>{title}</span>
						</div>
						<div className='flex items-center gap-2'>
							<Link href='/' className='rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5'>
								<span className='w-1.5 h-1.5 rounded-full bg-emerald-500' /> deelzo.com
							</Link>
							<Link href='/marketplace' className='rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700'>Marketplace</Link>
						</div>
					</div>
					<header className='mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
						<div className='min-w-0'>
							{breadcrumb && (
								<nav className='flex items-center gap-1 text-xs text-slate-500 mb-1.5'>
									{breadcrumb.map((b, i) => (
										<span key={b} className='flex items-center gap-1'>
											{i > 0 && <ChevronRight size={12} className='text-slate-300' />}
											<span className={i === breadcrumb.length - 1 ? "text-slate-700 font-medium" : ""}>{b}</span>
										</span>
									))}
								</nav>
							)}
							<h1 className='text-2xl font-semibold tracking-tight text-slate-900'>{title}</h1>
							{description && <p className='text-sm text-slate-500 mt-1'>{description}</p>}
						</div>
						{actions && <div className='flex flex-wrap items-center gap-2'>{actions}</div>}
					</header>
					{children}
				</div>
			</main>
		</div>
	);
}

const tones = {
	indigo: "bg-orange-50 text-orange-600",
	emerald: "bg-emerald-50 text-emerald-600",
	amber: "bg-amber-50 text-amber-600",
	rose: "bg-rose-50 text-rose-600",
	sky: "bg-sky-50 text-sky-600",
	violet: "bg-violet-50 text-violet-600",
	slate: "bg-slate-100 text-slate-600",
};
export type Tone = keyof typeof tones;

export function StatCard({
	label,
	value,
	icon: Icon,
	tone = "indigo",
	hint,
	href,
}: {
	label: string;
	value: ReactNode;
	icon: LucideIcon;
	tone?: Tone;
	hint?: ReactNode;
	href?: string;
}) {
	const body = (
		<div className='h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:border-slate-300'>
			<div className='flex items-start justify-between'>
				<p className='text-sm font-medium text-slate-500'>{label}</p>
				<span className={`w-9 h-9 rounded-lg flex items-center justify-center ${tones[tone]}`}>
					<Icon size={18} />
				</span>
			</div>
			<p className='mt-3 text-2xl font-semibold text-slate-900 tracking-tight'>{value}</p>
			{hint && <p className='mt-1 text-xs text-slate-500'>{hint}</p>}
		</div>
	);
	return href ? <Link href={href} className='block'>{body}</Link> : body;
}

/** White card section with title row. */
export function Panel({
	title,
	subtitle,
	action,
	children,
	className = "",
	flush = false,
}: {
	title?: string;
	subtitle?: string;
	action?: { label: string; href: string } | ReactNode;
	children: ReactNode;
	className?: string;
	flush?: boolean;
}) {
	const act =
		action && typeof action === "object" && "href" in (action as any) ? (
			<Link
				href={(action as any).href}
				className='text-sm font-medium text-orange-600 hover:text-orange-700 inline-flex items-center gap-1'>
				{(action as any).label} <ArrowUpRight size={14} />
			</Link>
		) : (
			(action as ReactNode)
		);
	return (
		<section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
			{title && (
				<div className='flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100'>
					<div>
						<h2 className='text-sm font-semibold text-slate-900'>{title}</h2>
						{subtitle && <p className='text-xs text-slate-500 mt-0.5'>{subtitle}</p>}
					</div>
					{act}
				</div>
			)}
			<div className={flush ? "" : "p-5"}>{children}</div>
		</section>
	);
}

const badgeTones: Record<string, string> = {
	active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
	published: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
	completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
	paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
	pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
	draft: "bg-slate-100 text-slate-600 ring-slate-500/20",
	processing: "bg-sky-50 text-sky-700 ring-sky-600/20",
	sold: "bg-violet-50 text-violet-700 ring-violet-600/20",
	rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
	cancelled: "bg-rose-50 text-rose-700 ring-rose-600/20",
	failed: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function StatusBadge({ status }: { status?: string }) {
	const s = (status || "unknown").toLowerCase();
	return (
		<span
			className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
				badgeTones[s] || "bg-slate-100 text-slate-600 ring-slate-500/20"
			}`}>
			{status || "unknown"}
		</span>
	);
}

export function EmptyState({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text?: string }) {
	return (
		<div className='flex flex-col items-center justify-center py-12 text-center'>
			<span className='w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3'>
				<Icon size={20} />
			</span>
			<p className='text-sm font-medium text-slate-700'>{title}</p>
			{text && <p className='text-xs text-slate-500 mt-1 max-w-xs'>{text}</p>}
		</div>
	);
}

/** Dark hero banner like the reference design. */
export function Hero({ title, subtitle, chips, children }: { title: ReactNode; subtitle?: string; chips?: string[]; children?: ReactNode }) {
	return (
		<div className='relative overflow-hidden rounded-2xl bg-[#0b1220] text-white p-6 md:p-8 mb-6 shadow-lg'>
			<div className='pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl' />
			<div className='relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between'>
				<div>
					{chips && (
						<div className='flex flex-wrap gap-2 mb-4'>
							{chips.map((c) => (
								<span key={c} className='rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300'>{c}</span>
							))}
						</div>
					)}
					<h2 className='text-2xl md:text-3xl font-semibold tracking-tight'>{title}</h2>
					{subtitle && <p className='mt-2 text-sm text-slate-400 max-w-xl'>{subtitle}</p>}
				</div>
				{children && <div className='flex flex-wrap gap-2'>{children}</div>}
			</div>
		</div>
	);
}

/** Toolbar for list pages: search + filters + actions, then a table card. */
export function TableCard({ children }: { children: ReactNode }) {
	return <div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>{children}</div>;
}
export const thCls = 'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/80';
export const tdCls = 'px-4 py-3 text-sm text-slate-700 align-middle';
