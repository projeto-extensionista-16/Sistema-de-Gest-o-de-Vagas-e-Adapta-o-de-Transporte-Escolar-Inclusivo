export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type RoleType =
  | "ADMIN"
  | "FLEET_MANAGER"
  | "SCHOOL_DIRECTOR"
  | "DRIVER"
  | "MONITOR"
  | "GUARDIAN";

export interface OrganizationMembership {
  id: string;
  organization: string;
  organization_name: string;
  role: RoleType;
  role_display: string;
  is_active: boolean;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  primary_role: RoleType | null;
  primary_organization_id: string | null;
  primary_organization_name: string | null;
  can_view_sensitive_mobility_notes: boolean;
  memberships: OrganizationMembership[];
}

export interface StudentNeed {
  id?: string;
  wheelchair_type: "NONE" | "MANUAL" | "MOTORIZED" | "ADAPTED_STROLLER";
  wheelchair_type_display?: string;
  requires_companion: boolean;
  boarding_assistance: boolean;
  mobility_notes: string;
}

export interface StudentGuardianLink {
  id: string;
  guardian: string;
  guardian_name: string;
  guardian_phone: string;
  relationship: string;
  is_primary: boolean;
  can_receive_notifications: boolean;
}

export interface Student {
  id: string;
  organization: string;
  full_name: string;
  birth_date: string;
  registration_number: string;
  is_active: boolean;
  need: StudentNeed | null;
  guardians: StudentGuardianLink[];
}

export interface School {
  id: string;
  organization: string;
  name: string;
  address: string;
  latitude: string | null;
  longitude: string | null;
  phone: string;
  is_active: boolean;
}

export interface Vacancy {
  id: string;
  school: string;
  school_name: string;
  school_year: number;
  total_capacity: number;
  accessible_capacity: number;
  occupied_total: number;
  occupied_accessible: number;
  available_total: number;
  available_accessible: number;
  status: "OPEN" | "FULL" | "CLOSED";
}

export interface TransportRequest {
  id: string;
  student: string;
  student_name: string;
  school: string;
  school_name: string;
  vacancy: string | null;
  pickup_address: string;
  pickup_latitude: string | null;
  pickup_longitude: string | null;
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "CANCELLED";
  wheelchair_type: string;
  enrollment_id: string | null;
  requested_at: string;
}

export interface Enrollment {
  id: string;
  student: string;
  student_name: string;
  school: string;
  school_name: string;
  request: string;
  start_date: string;
  end_date: string | null;
  status: "ACTIVE" | "SUSPENDED" | "ENDED";
}

export interface Vehicle {
  id: string;
  organization: string;
  plate: string;
  model: string;
  brand: string;
  manufacturing_year: number;
  passenger_capacity: number;
  wheelchair_capacity: number;
  has_hydraulic_lift: boolean;
  is_active: boolean;
}

export interface Driver {
  id: string;
  full_name: string;
  cpf: string;
  cnh_number: string;
  cnh_category: string;
  cnh_expiration: string;
  is_cnh_expired: boolean;
  is_active: boolean;
}

export interface Monitor {
  id: string;
  full_name: string;
  cpf: string;
  phone: string;
  is_active: boolean;
}
