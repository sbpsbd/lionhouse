import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";
const allowed = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["image/avif", "avif"]]);
export async function POST(request: Request) {
  const endpoint = process.env.R2_ENDPOINT;
  const bucket = process.env.R2_BUCKET;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicUrl) {
    return NextResponse.json({ error: "Image storage is not configured. Add Cloudflare R2 settings to the server environment." }, { status: 503 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  const extension = allowed.get(file.type);
  if (!extension) return NextResponse.json({ error: "Use JPG, PNG, WebP or AVIF images." }, { status: 415 });
  if (file.size < 1 || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Image size must be 5 MB or less." }, { status: 413 });
  const key = `products/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${extension}`;
  try {
    const client = new S3Client({ region: "auto", endpoint, credentials: { accessKeyId, secretAccessKey } });
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: Buffer.from(await file.arrayBuffer()), ContentType: file.type, CacheControl: "public, max-age=31536000, immutable" }));
    return NextResponse.json({ url: `${publicUrl}/${key}`, key }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Upload failed. Check the R2 bucket and API credentials." }, { status: 502 });
  }
}
