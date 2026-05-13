import { Hono } from "hono";
import { s3 } from "../lib/s3";
import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const upload = new Hono()
  .post("/presign", async (c) => {
    try {
      const { filename, contentType } = await c.req.json();
      const key = `customers/${Date.now()}-${filename.replace(/\s+/g, "_")}`;

      const url = await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          ContentType: contentType,
        }),
        { expiresIn: 600 }
      );

      return c.json({ url, key }, 200);
    } catch (e) {
      return c.json({ error: "Upload not configured" }, 500);
    }
  })
  .post("/view-url", async (c) => {
    try {
      const { key } = await c.req.json();
      const url = await getSignedUrl(
        s3,
        new GetObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
        }),
        { expiresIn: 3600 }
      );
      return c.json({ url }, 200);
    } catch (e) {
      return c.json({ error: "Could not generate view URL" }, 500);
    }
  });
