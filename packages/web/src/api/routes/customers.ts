import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const customers = new Hono()
  .get("/", async (c) => {
    const search = c.req.query("search") || "";
    let all = await db.select().from(schema.customers).orderBy(schema.customers.createdAt);
    if (search) {
      const s = search.toLowerCase();
      all = all.filter(
        (cu) =>
          cu.surname?.toLowerCase().includes(s) ||
          cu.otherName?.toLowerCase().includes(s) ||
          cu.bookingName?.toLowerCase().includes(s) ||
          cu.passportNumber?.toLowerCase().includes(s) ||
          cu.email?.toLowerCase().includes(s) ||
          cu.contactNum?.toLowerCase().includes(s)
      );
    }
    return c.json({ customers: all }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [customer] = await db.insert(schema.customers).values({
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    return c.json({ customer }, 201);
  })
  .get("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const [customer] = await db.select().from(schema.customers).where(eq(schema.customers.id, id));
    if (!customer) return c.json({ error: "Not found" }, 404);
    const files = await db.select().from(schema.customerFiles).where(eq(schema.customerFiles.customerId, id));
    return c.json({ customer, files }, 200);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [customer] = await db.update(schema.customers)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(schema.customers.id, id))
      .returning();
    return c.json({ customer }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.customers).where(eq(schema.customers.id, id));
    return c.json({ success: true }, 200);
  })
  .post("/:id/files", async (c) => {
    const customerId = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [file] = await db.insert(schema.customerFiles).values({
      customerId,
      fileType: body.fileType,
      fileKey: body.fileKey,
      fileName: body.fileName,
      fileSize: body.fileSize,
      mimeType: body.mimeType,
      uploadedAt: new Date(),
    }).returning();
    return c.json({ file }, 201);
  })
  .delete("/:id/files/:fileId", async (c) => {
    const fileId = parseInt(c.req.param("fileId"));
    await db.delete(schema.customerFiles).where(eq(schema.customerFiles.id, fileId));
    return c.json({ success: true }, 200);
  });
