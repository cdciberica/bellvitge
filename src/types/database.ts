// Database types for Expense Control Application

export interface Admin {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

export interface Therapist {
  id: string;
  name: string;
  surname: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

export interface User {
  id: string;
  name: string;
  surname: string;
  mobile?: string;
  email: string;
  password_hash: string;
  controller_id?: string;
  created_at: Date;
}

export interface Controller {
  id: string;
  name: string;
  surname: string;
  mobile?: string;
  email: string;
  password_hash: string;
  user_id?: string;
  signoff_code: string;
  created_at: Date;
}

export interface TherapistUser {
  therapist_id: string;
  user_id: string;
  assigned_date: Date;
}

export interface ChargeType {
  id: string;
  name: string;
  created_at: Date;
}

export interface WeeklySheet {
  id: string;
  controller_id: string;
  user_id: string;
  start_date: Date;
  status: 'active' | 'closed';
  created_at: Date;
}

export interface DailyAllowance {
  id: string;
  sheet_id: string;
  weekday: number; // 1-7 (Monday-Sunday)
  date: Date;
  allowance_amount: number;
}

export interface DailyControl {
  id: string;
  sheet_id: string;
  weekday: number; // 1-7 (Monday-Sunday)
  date: Date;
  signoff?: string;
}

export interface Charge {
  id: string;
  user_id: string;
  sheet_id: string;
  timestamp: Date;
  date: Date;
  amount: number;
  charge_type_id: string;
  payment_type: 'cash' | 'card';
  comment?: string;
  receipt_id?: string;
  created_at: Date;
}

export interface ChargeLog {
  id: string;
  charge_id?: string;
  action: 'create' | 'update' | 'delete';
  old_values?: any;
  new_values: any;
  timestamp: Date;
  user_id: string;
}

// Extended types for UI
export interface UserWithController extends User {
  controller_name?: string;
  controller_signoff_code?: string;
}

export interface WeeklySheetSummary {
  id: string;
  start_date: Date;
  status: 'active' | 'closed';
  user_name: string;
  controller_name: string;
  total_allowance: number;
  total_charges: number;
  balance: number;
}

export interface DailyData {
  weekday: number;
  date: Date;
  allowance_amount: number;
  charges: Charge[];
  daily_total: number;
  daily_balance: number;
  is_signed_off: boolean;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
  role: 'admin' | 'therapist' | 'controller' | 'user';
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  surname: string;
  role: 'admin' | 'therapist' | 'controller' | 'user';
  controller_id?: string;
  signoff_code?: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  controller_id?: string;
  signoff_code?: string;
}