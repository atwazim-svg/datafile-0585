import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  surname: text("surname").notNull(),
  otherName: text("other_name"),
  bookingName: text("booking_name"),
  otherBookingName: text("other_booking_name"),
  passportNumber: text("passport_number"),
  dob: text("dob"),
  passportIssueDate: text("passport_issue_date"),
  passportExpDate: text("passport_exp_date"),
  visaNumber: text("visa_number"),
  visaIssueDate: text("visa_issue_date"),
  visaExpDate: text("visa_exp_date"),
  visaCountry: text("visa_country"),
  contactNum: text("contact_num"),
  email: text("email"),
  address: text("address"),
  other: text("other"),
  specialRemarks: text("special_remarks"),
  otherVisaDetails: text("other_visa_details"),
  extraVisaNumber: text("extra_visa_number"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const customerFiles = sqliteTable("customer_files", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  fileType: text("file_type").notNull(), // "photo" | "passport" | "document"
  fileKey: text("file_key").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  uploadedAt: integer("uploaded_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
