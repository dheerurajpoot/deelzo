import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(req: NextRequest) {
	const { searchParams } = new URL(req.url);
	const title =
		searchParams.get("title")?.slice(0, 90) ||
		"Buy & Sell Verified Digital Assets";
	const subtitle =
		searchParams.get("subtitle")?.slice(0, 150) ||
		"Websites, YouTube channels, SaaS apps, and production-ready code scripts — escrow protected.";
	const badge = searchParams.get("badge")?.slice(0, 40) || "DEELZO.COM";
	const price = searchParams.get("price")?.slice(0, 24) || "";
	const meta = searchParams.get("meta")?.slice(0, 60) || "5% Low Fee • Verified Metrics • Instant Delivery";

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					backgroundColor: "#0b1220",
					color: "#ffffff",
					padding: "56px 64px",
					fontFamily: "sans-serif",
					position: "relative",
				}}>
				{/* Top Bar */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}>
					<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
						<div
							style={{
								width: "42px",
								height: "42px",
								borderRadius: "10px",
								backgroundColor: "#f97316",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: "22px",
								fontWeight: 800,
								color: "#ffffff",
							}}>
							D
						</div>
						<span style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "-0.02em" }}>
							Deelzo
						</span>
					</div>

					<div
						style={{
							display: "flex",
							alignItems: "center",
							backgroundColor: "rgba(249, 115, 22, 0.16)",
							border: "1px solid rgba(249, 115, 22, 0.45)",
							color: "#fdba74",
							borderRadius: "999px",
							padding: "8px 18px",
							fontSize: "16px",
							fontWeight: 700,
							letterSpacing: "0.06em",
							textTransform: "uppercase",
						}}>
						{badge}
					</div>
				</div>

				{/* Center Headline */}
				<div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
					<div
						style={{
							fontSize: title.length > 52 ? "46px" : "56px",
							fontWeight: 800,
							lineHeight: 1.12,
							letterSpacing: "-0.03em",
							color: "#ffffff",
						}}>
						{title}
					</div>
					<div
						style={{
							fontSize: "22px",
							lineHeight: 1.45,
							color: "#94a3b8",
						}}>
						{subtitle}
					</div>
				</div>

				{/* Footer Strip */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						borderTop: "1px solid rgba(255,255,255,0.12)",
						paddingTop: "24px",
					}}>
					<div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "18px", color: "#cbd5e1" }}>
						<div
							style={{
								width: "10px",
								height: "10px",
								borderRadius: "999px",
								backgroundColor: "#10b981",
							}}
						/>
						<span>{meta}</span>
					</div>

					{price ? (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								backgroundColor: "#f97316",
								color: "#ffffff",
								borderRadius: "12px",
								padding: "10px 22px",
								fontSize: "24px",
								fontWeight: 800,
							}}>
							{price}
						</div>
					) : (
						<div style={{ fontSize: "18px", fontWeight: 600, color: "#fb923c" }}>
							deelzo.com
						</div>
					)}
				</div>
			</div>
		),
		{
			width: 1200,
			height: 630,
		}
	);
}
