export enum Role {
  SUPERADMIN = 'SUPERADMIN',
  ADMIN = 'ADMIN',
  USER = 'USER',
  SPECIALIST = 'SPECIALIST',
}

export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface User {
  id: string;
  name: string;
  email: string;
  profilePhoto: string | null;
  password?: string;
  role: Role;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Specialist {
  id: string;
  name: string;
  email: string;
  specialty: string | null;
  profilePhoto: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number | null;
  specialistId: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Appointment {
  id: string;
  userId: string;
  specialistId: string;
  serviceId: string;
  status: AppointmentStatus;
  date: string | Date;
  startTime: string | Date;
  endTime: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Availability {
  id: string;
  specialistId: string;
  dayOfWeek: number;
  startTime: string | Date;
  endTime: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
