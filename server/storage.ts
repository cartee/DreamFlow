import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, gte, lte, desc, asc } from "drizzle-orm";
import {
  users, crews, equipmentCategories, locations, equipment, reservations,
  issues, serviceRequests, serviceLogs, auditLog,
  type User, type InsertUser, type Crew, type InsertCrew,
  type EquipmentCategory, type InsertEquipmentCategory,
  type Location, type InsertLocation, type Equipment, type InsertEquipment,
  type Reservation, type InsertReservation, type Issue, type InsertIssue,
  type ServiceRequest, type InsertServiceRequest,
  type ServiceLog, type InsertServiceLog, type AuditLog, type InsertAuditLog
} from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  getUsersInCrew(crewId: string): Promise<User[]>;

  // Crews
  getCrew(id: string): Promise<Crew | undefined>;
  getAllCrews(): Promise<Crew[]>;
  createCrew(crew: InsertCrew): Promise<Crew>;

  // Equipment Categories
  getEquipmentCategory(id: string): Promise<EquipmentCategory | undefined>;
  getAllEquipmentCategories(): Promise<EquipmentCategory[]>;
  createEquipmentCategory(category: InsertEquipmentCategory): Promise<EquipmentCategory>;

  // Locations
  getLocation(id: string): Promise<Location | undefined>;
  getAllLocations(): Promise<Location[]>;
  createLocation(location: InsertLocation): Promise<Location>;

  // Equipment
  getEquipment(id: string): Promise<Equipment | undefined>;
  getEquipmentByTag(tag: string): Promise<Equipment | undefined>;
  getEquipmentByQRCode(qrCode: string): Promise<Equipment | undefined>;
  getAllEquipment(): Promise<Equipment[]>;
  getEquipmentByCategory(categoryId: string): Promise<Equipment[]>;
  getEquipmentByLocation(locationId: string): Promise<Equipment[]>;
  getEquipmentByStatus(status: string): Promise<Equipment[]>;
  createEquipment(equipment: InsertEquipment): Promise<Equipment>;
  updateEquipment(id: string, updates: Partial<InsertEquipment>): Promise<Equipment | undefined>;

  // Reservations
  getReservation(id: string): Promise<Reservation | undefined>;
  getUserReservations(userId: string): Promise<Reservation[]>;
  getCrewReservations(crewId: string): Promise<Reservation[]>;
  getEquipmentReservations(equipmentId: string): Promise<Reservation[]>;
  getActiveReservations(): Promise<Reservation[]>;
  getReservationsInRange(startDate: Date, endDate: Date): Promise<Reservation[]>;
  checkReservationConflict(equipmentId: string, startDate: Date, endDate: Date, excludeId?: string): Promise<boolean>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: string, updates: Partial<InsertReservation>): Promise<Reservation | undefined>;

  // Issues
  getIssue(id: string): Promise<Issue | undefined>;
  getAllIssues(): Promise<Issue[]>;
  getEquipmentIssues(equipmentId: string): Promise<Issue[]>;
  getIssuesByStatus(status: string): Promise<Issue[]>;
  createIssue(issue: InsertIssue): Promise<Issue>;
  updateIssue(id: string, updates: Partial<InsertIssue>): Promise<Issue | undefined>;

  // Service Requests
  getServiceRequest(id: string): Promise<ServiceRequest | undefined>;
  getAllServiceRequests(): Promise<ServiceRequest[]>;
  getServiceRequestsByStatus(status: string): Promise<ServiceRequest[]>;
  getServiceRequestsByType(type: string): Promise<ServiceRequest[]>;
  createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest>;
  updateServiceRequest(id: string, updates: Partial<InsertServiceRequest>): Promise<ServiceRequest | undefined>;

  // Service Logs
  getServiceLog(id: string): Promise<ServiceLog | undefined>;
  getEquipmentServiceLogs(equipmentId: string): Promise<ServiceLog[]>;
  createServiceLog(log: InsertServiceLog): Promise<ServiceLog>;

  // Audit Log
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async getUsersInCrew(crewId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.crewId, crewId));
  }

  // Crews
  async getCrew(id: string): Promise<Crew | undefined> {
    const result = await db.select().from(crews).where(eq(crews.id, id)).limit(1);
    return result[0];
  }

  async getAllCrews(): Promise<Crew[]> {
    return await db.select().from(crews).orderBy(asc(crews.name));
  }

  async createCrew(crew: InsertCrew): Promise<Crew> {
    const result = await db.insert(crews).values(crew).returning();
    return result[0];
  }

  // Equipment Categories
  async getEquipmentCategory(id: string): Promise<EquipmentCategory | undefined> {
    const result = await db.select().from(equipmentCategories).where(eq(equipmentCategories.id, id)).limit(1);
    return result[0];
  }

  async getAllEquipmentCategories(): Promise<EquipmentCategory[]> {
    return await db.select().from(equipmentCategories).orderBy(asc(equipmentCategories.name));
  }

  async createEquipmentCategory(category: InsertEquipmentCategory): Promise<EquipmentCategory> {
    const result = await db.insert(equipmentCategories).values(category).returning();
    return result[0];
  }

  // Locations
  async getLocation(id: string): Promise<Location | undefined> {
    const result = await db.select().from(locations).where(eq(locations.id, id)).limit(1);
    return result[0];
  }

  async getAllLocations(): Promise<Location[]> {
    return await db.select().from(locations).orderBy(asc(locations.name));
  }

  async createLocation(location: InsertLocation): Promise<Location> {
    const result = await db.insert(locations).values(location).returning();
    return result[0];
  }

  // Equipment
  async getEquipment(id: string): Promise<Equipment | undefined> {
    const result = await db.select().from(equipment).where(eq(equipment.id, id)).limit(1);
    return result[0];
  }

  async getEquipmentByTag(tag: string): Promise<Equipment | undefined> {
    const result = await db.select().from(equipment).where(eq(equipment.tag, tag)).limit(1);
    return result[0];
  }

  async getEquipmentByQRCode(qrCode: string): Promise<Equipment | undefined> {
    const result = await db.select().from(equipment).where(eq(equipment.qrCode, qrCode)).limit(1);
    return result[0];
  }

  async getAllEquipment(): Promise<Equipment[]> {
    return await db.select().from(equipment).orderBy(asc(equipment.name));
  }

  async getEquipmentByCategory(categoryId: string): Promise<Equipment[]> {
    return await db.select().from(equipment).where(eq(equipment.categoryId, categoryId));
  }

  async getEquipmentByLocation(locationId: string): Promise<Equipment[]> {
    return await db.select().from(equipment).where(eq(equipment.locationId, locationId));
  }

  async getEquipmentByStatus(status: string): Promise<Equipment[]> {
    return await db.select().from(equipment).where(eq(equipment.status, status as any));
  }

  async createEquipment(equipmentData: InsertEquipment): Promise<Equipment> {
    const result = await db.insert(equipment).values(equipmentData).returning();
    return result[0];
  }

  async updateEquipment(id: string, updates: Partial<InsertEquipment>): Promise<Equipment | undefined> {
    const result = await db.update(equipment).set(updates).where(eq(equipment.id, id)).returning();
    return result[0];
  }

  // Reservations
  async getReservation(id: string): Promise<Reservation | undefined> {
    const result = await db.select().from(reservations).where(eq(reservations.id, id)).limit(1);
    return result[0];
  }

  async getUserReservations(userId: string): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.userId, userId)).orderBy(desc(reservations.startsAt));
  }

  async getCrewReservations(crewId: string): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.crewId, crewId)).orderBy(desc(reservations.startsAt));
  }

  async getEquipmentReservations(equipmentId: string): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.equipmentId, equipmentId)).orderBy(desc(reservations.startsAt));
  }

  async getActiveReservations(): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.status, "active"));
  }

  async getReservationsInRange(startDate: Date, endDate: Date): Promise<Reservation[]> {
    return await db.select().from(reservations)
      .where(and(
        gte(reservations.startsAt, startDate),
        lte(reservations.endsAt, endDate)
      ))
      .orderBy(asc(reservations.startsAt));
  }

  async checkReservationConflict(equipmentId: string, startDate: Date, endDate: Date, excludeId?: string): Promise<boolean> {
    let query = db.select().from(reservations)
      .where(and(
        eq(reservations.equipmentId, equipmentId),
        // Check for overlap: new start < existing end AND new end > existing start
        and(
          lte(reservations.startsAt, endDate),
          gte(reservations.endsAt, startDate)
        )
      ));

    if (excludeId) {
      // Add condition to exclude specific reservation
      query = query.where(and(
        eq(reservations.equipmentId, equipmentId),
        and(
          lte(reservations.startsAt, endDate),
          gte(reservations.endsAt, startDate)
        )
      ));
    }

    const conflicts = await query;
    return conflicts.length > 0;
  }

  async createReservation(reservation: InsertReservation): Promise<Reservation> {
    const result = await db.insert(reservations).values(reservation).returning();
    return result[0];
  }

  async updateReservation(id: string, updates: Partial<InsertReservation>): Promise<Reservation | undefined> {
    const result = await db.update(reservations).set(updates).where(eq(reservations.id, id)).returning();
    return result[0];
  }

  // Issues
  async getIssue(id: string): Promise<Issue | undefined> {
    const result = await db.select().from(issues).where(eq(issues.id, id)).limit(1);
    return result[0];
  }

  async getAllIssues(): Promise<Issue[]> {
    return await db.select().from(issues).orderBy(desc(issues.createdAt));
  }

  async getEquipmentIssues(equipmentId: string): Promise<Issue[]> {
    return await db.select().from(issues).where(eq(issues.equipmentId, equipmentId)).orderBy(desc(issues.createdAt));
  }

  async getIssuesByStatus(status: string): Promise<Issue[]> {
    return await db.select().from(issues).where(eq(issues.status, status as any)).orderBy(desc(issues.createdAt));
  }

  async createIssue(issue: InsertIssue): Promise<Issue> {
    const result = await db.insert(issues).values(issue).returning();
    return result[0];
  }

  async updateIssue(id: string, updates: Partial<InsertIssue>): Promise<Issue | undefined> {
    const result = await db.update(issues).set(updates).where(eq(issues.id, id)).returning();
    return result[0];
  }

  // Service Requests
  async getServiceRequest(id: string): Promise<ServiceRequest | undefined> {
    const result = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id)).limit(1);
    return result[0];
  }

  async getAllServiceRequests(): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests).orderBy(desc(serviceRequests.createdAt));
  }

  async getServiceRequestsByStatus(status: string): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests).where(eq(serviceRequests.status, status as any)).orderBy(desc(serviceRequests.createdAt));
  }

  async getServiceRequestsByType(type: string): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests).where(eq(serviceRequests.type, type as any)).orderBy(desc(serviceRequests.createdAt));
  }

  async createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest> {
    const result = await db.insert(serviceRequests).values(request).returning();
    return result[0];
  }

  async updateServiceRequest(id: string, updates: Partial<InsertServiceRequest>): Promise<ServiceRequest | undefined> {
    const result = await db.update(serviceRequests).set(updates).where(eq(serviceRequests.id, id)).returning();
    return result[0];
  }

  // Service Logs
  async getServiceLog(id: string): Promise<ServiceLog | undefined> {
    const result = await db.select().from(serviceLogs).where(eq(serviceLogs.id, id)).limit(1);
    return result[0];
  }

  async getEquipmentServiceLogs(equipmentId: string): Promise<ServiceLog[]> {
    return await db.select().from(serviceLogs).where(eq(serviceLogs.equipmentId, equipmentId)).orderBy(desc(serviceLogs.createdAt));
  }

  async createServiceLog(log: InsertServiceLog): Promise<ServiceLog> {
    const result = await db.insert(serviceLogs).values(log).returning();
    return result[0];
  }

  // Audit Log
  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const result = await db.insert(auditLog).values(log).returning();
    return result[0];
  }

  async getAuditLogs(limit: number = 100): Promise<AuditLog[]> {
    return await db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(limit);
  }
}

export const storage = new DatabaseStorage();
