import { prisma } from "@/src/lib/prisma";

import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { transporter } from "@/src/lib/mail";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  request: Request,
  { params }: Params
) {
  const { id } =
    await params;

  const user =
    await prisma.user.findUnique({
      where: {
        id,
      },
      include: {
        addresses: true,
      },
    });

  return NextResponse.json(
    user
  );
}

export async function PUT(
  request: Request,
  { params }: Params
) {
  const session =
    await getServerSession(
      authOptions
    );

  if (
    !session ||
    (session.user as any)?.role !==
      "ADMIN"
  ) {
    return NextResponse.json(
      {
        error:
          "Unauthorized",
      },
      {
        status: 401,
      }
    );
  }

  try {
    const { id } =
      await params;

    const body =
      await request.json();

    const user =
      await prisma.user.update({
        where: {
          id,
        },

        data: {
          firstName:
            body.firstName,

          lastName:
            body.lastName,

          email:
            body.email,

          phone:
            body.phone,

          alternatePhone:
            body.alternatePhone,

          companyLogo:
            body.companyLogo,

          gstNumber:
            body.gstNumber,

          googleMapUrl:
            body.googleMapUrl,

          role:
            body.role,

          status:
            body.status,

          isActive:
            body.isActive,
        },
      });
    
    if (body.addresses?.[0]) {
      const address =
        body.addresses[0];

      const existingAddress =
        await prisma.address.findFirst({
          where: {
            userId: id,
          },
        });

      if (existingAddress) {
        await prisma.address.update({
          where: {
            id: existingAddress.id,
          },
          data: {
            addressLine1:
              address.addressLine1,

            addressLine2:
              address.addressLine2,

            city:
              address.city,

            state:
              address.state,

            postalCode:
              address.postalCode,

            country:
              address.country,
          },
        });
      } else {
        await prisma.address.create({
          data: {
            userId: id,

            fullName:
              `${body.firstName} ${body.lastName}`,

            phone:
              body.phone,

            addressLine1:
              address.addressLine1,

            addressLine2:
              address.addressLine2,

            city:
              address.city,

            state:
              address.state,

            postalCode:
              address.postalCode,

            country:
              address.country,
          },
        });
      }
    }
    
    return NextResponse.json(
      user
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to update user",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: Params
) {
  const session =
    await getServerSession(
      authOptions
    );

  if (
    !session ||
    (session.user as any)?.role !==
      "ADMIN"
  ) {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      }
    );
  }

  try {
    const { id } =
      await params;

    const body =
      await request.json();

    const user =
      await prisma.user.update({
        where: {
          id,
        },

        data: {
          status: body.status,
          isActive:
            body.isActive,
        },
      });

    // Send approval email
    if (
      body.status ===
      "APPROVED"
    ) {
      transporter
        .sendMail({
          from: process.env.SMTP_USER,

          to: user.email,

          subject: "Account Approved ✅",

          html: `
            <div style="font-family: Arial, sans-serif;">
              <h2>Account Approved</h2>

              <p>
                Hello ${user.firstName},
              </p>

              <p>
                Your account has been approved successfully.
              </p>

              <p>
                You can now login and place orders.
              </p>

              <p>
                <a href="${process.env.NEXTAUTH_URL}/login">
                  Login Here
                </a>
              </p>

              <br/>

              <p>
                Thank you for registering with us.
              </p>
            </div>
          `,
        })
        .then(() => {
          console.log(
            "APPROVAL EMAIL SENT:",
            user.email
          );
        })
        .catch((mailError) => {
          console.error(
            "APPROVAL EMAIL FAILED:",
            mailError
          );
        });
    }

    return NextResponse.json(
      user
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to update user status",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: Params
) {
  const session =
    await getServerSession(
      authOptions
    );

  if (
    !session ||
    (session.user as any)?.role !==
      "ADMIN"
  ) {
    return NextResponse.json(
      {
        error:
          "Unauthorized",
      },
      {
        status: 401,
      }
    );
  }

  try {
    const { id } =
      await params;

    await prisma.user.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to delete user",
      },
      {
        status: 500,
      }
    );
  }
}
