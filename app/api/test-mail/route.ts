import { NextResponse } from "next/server";

import {
  transporter,
} from "@/src/lib/mail";

export async function GET() {
  try {
    await transporter.sendMail({
      from:
        process.env.SMTP_USER,

      to:
        process.env.SMTP_USER,

      subject:
        "SMTP Test",

      html: `
        <h1>Email Working ✅</h1>
        <p>Nodemailer is configured correctly.</p>
      `,
    });

    return NextResponse.json({
      success: true,
      message:
        "Email sent successfully",
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
        {
        success: false,
        error: error.message,
        },
        {
        status: 500,
        }
    );
    }
}