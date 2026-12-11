import { prisma } from "@/src/lib/prisma";
import bcrypt from "bcryptjs";

import {
  transporter,
} from "@/src/lib/mail";

export async function POST(
  req: Request
) {
  try {
    const {
      email,
      phone,
      password,

      firstName,
      lastName,

      companyName,
      gstNumber,
      businessType,

      city,
      state,
    } = await req.json();

    if (
      !email ||
      !phone ||
      !password ||
      !firstName ||
      !lastName ||
      !companyName
    ) {
      return Response.json(
        {
          error:
            "Required fields missing",
        },
        {
          status: 400,
        }
      );
    }

    const existingEmail =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (existingEmail) {
      return Response.json(
        {
          error:
            "Email already exists",
        },
        {
          status: 400,
        }
      );
    }

    const existingPhone =
      await prisma.user.findUnique({
        where: {
          phone,
        },
      });

    if (existingPhone) {
      return Response.json(
        {
          error:
            "Phone number already exists",
        },
        {
          status: 400,
        }
      );
    }

    const phoneRegex =
      /^[6-9]\d{9}$/;

    if (
      !phoneRegex.test(phone)
    ) {
      return Response.json(
        {
          error:
            "Invalid mobile number",
        },
        {
          status: 400,
        }
      );
    }

    const emailOtp = String(
      Math.floor(
        100000 +
          Math.random() * 900000
      )
    );

    const passwordHash =
      await bcrypt.hash(
        password,
        10
      );

    const user =
      await prisma.user.create({
        data: {
          email: email
            .trim()
            .toLowerCase(),

          phone:
            phone.trim(),

          passwordHash,

          firstName:
            firstName.trim(),

          lastName:
            lastName.trim(),

          companyName:
            companyName?.trim(),

          gstNumber:
            gstNumber?.trim(),

          businessType:
            businessType?.trim(),

          city:
            city?.trim(),

          state:
            state?.trim(),

          role: "CUSTOMER",

          status: "PENDING",

          isActive: true,

          emailVerified: false,

          emailOtp,

          emailOtpExpiry:
            new Date(
              Date.now() +
                10 *
                  60 *
                  1000
            ),
        },
      });

    transporter
      .sendMail({
        from:
          process.env.SMTP_USER,

        to: email,

        subject:
          "Verify Your Email",

        html: `
          <div style="font-family:Arial,sans-serif">
            <h2>
              Email Verification
            </h2>

            <p>
              Your OTP is:
            </p>

            <h1>
              ${emailOtp}
            </h1>

            <p>
              Valid for 10 minutes.
            </p>
          </div>
        `,
      })
      .then(() => {
        console.log(
          "EMAIL SENT SUCCESSFULLY"
        );
      })
      .catch((err) => {
        console.error(
          "EMAIL SEND FAILED:",
          err
        );
      });

    return Response.json({
      success: true,

      message:
        "Registration successful. OTP sent to email.",

      email: user.email,
    });
  } catch (error) {
    console.error(
      "REGISTER ERROR:",
      error
    );

    return Response.json(
      {
        error:
          "Registration failed",
      },
      {
        status: 500,
      }
    );
  }
}
