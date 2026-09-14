export type UserRole = 'owner' | 'admin' | 'manager' | 'viewer';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  gstNumber: string | null;
  currency: string;
  timezone: string;
  plan: 'starter' | 'growth' | 'enterprise';
  createdAt: string;
}

export interface OrganizationMember {
  id: string;
  orgId: string;
  userId: string;
  role: UserRole;
  createdAt: string;
}
