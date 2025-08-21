import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import {
  insertUserSchema, insertCrewSchema, insertEquipmentCategorySchema,
  insertLocationSchema, insertEquipmentSchema, insertReservationSchema,
  insertIssueSchema, insertServiceRequestSchema, insertServiceLogSchema,
  insertAuditLogSchema
} from "@shared/schema";

interface AuthenticatedRequest extends Request {
  user?: any;
}

// Simple middleware to simulate authentication
const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // In production, this would validate JWT token
  const userId = req.headers['x-user-id'] as string;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.user = { id: userId };
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        console.log('Received WebSocket message:', data);
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // Broadcast to all connected clients
  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // Auth routes
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      console.log('Login attempt for email:', email);
      
      const user = await storage.getUserByEmail(email);
      console.log('User found:', user);
      
      if (!user) {
        console.log('User not found for email:', email);
        return res.status(401).json({ error: 'User not found' });
      }

      // In production, validate password and create JWT token
      console.log('Login successful for user:', user.id);
      res.json({ user, token: `mock-token-${user.id}` });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // User routes
  app.get('/api/users/me', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  });

  app.get('/api/users', authenticate, async (req, res) => {
    try {
      const { crewId } = req.query;
      if (crewId) {
        const users = await storage.getUsersInCrew(crewId as string);
        res.json(users);
      } else {
        // Only admin can see all users
        res.status(403).json({ error: 'Unauthorized' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });

  app.post('/api/users', authenticate, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: 'Invalid user data' });
    }
  });

  // Equipment routes
  app.get('/api/equipment', authenticate, async (req, res) => {
    try {
      const { category, location, status, search } = req.query;
      
      let equipmentList;
      if (category) {
        equipmentList = await storage.getEquipmentByCategory(category as string);
      } else if (location) {
        equipmentList = await storage.getEquipmentByLocation(location as string);
      } else if (status) {
        equipmentList = await storage.getEquipmentByStatus(status as string);
      } else {
        equipmentList = await storage.getAllEquipment();
      }

      // Simple search filter
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        equipmentList = equipmentList.filter(item =>
          item.name.toLowerCase().includes(searchTerm) ||
          item.tag.toLowerCase().includes(searchTerm)
        );
      }

      res.json(equipmentList);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch equipment' });
    }
  });

  app.get('/api/equipment/:id', authenticate, async (req, res) => {
    try {
      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        return res.status(404).json({ error: 'Equipment not found' });
      }
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch equipment' });
    }
  });

  app.get('/api/equipment/qr/:qrCode', authenticate, async (req, res) => {
    try {
      const equipment = await storage.getEquipmentByQRCode(req.params.qrCode);
      if (!equipment) {
        return res.status(404).json({ error: 'Equipment not found' });
      }
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch equipment' });
    }
  });

  app.post('/api/equipment', authenticate, async (req, res) => {
    try {
      const equipmentData = insertEquipmentSchema.parse(req.body);
      const equipment = await storage.createEquipment(equipmentData);
      
      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'CREATE',
        entity: 'equipment',
        entityId: equipment.id,
        metadata: { equipment }
      });

      broadcast({ type: 'EQUIPMENT_CREATED', data: equipment });
      res.status(201).json(equipment);
    } catch (error) {
      res.status(400).json({ error: 'Invalid equipment data' });
    }
  });

  app.patch('/api/equipment/:id', authenticate, async (req, res) => {
    try {
      const updates = req.body;
      const equipment = await storage.updateEquipment(req.params.id, updates);
      
      if (!equipment) {
        return res.status(404).json({ error: 'Equipment not found' });
      }

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'UPDATE',
        entity: 'equipment',
        entityId: equipment.id,
        metadata: { updates }
      });

      broadcast({ type: 'EQUIPMENT_UPDATED', data: equipment });
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update equipment' });
    }
  });

  // Reservation routes
  app.get('/api/reservations', authenticate, async (req, res) => {
    try {
      const { userId, crewId, startDate, endDate } = req.query;
      
      let reservations;
      if (userId) {
        reservations = await storage.getUserReservations(userId as string);
      } else if (crewId) {
        reservations = await storage.getCrewReservations(crewId as string);
      } else if (startDate && endDate) {
        reservations = await storage.getReservationsInRange(
          new Date(startDate as string),
          new Date(endDate as string)
        );
      } else {
        reservations = await storage.getActiveReservations();
      }

      res.json(reservations);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch reservations' });
    }
  });

  app.post('/api/reservations', authenticate, async (req, res) => {
    try {
      const reservationData = insertReservationSchema.parse(req.body);
      
      // Check for conflicts
      const hasConflict = await storage.checkReservationConflict(
        reservationData.equipmentId!,
        reservationData.startsAt,
        reservationData.endsAt
      );

      if (hasConflict) {
        return res.status(409).json({ error: 'Reservation conflict detected' });
      }

      const reservation = await storage.createReservation(reservationData);

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'CREATE',
        entity: 'reservation',
        entityId: reservation.id,
        metadata: { reservation }
      });

      broadcast({ type: 'RESERVATION_CREATED', data: reservation });
      res.status(201).json(reservation);
    } catch (error) {
      res.status(400).json({ error: 'Invalid reservation data' });
    }
  });

  app.patch('/api/reservations/:id', authenticate, async (req, res) => {
    try {
      const updates = req.body;
      const reservation = await storage.updateReservation(req.params.id, updates);
      
      if (!reservation) {
        return res.status(404).json({ error: 'Reservation not found' });
      }

      // Update equipment status if reservation is being started/ended
      if (updates.status === 'active') {
        await storage.updateEquipment(reservation.equipmentId!, { status: 'Checked-Out' });
      } else if (updates.status === 'completed') {
        await storage.updateEquipment(reservation.equipmentId!, { status: 'Available' });
      }

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'UPDATE',
        entity: 'reservation',
        entityId: reservation.id,
        metadata: { updates }
      });

      broadcast({ type: 'RESERVATION_UPDATED', data: reservation });
      res.json(reservation);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update reservation' });
    }
  });

  // Issue routes
  app.get('/api/issues', authenticate, async (req, res) => {
    try {
      const { status, equipmentId } = req.query;
      
      let issues;
      if (status) {
        issues = await storage.getIssuesByStatus(status as string);
      } else if (equipmentId) {
        issues = await storage.getEquipmentIssues(equipmentId as string);
      } else {
        issues = await storage.getAllIssues();
      }

      res.json(issues);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch issues' });
    }
  });

  app.post('/api/issues', authenticate, async (req, res) => {
    try {
      const issueData = insertIssueSchema.parse(req.body);
      const issue = await storage.createIssue(issueData);

      // Mark equipment out of service if requested
      if (issueData.markOutOfService && issueData.equipmentId) {
        await storage.updateEquipment(issueData.equipmentId, { status: 'Out-of-Service' });
      }

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'CREATE',
        entity: 'issue',
        entityId: issue.id,
        metadata: { issue }
      });

      broadcast({ type: 'ISSUE_CREATED', data: issue });
      res.status(201).json(issue);
    } catch (error) {
      res.status(400).json({ error: 'Invalid issue data' });
    }
  });

  app.patch('/api/issues/:id', authenticate, async (req, res) => {
    try {
      const updates = req.body;
      const issue = await storage.updateIssue(req.params.id, updates);
      
      if (!issue) {
        return res.status(404).json({ error: 'Issue not found' });
      }

      // Update equipment status when issue is resolved
      if (updates.status === 'resolved' && issue.equipmentId) {
        await storage.updateEquipment(issue.equipmentId, { status: 'Available' });
      }

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'UPDATE',
        entity: 'issue',
        entityId: issue.id,
        metadata: { updates }
      });

      broadcast({ type: 'ISSUE_UPDATED', data: issue });
      res.json(issue);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update issue' });
    }
  });

  // Service Request routes
  app.get('/api/service-requests', authenticate, async (req, res) => {
    try {
      const { status, type } = req.query;
      
      let requests;
      if (status) {
        requests = await storage.getServiceRequestsByStatus(status as string);
      } else if (type) {
        requests = await storage.getServiceRequestsByType(type as string);
      } else {
        requests = await storage.getAllServiceRequests();
      }

      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch service requests' });
    }
  });

  app.post('/api/service-requests', authenticate, async (req, res) => {
    try {
      const requestData = insertServiceRequestSchema.parse(req.body);
      const serviceRequest = await storage.createServiceRequest(requestData);

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'CREATE',
        entity: 'service_request',
        entityId: serviceRequest.id,
        metadata: { serviceRequest }
      });

      broadcast({ type: 'SERVICE_REQUEST_CREATED', data: serviceRequest });
      res.status(201).json(serviceRequest);
    } catch (error) {
      res.status(400).json({ error: 'Invalid service request data' });
    }
  });

  app.patch('/api/service-requests/:id', authenticate, async (req, res) => {
    try {
      const updates = req.body;
      const serviceRequest = await storage.updateServiceRequest(req.params.id, updates);
      
      if (!serviceRequest) {
        return res.status(404).json({ error: 'Service request not found' });
      }

      await storage.createAuditLog({
        actorId: req.user.id,
        action: 'UPDATE',
        entity: 'service_request',
        entityId: serviceRequest.id,
        metadata: { updates }
      });

      broadcast({ type: 'SERVICE_REQUEST_UPDATED', data: serviceRequest });
      res.json(serviceRequest);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update service request' });
    }
  });

  // Categories and Locations
  app.get('/api/categories', authenticate, async (req, res) => {
    try {
      const categories = await storage.getAllEquipmentCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  app.get('/api/locations', authenticate, async (req, res) => {
    try {
      const locations = await storage.getAllLocations();
      res.json(locations);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch locations' });
    }
  });

  app.get('/api/crews', authenticate, async (req, res) => {
    try {
      const crews = await storage.getAllCrews();
      res.json(crews);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch crews' });
    }
  });

  // Audit Log
  app.get('/api/audit-logs', authenticate, async (req, res) => {
    try {
      const { limit } = req.query;
      const logs = await storage.getAuditLogs(limit ? parseInt(limit as string) : undefined);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch audit logs' });
    }
  });

  return httpServer;
}
