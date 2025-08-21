import type { User } from '@/types';

export const AUTH_TOKEN_KEY = 'crew-gear-auth-token';
export const USER_KEY = 'crew-gear-user';

export const getStoredToken = (): string | null => {
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setStoredToken = (token: string) => {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const removeStoredToken = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
};

export const getStoredUser = (): User | null => {
  const stored = localStorage.getItem(USER_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const setStoredUser = (user: User) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const removeStoredUser = () => {
  localStorage.removeItem(USER_KEY);
};

export const clearAuth = () => {
  removeStoredToken();
  removeStoredUser();
};

export const isValidRole = (role: string): role is User['role'] => {
  return ['CrewMember', 'CrewLead', 'ShopTech', 'Admin'].includes(role);
};

export const hasPermission = (userRole: User['role'], requiredRole: User['role']): boolean => {
  const hierarchy = {
    'CrewMember': 1,
    'CrewLead': 2,
    'ShopTech': 3,
    'Admin': 4,
  };

  return hierarchy[userRole] >= hierarchy[requiredRole];
};

export const canApproveReservations = (userRole: User['role']): boolean => {
  return ['CrewLead', 'ShopTech', 'Admin'].includes(userRole);
};

export const canManageEquipment = (userRole: User['role']): boolean => {
  return ['ShopTech', 'Admin'].includes(userRole);
};

export const canAccessAdmin = (userRole: User['role']): boolean => {
  return userRole === 'Admin';
};
