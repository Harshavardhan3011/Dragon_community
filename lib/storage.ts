import { createClient } from "@supabase/supabase-js";

export const ALLOWED_BUCKETS = ["news", "guild", "team", "site-assets"] as const;
export type StorageBucket = (typeof ALLOWED_BUCKETS)[number];

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fyzapuyendleituylgei.supabase.co";
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

// Initialize Supabase Client
export const supabaseStorage = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
  },
});

/**
 * Ensures the specified bucket exists in Supabase Storage and is public.
 */
export async function ensureBucketExists(bucket: StorageBucket): Promise<void> {
  try {
    const { data: bucketData, error: getError } =
      await supabaseStorage.storage.getBucket(bucket);

    if (getError || !bucketData) {
      // Bucket doesn't exist, create it as public
      const { error: createError } = await supabaseStorage.storage.createBucket(
        bucket,
        {
          public: true,
          fileSizeLimit: MAX_FILE_SIZE,
          allowedMimeTypes: ALLOWED_MIME_TYPES,
        }
      );

      if (createError && !createError.message.includes("already exists")) {
        console.warn(`Could not create bucket ${bucket}:`, createError.message);
      }
    }
  } catch (err) {
    console.warn(`Error ensuring bucket ${bucket} exists:`, err);
  }
}

/**
 * Uploads a file to Supabase Storage after validating file type and size.
 */
export async function uploadFileToStorage({
  file,
  bucket,
}: {
  file: File;
  bucket: StorageBucket;
}): Promise<{ url: string; bucket: StorageBucket; fileName: string }> {
  if (!ALLOWED_BUCKETS.includes(bucket)) {
    throw new Error(
      `Invalid bucket. Must be one of: ${ALLOWED_BUCKETS.join(", ")}`
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 5MB limit.");
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
    throw new Error(
      "Invalid file type. Only JPG, JPEG, PNG, and WEBP formats are allowed."
    );
  }

  // Auto-initialize bucket if needed
  await ensureBucketExists(bucket);

  const fileExt = file.name.split(".").pop()?.toLowerCase() || "webp";
  const sanitizedOriginalName = file.name
    .substring(0, file.name.lastIndexOf("."))
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-");
  
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const fileName = `${timestamp}-${sanitizedOriginalName}-${randomStr}.${fileExt}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { data, error } = await supabaseStorage.storage
    .from(bucket)
    .upload(fileName, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabaseStorage.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return {
    url: publicUrlData.publicUrl,
    bucket,
    fileName,
  };
}
