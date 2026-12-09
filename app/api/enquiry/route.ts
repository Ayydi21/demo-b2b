import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { prisma } from "@/src/lib/prisma";

import { transporter } from "@/src/lib/mail";
import { generateEnquiryPdf } from "@/src/lib/generateEnquiryPdf";

import { generateEnquiryCataloguePdf } from "@/src/lib/generateEnquiryCataloguePdf";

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
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const body =
      await request.json();

    const {
      items,
      notes,
    } = body;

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

    const enquiry =
      await prisma.enquiry.create({
        data: {
          userId: user.id,

          notes,

          items: {
            create: items.map(
              (item: any) => ({
                productId:
                  item.id,

                quantity:
                  item.quantity || 1,
              })
            ),
          },
        },

        include: {
          items: true,
        },
      });

    console.log(
      "ENQUIRY SAVED:",
      enquiry.id
    );

    const enquiryItems =
      items
        .map(
          (
            item: any,
            index: number
          ) => `
            <tr>
              <td style="padding:8px;border:1px solid #ddd;">
                ${index + 1}
              </td>

              <td style="padding:8px;border:1px solid #ddd;">
                ${
                  item.imageUrl
                    ? `
                    <img
                      src="${process.env.NEXTAUTH_URL}${item.imageUrl}"
                      width="80"
                      height="80"
                      style="
                        object-fit:cover;
                        border-radius:8px;
                      "
                    />
                  `
                    : "No Image"
                }
              </td>

              <td style="padding:8px;border:1px solid #ddd;">
                ${item.name}
              </td>

              <td style="padding:8px;border:1px solid #ddd;">
                ${item.quantity}
              </td>
            </tr>
          `
        )
        .join("");

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 1000px;">

        <h2>
          New Jewellery Enquiry
        </h2>

        <p>
          <strong>Enquiry ID:</strong>
          ${enquiry.id}
        </p>

        <hr />

        <h3>
          Dealer Information
        </h3>

        <p>
          <strong>Name:</strong>
          ${user.firstName}
          ${user.lastName}
        </p>

        <p>
          <strong>Email:</strong>
          ${user.email}
        </p>

        <p>
          <strong>Phone:</strong>
          ${user.phone}
        </p>

        <p>
          <strong>Company:</strong>
          ${
            user.companyName ||
            "Not Provided"
          }
        </p>

        <p>
          <strong>GST:</strong>
          ${
            user.gstNumber ||
            "Not Provided"
          }
        </p>

        <p>
          <strong>Location:</strong>
          ${
            user.city || ""
          }
          ${
            user.state
              ? `, ${user.state}`
              : ""
          }
        </p>

        <hr />

        <h3>
          Products Requested
        </h3>

        <table
          style="
            border-collapse:collapse;
            width:100%;
          "
        >
          <thead>
            <tr>
              <th style="padding:8px;border:1px solid #ddd;">
                #
              </th>

              <th style="padding:8px;border:1px solid #ddd;">
                Image
              </th>

              <th style="padding:8px;border:1px solid #ddd;">
                Product
              </th>

              <th style="padding:8px;border:1px solid #ddd;">
                Quantity
              </th>
            </tr>
          </thead>

          <tbody>
            ${enquiryItems}
          </tbody>
        </table>

        <br />

        <h3>
          Additional Notes
        </h3>

        <p>
          ${
            notes ||
            "No additional notes."
          }
        </p>

      </div>
    `;

    console.log(
      JSON.stringify(items, null, 2)
    );
    const pdfBuffer =
      await generateEnquiryCataloguePdf(
        enquiry,
        user,
        items
      );

    try {
      await transporter.sendMail({
        from:
          process.env.SMTP_USER,

        to:
          process.env.SHOP_OWNER_EMAIL,

        subject:
          `New Jewellery Enquiry #${enquiry.id.slice(
            0,
            8
          )}`,

        html,

        attachments: [
          {
            filename:
              `Enquiry-${enquiry.id}.pdf`,
            content:
              pdfBuffer,
          },
        ],
      });

      console.log(
        "ENQUIRY EMAIL SENT"
      );
    } catch (err) {
      console.error(
        "ENQUIRY EMAIL FAILED:",
        err
      );
    }

    return NextResponse.json({
      success: true,
      enquiryId:
        enquiry.id,
    });
  } catch (error) {
    console.error(
      "ENQUIRY ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to send enquiry",
      },
      {
        status: 500,
      }
    );
  }
}