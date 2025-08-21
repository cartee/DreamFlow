import { sql } from "drizzle-orm";
import { pgTable, text, varchar, uuid, timestamp, boolean, numeric, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["CrewMember", "CrewLead", "ShopTech", "Admin"]);
export const equipmentStatusEnum = pgEnum("equipment_status", ["Available", "Reserved", "Checked-Out", "In-Service", "Out-of-Service"]);
export const reservationStatusEnum = pgEnum("reservation_status", ["pending", "approved", "rejected", "active", "completed", "canceled"]);
export const issueSeverityEnum = pgEnum("issue_severity", ["low", "med", "high"]);
export const issueStatusEnum = pgEnum("issue_status", ["open", "in_progress", "resolved"]);
export const serviceRequestTypeEnum = pgEnum("service_request_type", ["fuel", "oil", "attachment", "other"]);
export const serviceRequestStatusEnum = pgEnum("service_request_status", ["open", "assigned", "in_progress", "done"]);

// Tables
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  role: userRoleEnum("role").notNull().default("CrewMember"),
  crewId: uuid("crew_id").references(() => crews.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crews = pgTable("crews", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const equipmentCategories = pgTable("equipment_categories", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const locations = pgTable("locations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address"),
  lat: numeric("lat"),
  lng: numeric("lng"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const equipment = pgTable("equipment", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  tag: text("tag").notNull().unique(),
  qrCode: text("qr_code").unique(),
  name: text("name").notNull(),
  categoryId: uuid("category_id").references(() => equipmentCategories.id),
  locationId: uuid("location_id").references(() => locations.id),
  status: equipmentStatusEnum("status").notNull().default("Available"),
  specs: jsonb("specs"),
  photoUrls: text("photo_urls").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reservations = pgTable("reservations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: uuid("equipment_id").references(() => equipment.id),
  userId: uuid("user_id").references(() => users.id),
  crewId: uuid("crew_id").references(() => crews.id),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  status: reservationStatusEnum("status").notNull().default("pending"),
  overrideReason: text("override_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const issues = pgTable("issues", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: uuid("equipment_id").references(() => equipment.id),
  reporterId: uuid("reporter_id").references(() => users.id),
  description: text("description").notNull(),
  severity: issueSeverityEnum("severity").notNull().default("med"),
  photoUrls: text("photo_urls").array(),
  markOutOfService: boolean("mark_out_of_service").default(false),
  status: issueStatusEnum("status").notNull().default("open"),
  assignedTo: uuid("assigned_to").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const serviceRequests = pgTable("service_requests", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: uuid("equipment_id").references(() => equipment.id),
  requesterId: uuid("requester_id").references(() => users.id),
  type: serviceRequestTypeEnum("type").notNull(),
  description: text("description").notNull(),
  locationId: uuid("location_id").references(() => locations.id),
  lat: numeric("lat"),
  lng: numeric("lng"),
  photoUrls: text("photo_urls").array(),
  status: serviceRequestStatusEnum("status").notNull().default("open"),
  assignedTo: uuid("assigned_to").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  doneAt: timestamp("done_at"),
});

export const serviceLogs = pgTable("service_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: uuid("equipment_id").references(() => equipment.id),
  techId: uuid("tech_id").references(() => users.id),
  notes: text("notes").notNull(),
  actions: jsonb("actions"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  actorId: uuid("actor_id").references(() => users.id),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: uuid("entity_id").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  name: true,
  phone: true,
  role: true,
  crewId: true,
});

export const insertCrewSchema = createInsertSchema(crews).pick({
  name: true,
});

export const insertEquipmentCategorySchema = createInsertSchema(equipmentCategories).pick({
  name: true,
});

export const insertLocationSchema = createInsertSchema(locations).pick({
  name: true,
  address: true,
  lat: true,
  lng: true,
});

export const insertEquipmentSchema = createInsertSchema(equipment).pick({
  tag: true,
  qrCode: true,
  name: true,
  categoryId: true,
  locationId: true,
  status: true,
  specs: true,
  photoUrls: true,
});

export const insertReservationSchema = createInsertSchema(reservations).pick({
  equipmentId: true,
  userId: true,
  crewId: true,
  startsAt: true,
  endsAt: true,
  status: true,
  overrideReason: true,
});

export const insertIssueSchema = createInsertSchema(issues).pick({
  equipmentId: true,
  reporterId: true,
  description: true,
  severity: true,
  photoUrls: true,
  markOutOfService: true,
});

export const insertServiceRequestSchema = createInsertSchema(serviceRequests).pick({
  equipmentId: true,
  requesterId: true,
  type: true,
  description: true,
  locationId: true,
  lat: true,
  lng: true,
  photoUrls: true,
});

export const insertServiceLogSchema = createInsertSchema(serviceLogs).pick({
  equipmentId: true,
  techId: true,
  notes: true,
  actions: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLog).pick({
  actorId: true,
  action: true,
  entity: true,
  entityId: true,
  metadata: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCrew = z.infer<typeof insertCrewSchema>;
export type Crew = typeof crews.$inferSelect;

export type InsertEquipmentCategory = z.infer<typeof insertEquipmentCategorySchema>;
export type EquipmentCategory = typeof equipmentCategories.$inferSelect;

export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locations.$inferSelect;

export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type Equipment = typeof equipment.$inferSelect;

export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type Reservation = typeof reservations.$inferSelect;

export type InsertIssue = z.infer<typeof insertIssueSchema>;
export type Issue = typeof issues.$inferSelect;

export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;
export type ServiceRequest = typeof serviceRequests.$inferSelect;

export type InsertServiceLog = z.infer<typeof insertServiceLogSchema>;
export type ServiceLog = typeof serviceLogs.$inferSelect;

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLog.$inferSelect;
