import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function POST(
  request: Request
) {
  try {
    const formData =
      await request.formData();

    const file =
      formData.get(
        "file"
      ) as File;

    if (!file) {
      return NextResponse.json(
        {
          error:
            "No file uploaded",
        },
        {
          status: 400,
        }
      );
    }

    const bytes =
      await file.arrayBuffer();

    const buffer =
      Buffer.from(bytes);

    const fileName =
      `${Date.now()}-${file.name}`;

    const uploadDir =
      path.join(
        process.cwd(),
        "public",
        "uploads",
        "company-logos"
      );

    await fs.mkdir(
      uploadDir,
      {
        recursive: true,
      }
    );

    await fs.writeFile(
      path.join(
        uploadDir,
        fileName
      ),
      buffer
    );

    return NextResponse.json({
      url: `/uploads/company-logos/${fileName}`,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Upload failed",
      },
      {
        status: 500,
      }
    );
  }
}