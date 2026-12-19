import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Deelzo — Buy & Sell Verified Digital Assets";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
					padding: "48px 56px",
					fontFamily: "sans-serif",
				}}>
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
						<div
							style={{
								width: "46px",
								height: "46px",
								borderRadius: "12px",
								backgroundColor: "#f97316",
								color: "#ffffff",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: "24px",
								fontWeight: 800,
							}}>
							D
						</div>
						<div style={{ display: "flex", flexDirection: "column" }}>
							<span style={{ fontSize: "26px", fontWeight: 800, color: "#0b1220" }}>Deelzo</span>
							<span style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
								Verified Digital Assets Marketplace
							</span>
						</div>
					</div>
					<div
						style={{
							backgroundColor: "#fff7ed",
							border: "1px solid #fed7aa",
							color: "#ea580c",
							borderRadius: "999px",
							padding: "8px 18px",
							fontSize: "15px",
							fontWeight: 700,
							letterSpacing: "0.06em",
						}}>
						VERIFIED MARKETPLACE
					</div>
				</div>

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "16px",
						backgroundColor: "#ffffff",
						border: "1px solid #e2e8f0",
						borderRadius: "24px",
						padding: "36px 40px",
					}}>
					<div
						style={{
							fontSize: "52px",
							fontWeight: 800,
							lineHeight: 1.12,
							letterSpacing: "-0.03em",
							color: "#0b1220",
						}}>
						Buy &amp; Sell Verified Digital Assets on Deelzo
					</div>
					<div style={{ fontSize: "21px", lineHeight: 1.45, color: "#475569" }}>
						Websites, YouTube channels, SaaS apps, and production-ready code scripts — escrow protected.
					</div>
				</div>

				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						paddingTop: "8px",
					}}>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "12px",
							fontSize: "18px",
							color: "#334155",
							fontWeight: 600,
						}}>
						<div style={{ width: "10px", height: "10px", borderRadius: "999px", backgroundColor: "#10b981" }} />
						<span>5% Low Fee • Verified Metrics • Instant Delivery</span>
					</div>
					<div
						style={{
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
		size
	);
}
