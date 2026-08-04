import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import {
  uploadFileToStorage,
  ALLOWED_BUCKETS,
  StorageBucket,
} from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in to upload files." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const bucket = formData.get("bucket") as StorageBucket | null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No file uploaded or invalid file object." },
        { status: 400 }
      );
    }

    if (!bucket || !ALLOWED_BUCKETS.includes(bucket)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid bucket parameter. Allowed buckets: ${ALLOWED_BUCKETS.join(
            ", "
          )}`,
        },
        { status: 400 }
      );
    }

    const result = await uploadFileToStorage({ file, bucket });

    return NextResponse.json({
      success: true,
      url: result.url,
      bucket: result.bucket,
      fileName: result.fileName,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An error occurred during upload.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
