import { NextResponse } from "next/server";
import {
  sendEmail,
  generateContactAdminEmail,
  generateContactConfirmationEmail,
} from "@/lib/emails";
import { EMAIL } from "@/lib/constant";

export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json();

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Send email to the admin/support email
    await sendEmail({
      to: EMAIL,
      subject: `Contact Form: ${subject}`,
      html: generateContactAdminEmail({ name, email, subject, message }),
    });

    // Optionally, send a confirmation email to the user
    try {
      await sendEmail({
        to: email,
        subject: "Thank You for Contacting Deelzo",
        html: generateContactConfirmationEmail({ name, subject, message }),
      });
    } catch (confirmationError) {
      // If sending confirmation fails, log it but don't fail the whole request
      console.error("Failed to send confirmation email:", confirmationError);
    }

    return NextResponse.json({
      message: "Message sent successfully! We'll get back to you soon.",
    });
  } catch (error) {
    console.error("Contact form submission error:", error);
    return NextResponse.json(
      { message: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}