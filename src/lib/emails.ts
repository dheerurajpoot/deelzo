import nodemailer from "nodemailer";

const brandName = process.env.COMPANY_NAME || "Deelzo";

const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST || "smtp.gmail.com",
	port: Number.parseInt(process.env.SMTP_PORT || "587"),
	secure: false,
	auth: {
		user: process.env.SMTP_USER,
		pass: process.env.SMTP_PASS,
	},
});

export async function sendEmail({
	to,
	subject,
	html,
}: {
	to: string;
	subject: string;
	html: string;
}) {
	try {
		await transporter.sendMail({
			from: `"${brandName}" <${process.env.SMTP_USER}>`,
			to,
			subject,
			html,
		});
		return { success: true };
	} catch (error) {
		console.error("Email sending error:", error);
		return { success: false, error };
	}
}

function wrapDeelzoEmail({
	pageTitle,
	badge,
	title,
	subtitle,
	bodyHtml,
	footerNote = `${brandName} · Verified Digital Assets Marketplace`,
}: {
	pageTitle: string;
	badge: string;
	title: string;
	subtitle?: string;
	bodyHtml: string;
	footerNote?: string;
}): string {
	return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle} - ${brandName}</title>
</head>
<body style="margin:0; padding:24px 12px; background-color:#fdf8f1; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height:1.6; color:#0b1220;">
  <div style="max-width:600px; margin:0 auto; background-color:#ffffff; border:1px solid #e2e8f0; border-radius:16px; overflow:hidden;">
    <div style="background-color:#0b1220; padding:22px 28px; display:flex; align-items:center; justify-content:space-between;">
      <table style="width:100%; border-collapse:collapse;">
        <tr>
          <td style="vertical-align:middle;">
            <span style="display:inline-block; width:34px; height:34px; line-height:34px; text-align:center; border-radius:9px; background-color:#f97316; color:#ffffff; font-weight:800; font-size:18px; vertical-align:middle;">D</span>
            <span style="display:inline-block; margin-left:10px; color:#ffffff; font-size:20px; font-weight:800; letter-spacing:-0.02em; vertical-align:middle;">${brandName}</span>
          </td>
          <td style="text-align:right; vertical-align:middle;">
            <span style="display:inline-block; background-color:rgba(249,115,22,0.16); border:1px solid rgba(249,115,22,0.45); color:#fdba74; padding:4px 12px; border-radius:9999px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em;">${badge}</span>
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:30px 28px;">
      <h1 style="margin:0 0 8px 0; font-size:22px; font-weight:800; color:#0b1220; letter-spacing:-0.02em;">${title}</h1>
      ${subtitle ? `<p style="margin:0 0 20px 0; font-size:14px; color:#475569;">${subtitle}</p>` : ""}
      ${bodyHtml}
      <hr style="border:none; border-top:1px solid #e2e8f0; margin:28px 0 18px 0;">
      <p style="margin:0; font-size:12px; color:#94a3b8; text-align:center;">
        ${footerNote}
      </p>
    </div>
  </div>
</body>
</html>`;
}

export function generateOTPEmail(otp: string): string {
	return wrapDeelzoEmail({
		pageTitle: "Verify Your Email",
		badge: "Verification",
		title: `Verify your ${brandName} account`,
		subtitle: "Enter the one-time security code below on the verification screen to activate your account.",
		bodyHtml: `
      <div style="background-color:#fdf8f1; border:1px solid #fed7aa; border-radius:12px; padding:22px; text-align:center; margin:20px 0;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; margin-bottom:6px;">One-Time Code</div>
        <div style="font-size:34px; font-weight:800; letter-spacing:8px; color:#ea580c;">${otp}</div>
      </div>
      <p style="margin:0 0 10px 0; font-size:14px; color:#475569;">This code expires in <strong>10 minutes</strong> for your security.</p>
      <p style="margin:0; font-size:13px; color:#64748b;">If you didn't request this verification, you can safely ignore this email.</p>
    `,
	});
}

export function generatePasswordResetEmail(resetLink: string): string {
	return wrapDeelzoEmail({
		pageTitle: "Reset Your Password",
		badge: "Security",
		title: "Reset your password",
		subtitle: `We received a request to reset your ${brandName} password. Click the button below to choose a new one.`,
		bodyHtml: `
      <div style="text-align:center; margin:26px 0;">
        <a href="${resetLink}" style="display:inline-block; background-color:#ea580c; color:#ffffff; padding:13px 28px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px;">Reset Password</a>
      </div>
      <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px; font-size:13px; color:#475569;">
        This reset link expires in <strong>1 hour</strong>. If you didn't request a password reset, your account remains secure and no action is needed.
      </div>
    `,
	});
}

export function generateNewListingNotification(
	listingTitle: string,
	sellerName: string,
	listingLink: string
): string {
	return wrapDeelzoEmail({
		pageTitle: "New Listing Pending Approval",
		badge: "Admin Alert",
		title: "New listing requires review",
		subtitle: `Submitted by ${sellerName} and awaiting marketplace approval.`,
		bodyHtml: `
      <div style="background-color:#fdf8f1; border:1px solid #fed7aa; border-radius:12px; padding:20px; text-align:center; margin:18px 0;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; margin-bottom:6px;">Submitted Asset</div>
        <div style="font-size:19px; font-weight:800; color:#0b1220;">${listingTitle}</div>
      </div>
      <div style="text-align:center; margin:24px 0;">
        <a href="${listingLink}" style="display:inline-block; background-color:#ea580c; color:#ffffff; padding:12px 26px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px;">Review Listing</a>
      </div>
      <p style="margin:0; font-size:13px; color:#64748b;">Please review the listing metrics and details in the admin panel.</p>
    `,
	});
}

export function generateListingStatusUpdate(
	listingTitle: string,
	status: string,
	adminNote?: string
): string {
	const statusMessages: Record<string, string> = {
		active: `Your listing is now approved and live on ${brandName}!`,
		inactive: "Your listing has been deactivated by an administrator.",
		rejected: "Your listing was declined because it did not meet our marketplace guidelines.",
		sold: `Your listing has been marked as sold. Thank you for selling on ${brandName}!`,
		pending: "Your listing is currently under review by our moderation team.",
	};

	const statusColors: Record<string, { bg: string; border: string; text: string }> = {
		active: { bg: "#ecfdf5", border: "#a7f3d0", text: "#047857" },
		sold: { bg: "#f5f3ff", border: "#ddd6fe", text: "#6d28d9" },
		rejected: { bg: "#fff1f2", border: "#fecdd3", text: "#be123c" },
		pending: { bg: "#fffbeb", border: "#fde68a", text: "#b45309" },
		inactive: { bg: "#f8fafc", border: "#e2e8f0", text: "#475569" },
	};
	const c = statusColors[status] || statusColors.pending;

	return wrapDeelzoEmail({
		pageTitle: "Listing Status Update",
		badge: status.toUpperCase(),
		title: listingTitle,
		subtitle: statusMessages[status] || "The status of your listing has been updated.",
		bodyHtml: `
      <div style="background-color:${c.bg}; border:1px solid ${c.border}; border-radius:12px; padding:16px; text-align:center; margin:18px 0;">
        <span style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:${c.text};">Current Status: ${status}</span>
      </div>
      ${
				adminNote
					? `<div style="background-color:#fdf8f1; border-left:4px solid #f97316; padding:14px 16px; border-radius:0 10px 10px 0; margin:18px 0;">
               <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:#ea580c; margin-bottom:4px;">Reviewer Note</div>
               <div style="font-size:14px; color:#334155;">${adminNote}</div>
             </div>`
					: ""
			}
      <div style="text-align:center; margin:24px 0;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://www.deelzo.com"}/dashboard/listings" style="display:inline-block; background-color:#0b1220; color:#ffffff; padding:12px 26px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px;">Manage My Listings</a>
      </div>
    `,
	});
}

export function generateOrderConfirmationEmail(order: any): string {
	const currencySymbol = order.currency === "USD" ? "$" : "₹";
	const itemsList = order.items
		? order.items
				.map(
					(item: any) => `
        <tr>
          <td style="padding:12px 0; border-bottom:1px solid #f1f5f9;">
            <div style="font-weight:700; color:#0b1220; font-size:14px;">${item.title}</div>
            <div style="font-size:12px; color:#64748b; margin-top:2px;">Qty: ${item.quantity || 1}</div>
          </td>
          <td style="padding:12px 0; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:700; color:#0b1220; font-size:14px;">
            ${currencySymbol}${Number(item.price || 0).toLocaleString()}
          </td>
        </tr>
      `
				)
				.join("")
		: "";

	return wrapDeelzoEmail({
		pageTitle: "Order Confirmation",
		badge: "Order Confirmed",
		title: `Thank you for your order, ${order.userName || "Valued Customer"}!`,
		subtitle: "We've received your order and your digital delivery details are ready in your workspace.",
		bodyHtml: `
      <div style="background-color:#fdf8f1; border:1px solid #fed7aa; border-radius:12px; padding:16px 20px; margin:18px 0;">
        <table style="width:100%; border-collapse:collapse;">
          <tr>
            <td style="font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b;">Order ID</td>
            <td style="font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b; text-align:right;">Order Date</td>
          </tr>
          <tr>
            <td style="font-size:15px; font-weight:800; color:#0b1220; padding-top:4px;">#${order.orderId}</td>
            <td style="font-size:15px; font-weight:700; color:#0b1220; padding-top:4px; text-align:right;">${new Date(order.createdAt).toLocaleDateString()}</td>
          </tr>
        </table>
      </div>

      <table style="width:100%; border-collapse:collapse; margin:16px 0;">
        <thead>
          <tr>
            <th style="text-align:left; font-size:11px; text-transform:uppercase; color:#64748b; padding-bottom:8px; border-bottom:2px solid #e2e8f0;">Item</th>
            <th style="text-align:right; font-size:11px; text-transform:uppercase; color:#64748b; padding-bottom:8px; border-bottom:2px solid #e2e8f0;">Price</th>
          </tr>
        </thead>
        <tbody>${itemsList}</tbody>
        <tfoot>
          <tr>
            <td style="padding-top:14px; font-size:15px; font-weight:700; color:#475569;">Total Paid</td>
            <td style="padding-top:14px; font-size:20px; font-weight:800; color:#ea580c; text-align:right;">${currencySymbol}${Number(order.finalAmount || 0).toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>

      <div style="text-align:center; margin:24px 0;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://www.deelzo.com"}/dashboard/orders" style="display:inline-block; background-color:#ea580c; color:#ffffff; padding:13px 28px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px;">View Order &amp; Downloads</a>
      </div>

      <div style="background-color:#f8fafc; border-left:4px solid #10b981; padding:12px 14px; border-radius:0 8px 8px 0; font-size:13px; color:#475569;">
        <strong>Instant Access:</strong> Once payment is verified, your download links are available immediately under <em>My Orders</em>.
      </div>
    `,
	});
}

export function generateAdminOrderNotification(order: any): string {
	const currencySymbol = order.currency === "USD" ? "$" : "₹";
	return wrapDeelzoEmail({
		pageTitle: "New Order Received",
		badge: "New Sale",
		title: `New order #${order.orderId}`,
		subtitle: `A new order has been placed on ${brandName}.`,
		bodyHtml: `
      <div style="background-color:#fdf8f1; border:1px solid #fed7aa; border-radius:12px; padding:20px; text-align:center; margin:18px 0;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#64748b;">Order Value</div>
        <div style="font-size:32px; font-weight:800; color:#ea580c; margin-top:4px;">${currencySymbol}${Number(order.finalAmount || 0).toLocaleString()}</div>
      </div>

      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <tr>
          <td style="padding:9px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Customer</td>
          <td style="padding:9px 0; border-bottom:1px solid #f1f5f9; color:#0b1220; font-weight:700; text-align:right;">${order.userName || "Member"}</td>
        </tr>
        <tr>
          <td style="padding:9px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Email</td>
          <td style="padding:9px 0; border-bottom:1px solid #f1f5f9; color:#0b1220; font-weight:600; text-align:right;">${order.userEmail || "—"}</td>
        </tr>
        <tr>
          <td style="padding:9px 0; color:#64748b;">Status</td>
          <td style="padding:9px 0; text-align:right;">
            <span style="display:inline-block; background-color:#fffbeb; border:1px solid #fde68a; color:#b45309; padding:3px 10px; border-radius:9999px; font-size:11px; font-weight:700; text-transform:uppercase;">${order.status || "pending"}</span>
          </td>
        </tr>
      </table>

      <div style="text-align:center; margin:24px 0;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://www.deelzo.com"}/admin/orders" style="display:inline-block; background-color:#0b1220; color:#ffffff; padding:12px 26px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px;">Manage Order in Admin</a>
      </div>
    `,
	});
}

export function generateNewBidEmail(data: {
	listingTitle: string;
	askingPrice: number;
	bidAmount: number;
	bidderName: string;
	bidderEmail?: string;
	bidderPhone?: string;
	message?: string;
	listingUrl: string;
	dashboardUrl: string;
}): string {
	return wrapDeelzoEmail({
		pageTitle: "New Offer Received",
		badge: "New Offer",
		title: `You received a new bid on ${brandName}`,
		subtitle: `A buyer has submitted an offer on your listing: ${data.listingTitle}`,
		bodyHtml: `
      <div style="background-color:#fdf8f1; border:1px solid #fed7aa; border-radius:12px; padding:20px; margin:18px 0; text-align:center;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#64748b;">Offer Amount</div>
        <div style="font-size:34px; font-weight:800; color:#ea580c; margin-top:4px;">$${Number(data.bidAmount || 0).toLocaleString()}</div>
        <div style="font-size:13px; color:#64748b; margin-top:4px;">Asking Price: $${Number(data.askingPrice || 0).toLocaleString()}</div>
      </div>

      <table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:14px;">
        <tr>
          <td style="padding:8px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Bidder Name</td>
          <td style="padding:8px 0; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:600; color:#0b1220;">${data.bidderName}</td>
        </tr>
        ${data.bidderEmail ? `<tr><td style="padding:8px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Bidder Email</td><td style="padding:8px 0; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:600; color:#0b1220;">${data.bidderEmail}</td></tr>` : ""}
        ${data.bidderPhone ? `<tr><td style="padding:8px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Bidder Phone</td><td style="padding:8px 0; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:600; color:#0b1220;">${data.bidderPhone}</td></tr>` : ""}
      </table>

      ${
				data.message
					? `<div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px; margin:16px 0;">
               <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b; margin-bottom:4px;">Message from Buyer</div>
               <div style="font-size:14px; color:#334155;">"${data.message}"</div>
             </div>`
					: ""
			}

      <div style="text-align:center; margin-top:24px;">
        <a href="${data.dashboardUrl}" style="display:inline-block; background-color:#ea580c; color:#ffffff; padding:12px 24px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px; margin:4px;">Manage Offer in Dashboard</a>
        <a href="${data.listingUrl}" style="display:inline-block; background-color:#0b1220; color:#ffffff; padding:12px 24px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px; margin:4px;">View Listing</a>
      </div>
    `,
	});
}

export function generateContactAdminEmail(data: {
	name: string;
	email: string;
	subject: string;
	message: string;
}): string {
	return wrapDeelzoEmail({
		pageTitle: "New Contact Inquiry",
		badge: "Support Desk",
		title: `New Contact Message: ${data.subject}`,
		subtitle: `Received from ${data.name} (${data.email}) via the ${brandName} contact form.`,
		bodyHtml: `
      <table style="width:100%; border-collapse:collapse; margin:12px 0 18px; font-size:14px;">
        <tr>
          <td style="padding:8px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Sender</td>
          <td style="padding:8px 0; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:600; color:#0b1220;">${data.name}</td>
        </tr>
        <tr>
          <td style="padding:8px 0; border-bottom:1px solid #f1f5f9; color:#64748b;">Email</td>
          <td style="padding:8px 0; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:600; color:#0b1220;">${data.email}</td>
        </tr>
        <tr>
          <td style="padding:8px 0; color:#64748b;">Subject</td>
          <td style="padding:8px 0; text-align:right; font-weight:600; color:#0b1220;">${data.subject}</td>
        </tr>
      </table>
      <div style="background-color:#fdf8f1; border-left:4px solid #f97316; border-radius:0 10px 10px 0; padding:16px;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:#ea580c; margin-bottom:6px;">Message</div>
        <div style="font-size:14px; color:#334155;">${data.message.replace(/\n/g, "<br>")}</div>
      </div>
    `,
	});
}

export function generateContactConfirmationEmail(data: {
	name: string;
	subject: string;
	message: string;
}): string {
	return wrapDeelzoEmail({
		pageTitle: "Message Received",
		badge: "Support",
		title: `Thank you for reaching out, ${data.name || "there"}!`,
		subtitle: `We've received your inquiry and our team will respond within 24 hours.`,
		bodyHtml: `
      <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px; margin:16px 0;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b; margin-bottom:6px;">Subject: ${data.subject}</div>
        <div style="font-size:14px; color:#334155;">${data.message.replace(/\n/g, "<br>")}</div>
      </div>
      <div style="text-align:center; margin-top:24px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://www.deelzo.com"}/marketplace" style="display:inline-block; background-color:#0b1220; color:#ffffff; padding:12px 26px; text-decoration:none; border-radius:10px; font-weight:700; font-size:14px;">Explore Marketplace</a>
      </div>
    `,
	});
}

export function generateOfferDeliveryEmail(data: {
	firstname?: string;
	accessUrl: string;
}): string {
	return wrapDeelzoEmail({
		pageTitle: "Your Purchase is Ready",
		badge: "Instant Access",
		title: "Payment Successful!",
		subtitle: `Hi ${data.firstname || "there"}, your 1000+ Hindi E-Books & Audio Books Combo access is unlocked.`,
		bodyHtml: `
      <div style="background-color:#ecfdf5; border:1px solid #a7f3d0; border-radius:12px; padding:16px; text-align:center; margin:16px 0;">
        <span style="font-size:13px; font-weight:700; color:#047857;">Lifetime Access Unlocked</span>
      </div>
      <div style="text-align:center; margin:24px 0;">
        <a href="${data.accessUrl}" style="display:inline-block; background-color:#ea580c; color:#ffffff; padding:14px 28px; text-decoration:none; border-radius:10px; font-weight:700; font-size:15px;">Access My Books Now</a>
      </div>
      <div style="background-color:#fdf8f1; border-left:4px solid #f97316; padding:12px 14px; border-radius:0 8px 8px 0; font-size:13px; color:#475569;">
        <strong>Tip:</strong> Add a shortcut of the Google Drive folders to your own Drive so it's always easy to find.
      </div>
    `,
	});
}
