"use server";

import { 
    sendEmail, 
    generateNewListingNotification, 
    generateListingStatusUpdate,
    generateOrderConfirmationEmail,
    generateAdminOrderNotification,
    generateNewBidEmail
} from "@/lib/emails";
import { EMAIL } from "@/lib/constant";

export async function sendNewListingEmail(listingData) {
    try {
        const listingLink = `${process.env.NEXT_PUBLIC_APP_URL}/listing/${listingData._id}`;
        const html = generateNewListingNotification(
            listingData.title,
            listingData.sellerName || "A Seller",
            listingLink
        );

        await sendEmail({
            to: EMAIL,
            subject: `🚀 New Listing Pending Approval: ${listingData.title}`,
            html
        });

        return { success: true };
    } catch (error) {
        console.error("Failed to send new listing email:", error);
        return { success: false, error: error.message };
    }
}

export async function sendListingStatusEmail(listingData, status, adminNote = "") {
    try {
        const html = generateListingStatusUpdate(
            listingData.title,
            status,
            adminNote
        );

        await sendEmail({
            to: listingData.sellerEmail,
            subject: `📋 Listing Update: ${listingData.title} is now ${status}`,
            html
        });

        return { success: true };
    } catch (error) {
        console.error("Failed to send listing status email:", error);
        return { success: false, error: error.message };
    }
}

export async function sendOrderEmails(orderData) {
    try {
        // 1. Send to Customer
        const customerHtml = generateOrderConfirmationEmail(orderData);
        const customerEmailPromise = sendEmail({
            to: orderData.userEmail,
            subject: `🛍️ Order Confirmed! #${orderData.orderId}`,
            html: customerHtml
        });

        // 2. Send to Admin
        const adminHtml = generateAdminOrderNotification(orderData);
        const adminEmailPromise = sendEmail({
            to: EMAIL,
            subject: `💰 New Order Received: #${orderData.orderId} ($${orderData.finalAmount})`,
            html: adminHtml
        });

        await Promise.all([customerEmailPromise, adminEmailPromise]);

        return { success: true };
    } catch (error) {
        console.error("Failed to send order emails:", error);
        return { success: false, error: error.message };
    }
}

export async function sendNewBidEmail(bidPayload) {
    try {
        if (!bidPayload?.sellerEmail) {
            return { success: false, error: "Seller email not available" };
        }
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.deelzo.com";
        const listingUrl = `${baseUrl}/marketplace/${bidPayload.listingSlug || bidPayload.listingId}`;
        const dashboardUrl = `${baseUrl}/dashboard`;
        const html = generateNewBidEmail({
            listingTitle: bidPayload.listingTitle || "Digital Asset Listing",
            askingPrice: Number(bidPayload.askingPrice) || 0,
            bidAmount: Number(bidPayload.bidAmount) || 0,
            bidderName: bidPayload.bidderName || "A Deelzo Buyer",
            bidderEmail: bidPayload.bidderEmail || "",
            bidderPhone: bidPayload.bidderPhone || "",
            message: bidPayload.message || "",
            listingUrl,
            dashboardUrl,
        });

        await sendEmail({
            to: bidPayload.sellerEmail,
            subject: `New Offer ($${Number(bidPayload.bidAmount || 0).toLocaleString()}) on ${bidPayload.listingTitle || "Your Listing"}`,
            html,
        });

        return { success: true };
    } catch (error) {
        console.error("Failed to send new bid email:", error);
        return { success: false, error: error.message };
    }
}
