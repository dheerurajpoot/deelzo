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
		{ k: "FEE", v: "5% Platform Fee" },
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
					backgroundColor: "#fdf8f1",
					backgroundImage:
						"radial-gradient(circle at 90% 12%, rgba(249,115,22,0.14) 0%, rgba(253,248,241,0) 48%), radial-gradient(circle at 8% 88%, rgba(14,165,233,0.10) 0%, rgba(253,248,241,0) 45%)",
					color: "#0b1220",
					padding: "44px 52px",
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
								width: "48px",
								height: "48px",
								borderRadius: "13px",
								backgroundColor: "#f97316",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: "25px",
								fontWeight: 800,
								color: "#ffffff",
							}}>
							D
						</div>
						<div style={{ display: "flex", flexDirection: "column" }}>
							<span
								style={{
									fontSize: "26px",
									fontWeight: 800,
									letterSpacing: "-0.02em",
									color: "#0b1220",
								}}>
								Deelzo
							</span>
							<span style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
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
									backgroundColor: "#0b1220",
									color: "#ffffff",
									borderRadius: "12px",
									padding: "10px 22px",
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
								backgroundColor: "#fff7ed",
								border: "1px solid #fed7aa",
								color: "#ea580c",
								borderRadius: "999px",
								padding: "9px 18px",
								fontSize: "14px",
								fontWeight: 700,
								letterSpacing: "0.06em",
								textTransform: "uppercase",
							}}>
							{badge}
						</div>
					</div>
				</div>

				{/* Middle Split Content Card */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "36px",
						backgroundColor: "#ffffff",
						border: "1px solid #e2e8f0",
						borderRadius: "24px",
						padding: "32px 36px",
					}}>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "14px",
							flex: 1,
						}}>
						<div
							style={{
								fontSize: title.length > 48 ? "38px" : "44px",
								fontWeight: 800,
								lineHeight: 1.15,
								letterSpacing: "-0.03em",
								color: "#0b1220",
							}}>
							{title}
						</div>
						<div
							style={{
								fontSize: "19px",
								lineHeight: 1.45,
								color: "#475569",
							}}>
							{subtitle}
						</div>
					</div>

					{safeImg ? (
						<div
							style={{
								width: "350px",
								height: "235px",
								borderRadius: "16px",
								border: "1px solid #e2e8f0",
								backgroundColor: "#f8fafc",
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
								width: "364px",
								display: "flex",
								flexWrap: "wrap",
								gap: "12px",
								flexShrink: 0,
							}}>
							{highlights.map((h) => (
								<div
									key={h.k}
									style={{
										width: "176px",
										display: "flex",
										flexDirection: "column",
										gap: "6px",
										padding: "16px 18px",
										borderRadius: "14px",
										backgroundColor: "#fdf8f1",
										border: "1px solid #fed7aa",
									}}>
									<span
										style={{
											fontSize: "11px",
											fontWeight: 700,
											letterSpacing: "0.08em",
											color: "#ea580c",
										}}>
										{h.k}
									</span>
									<span
										style={{
											fontSize: "17px",
											fontWeight: 700,
											color: "#0b1220",
										}}>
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
						paddingTop: "6px",
					}}>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "10px",
							fontSize: "18px",
							color: "#334155",
							fontWeight: 600,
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
					<div
						style={{
							display: "flex",
							alignItems: "center",
							backgroundColor: "#fff7ed",
							border: "1px solid #fed7aa",
							borderRadius: "999px",
							padding: "6px 16px",
							fontSize: "16px",
							fontWeight: 700,
							color: "#ea580c",
						}}>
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
