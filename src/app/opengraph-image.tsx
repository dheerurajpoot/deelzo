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
					backgroundColor: "#0b1220",
					color: "#ffffff",
					padding: "56px 64px",
					fontFamily: "sans-serif",
				}}>
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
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
							}}>
							D
						</div>
						<span style={{ fontSize: "26px", fontWeight: 700 }}>Deelzo</span>
					</div>
					<div
						style={{
							backgroundColor: "rgba(249, 115, 22, 0.16)",
							border: "1px solid rgba(249, 115, 22, 0.45)",
							color: "#fdba74",
							borderRadius: "999px",
							padding: "8px 18px",
							fontSize: "16px",
							fontWeight: 700,
						}}>
						VERIFIED MARKETPLACE
					</div>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
					<div style={{ fontSize: "56px", fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.03em" }}>
						Buy &amp; Sell Verified Digital Assets on Deelzo
					</div>
					<div style={{ fontSize: "22px", lineHeight: 1.45, color: "#94a3b8" }}>
						Websites, YouTube channels, SaaS apps, and production-ready code scripts — escrow protected.
					</div>
				</div>

				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						borderTop: "1px solid rgba(255,255,255,0.12)",
						paddingTop: "24px",
					}}>
					<div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "18px", color: "#cbd5e1" }}>
						<div style={{ width: "10px", height: "10px", borderRadius: "999px", backgroundColor: "#10b981" }} />
						<span>5% Low Fee • Verified Metrics • Instant Delivery</span>
					</div>
					<div style={{ fontSize: "18px", fontWeight: 600, color: "#fb923c" }}>deelzo.com</div>
				</div>
			</div>
		),
		size
	);
}
