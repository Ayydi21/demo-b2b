import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { prisma } from "@/src/lib/prisma";

import { transporter } from "@/src/lib/mail";

export async function POST(
  request: Request
) {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (!session?.user?.email) {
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

    const { email } =
      await request.json();

    if (!email) {
      return NextResponse.json(
        {
          error:
            "Recipient email is required",
        },
        {
          status: 400,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email:
            session.user.email,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "User not found",
        },
        {
          status: 404,
        }
      );
    }

    const wishlist =
      await prisma.wishlist.findMany({
        where: {
          userId: user.id,
        },

        include: {
          product: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    if (
      wishlist.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Wishlist is empty",
        },
        {
          status: 400,
        }
      );
    }

    const productsHtml =
      wishlist
        .map(
          (item, index) => {
            const product =
              item.product;

            return `
              <tr>
                <td style="padding:12px;border:1px solid #ddd;">
                  ${
                    product.imageUrl
                      ? `
                        <img
                          src="${product.imageUrl}"
                          width="90"
                          height="90"
                          style="
                            object-fit:cover;
                            border-radius:8px;
                          "
                        />
                      `
                      : "No Image"
                  }
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${index + 1}
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${product.name}
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${product.tagNo ?? "-"}
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${product.designNo ?? "-"}
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${product.purity ?? "-"}
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${product.grossWeight ?? 0} g
                </td>

                <td style="padding:12px;border:1px solid #ddd;">
                  ${product.netWeight ?? 0} g
                </td>
              </tr>
            `;
          }
        )
        .join("");

    const html = `
      <div
        style="
          font-family: Arial, sans-serif;
          max-width: 1100px;
          margin:auto;
        "
      >
        <h1
          style="
            color:#b8860b;
          "
        >
          Domo Jewellery Wishlist
        </h1>

        <p>
          Shared by:
          <strong>
            ${user.firstName}
            ${user.lastName}
          </strong>
        </p>

        <p>
          Company:
          ${
            user.companyName ||
            "N/A"
          }
        </p>

        <br />

        <table
          style="
            width:100%;
            border-collapse:collapse;
          "
        >
          <thead>
            <tr
              style="
                background:#f5f5f5;
              "
            >
              <th style="padding:12px;border:1px solid #ddd;">
                Image
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                #
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                Product
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                Tag No
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                Design No
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                Purity
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                Gross Wt
              </th>

              <th style="padding:12px;border:1px solid #ddd;">
                Net Wt
              </th>
            </tr>
          </thead>

          <tbody>
            ${productsHtml}
          </tbody>
        </table>

        <br />

        <p>
          Generated from
          Domo Jewellery B2B Portal
        </p>
      </div>
    `;

    await transporter.sendMail({
      from:
        process.env.SMTP_USER,

      to: email,

      subject:
        `${user.firstName}'s Jewellery Wishlist`,

      html,
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "WISHLIST EMAIL ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to send wishlist",
      },
      {
        status: 500,
      }
    );
  }
}