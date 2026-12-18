import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(req: NextRequest) {
	const { searchParams } = new URL(req.url);
	const title =
		searchParams.get("title")?.slice(0, 85) ||
		"Buy & Sell Verified Digital Assets";
	const subtitle =
		searchParams.get("subtitle")?.slice(0, 140) ||
		"Verified websites, YouTube channels, SaaS apps, and production-ready code scripts.";
	const badge = searchParams.get("badge")?.slice(0, 36) || "DEELZO.COM";
	const price = searchParams.get("price")?.slice(0, 24) || "";
	const meta =
		searchParams.get("meta")?.slice(0, 70) ||
		"5% Low Fee • Verified Metrics • Escrow Protected";
	const img = searchParams.get("img") || "";
	const safeImg = /^https:\/\//i.test(img) ? img : "";

	const highlights = [
		{ k: "ASSETS", v: "Websites & Apps" },
		{ k: "HANDOVER", v: "Escrow Safe" },
		{ k: "COMMUNITY", v: "10,000+ Users" },
	];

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
					backgroundImage:
						"radial-gradient(circle at 88% 15%, rgba(249,115,22,0.28) 0%, rgba(11,18,32,0) 48%), radial-gradient(circle at 12% 85%, rgba(59,130,246,0.18) 0%, rgba(11,18,32,0) 45%)",
						"radial-gradient(circle at 88% 15%, rgba(249,115,22,0.30) 0%, rgba(11,18,32,0) 48%), radial-gradient(circle at 12% 85%, rgba(59,130,246,0.20) 0%, rgba(11,18,32,0) 45%)",
					color: "#ffffff",
					padding: "48px 56px",
					fontFamily: "sans-serif",
				}}>
				{/* Top Header */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}>
					<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
						<div
							style={{
								width: "46px",
								height: "46px",
								borderRadius: "12px",
								backgroundColor: "#f97316",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: "24px",
								fontWeight: 800,
								color: "#ffffff",
							}}>
							D
						</div>
						<div style={{ display: "flex", flexDirection: "column" }}>
							<span style={{ fontSize: "26px", fontWeight: 800, letterSpacing: "-0.02em" }}>
								Deelzo
							</span>
							<span style={{ fontSize: "13px", color: "#94a3b8" }}>
								Verified Digital Assets Marketplace
							</span>
						</div>
					</div>

					<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
						{price ? (
							<div
								style={{
									display: "flex",
									alignItems: "center",
									backgroundColor: "#f97316",
									color: "#ffffff",
									borderRadius: "12px",
									padding: "10px 20px",
									fontSize: "24px",
									fontWeight: 800,
								}}>
								{price}
							</div>
						) : null}
						<div
							style={{
								display: "flex",
								alignItems: "center",
								backgroundColor: "rgba(249, 115, 22, 0.16)",
								border: "1px solid rgba(249, 115, 22, 0.45)",
								color: "#fdba74",
								borderRadius: "999px",
								padding: "9px 18px",
								fontSize: "15px",
								fontWeight: 700,
								letterSpacing: "0.06em",
								textTransform: "uppercase",
							}}>
							{badge}
						</div>
					</div>
				</div>

				{/* Middle Split Content */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "40px",
					}}>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "16px",
							flex: 1,
						}}>
						<div
							style={{
								fontSize: title.length > 48 ? "40px" : "48px",
								fontWeight: 800,
								lineHeight: 1.14,
								letterSpacing: "-0.03em",
								color: "#ffffff",
							}}>
							{title}
						</div>
						<div
							style={{
								fontSize: "20px",
								lineHeight: 1.45,
								color: "#cbd5e1",
							}}>
							{subtitle}
						</div>
					</div>

					{safeImg ? (
						<div
							style={{
								width: "350px",
								height: "240px",
								borderRadius: "18px",
								border: "2px solid rgba(255,255,255,0.16)",
								backgroundColor: "#131d31",
								overflow: "hidden",
								display: "flex",
								flexShrink: 0,
							}}>
							<img
								src={safeImg}
								alt=''
								style={{
									width: "100%",
									height: "100%",
									objectFit: "cover",
								}}
							/>
						</div>
					) : (
						<div
							style={{
								width: "360px",
								display: "flex",
								flexWrap: "wrap",
								gap: "12px",
								flexShrink: 0,
							}}>
							{highlights.map((h) => (
								<div
									key={h.k}
									style={{
										width: "174px",
										display: "flex",
										flexDirection: "column",
										gap: "6px",
										padding: "16px 18px",
										borderRadius: "14px",
										backgroundColor: "rgba(255,255,255,0.05)",
										border: "1px solid rgba(255,255,255,0.12)",
									}}>
									<span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", color: "#fb923c" }}>
										{h.k}
									</span>
									<span style={{ fontSize: "17px", fontWeight: 700, color: "#ffffff" }}>
										{h.v}
									</span>
								</div>
							))}
						</div>
					)}
				</div>

				{/* Bottom Footer Strip */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						borderTop: "1px solid rgba(255,255,255,0.14)",
						paddingTop: "20px",
					}}>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "10px",
							fontSize: "18px",
							color: "#e2e8f0",
						}}>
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
					<div style={{ fontSize: "18px", fontWeight: 700, color: "#fb923c" }}>
						www.deelzo.com
					</div>
				</div>
			</div>
		),
		{
			width: 1200,
			height: 630,
			headers: {
				"Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
			},
		}
	);
}
