// Client-side authentication service for frontend development
// This provides mock authentication without Node.js dependencies

import { AuthUser, JwtPayload } from '../types/database';

// Mock user database for development
const mockUsers = {
  'admin@bellvitge.com': {
    id: '1',
    email: 'admin@bellvitge.com',
    name: 'Admin',
    surname: 'User',
    role: 'admin' as const,
    password: 'admin123'
  },
  'maria.rodriguez@bellvitge.com': {
    id: '2',
    email: 'maria.rodriguez@bellvitge.com',
    name: 'Dr. Maria',
    surname: 'Rodriguez',
    role: 'therapist' as const,
    password: 'therapist123'
  },
  'ana.garcia@bellvitge.com': {
    id: '3',
    email: 'ana.garcia@bellvitge.com',
    name: 'Ana',
    surname: 'Garcia',
    role: 'controller' as const,
    password: 'controller123',
    signoff_code: 'ANA2025'
  },
  'juan.perez@bellvitge.com': {
    id: '4',
    email: 'juan.perez@bellvitge.com',
    name: 'Juan',
    surname: 'Perez',
    role: 'user' as const,
    password: 'user123',
    controller_id: '3'
  }
};

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    // Mock password hashing for frontend
    return `hashed_${password}`;
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    // Mock password comparison for frontend
    return hash === `hashed_${password}`;
  }

  static generateToken(payload: JwtPayload): string {
    // Mock JWT token generation for frontend
    return btoa(JSON.stringify(payload));
  }

  static verifyToken(token: string): JwtPayload | null {
    try {
      return JSON.parse(atob(token)) as JwtPayload;
    } catch (error) {
      return null;
    }
  }

  static async login(email: string, password: string, role: string): Promise<{ user: AuthUser; token: string } | null> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const mockUser = mockUsers[email as keyof typeof mockUsers];
    
    if (!mockUser || mockUser.password !== password || mockUser.role !== role) {
      return null;
    }

    const userData: AuthUser = {
      id: mockUser.id,
      email: mockUser.email,
      name: mockUser.name,
      surname: mockUser.surname,
      role: mockUser.role,
      controller_id: 'controller_id' in mockUser ? mockUser.controller_id : undefined,
      signoff_code: 'signoff_code' in mockUser ? mockUser.signoff_code : undefined
    };

    const token = this.generateToken({
      userId: userData.id,
      email: userData.email,
      role: userData.role,
      controller_id: userData.controller_id,
      signoff_code: userData.signoff_code
    });

    return { user: userData, token };
  }

  static async register(userData: any, role: string): Promise<string | null> {
    // Mock registration for frontend development
    console.log('Mock registration:', userData, role);
    return crypto.randomUUID();
  }
}