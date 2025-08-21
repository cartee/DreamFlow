export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'CrewMember' | 'CrewLead' | 'ShopTech' | 'Admin';
  crewId?: string;
  createdAt?: Date;
}

export interface Crew {
  id: string;
  name: string;
  createdAt?: Date;
}

export interface EquipmentCategory {
  id: string;
  name: string;
  createdAt?: Date;
}

export interface Location {
  id: string;
  name: string;
  address?: string;
  lat?: string;
  lng?: string;
  createdAt?: Date;
}

export interface Equipment {
  id: string;
  tag: string;
  qrCode?: string;
  name: string;
  categoryId?: string;
  locationId?: string;
  status: 'Available' | 'Reserved' | 'Checked-Out' | 'In-Service' | 'Out-of-Service';
  specs?: Record<string, any>;
  photoUrls?: string[];
  createdAt?: Date;
  category?: EquipmentCategory;
  location?: Location;
}

export interface Reservation {
  id: string;
  equipmentId?: string;
  userId?: string;
  crewId?: string;
  startsAt: Date;
  endsAt: Date;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'completed' | 'canceled';
  overrideReason?: string;
  createdAt?: Date;
  equipment?: Equipment;
  user?: User;
  crew?: Crew;
}

export interface Issue {
  id: string;
  equipmentId?: string;
  reporterId?: string;
  description: string;
  severity: 'low' | 'med' | 'high';
  photoUrls?: string[];
  markOutOfService?: boolean;
  status: 'open' | 'in_progress' | 'resolved';
  assignedTo?: string;
  createdAt?: Date;
  resolvedAt?: Date;
  equipment?: Equipment;
  reporter?: User;
  assignedTech?: User;
}

export interface ServiceRequest {
  id: string;
  equipmentId?: string;
  requesterId?: string;
  type: 'fuel' | 'oil' | 'attachment' | 'other';
  description: string;
  locationId?: string;
  lat?: string;
  lng?: string;
  photoUrls?: string[];
  status: 'open' | 'assigned' | 'in_progress' | 'done';
  assignedTo?: string;
  createdAt?: Date;
  doneAt?: Date;
  equipment?: Equipment;
  requester?: User;
  assignedTech?: User;
  location?: Location;
}

export interface ServiceLog {
  id: string;
  equipmentId?: string;
  techId?: string;
  notes: string;
  actions?: Record<string, any>;
  createdAt?: Date;
  equipment?: Equipment;
  tech?: User;
}

export interface AuditLog {
  id: string;
  actorId?: string;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, any>;
  createdAt?: Date;
  actor?: User;
}

export interface DashboardStats {
  activeReservations: number;
  dueSoon: number;
  totalEquipment: number;
  availableEquipment: number;
  openIssues: number;
  pendingRequests: number;
}

export interface WebSocketMessage {
  type: string;
  data: any;
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  action: () => void;
}

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: Date;
  read: boolean;
}

export type FilterOption = {
  value: string;
  label: string;
  count?: number;
};

export type SortOption = {
  value: string;
  label: string;
  field: string;
  direction: 'asc' | 'desc';
};
