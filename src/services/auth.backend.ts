import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { adminService, therapistService, controllerService, userService } from './database.backend';
import { AuthUser, JwtPayload } from '../types/database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const SALT_ROUNDS = 12;

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateToken(payload: JwtPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
  }

  static verifyToken(token: string): JwtPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as JwtPayload;
    } catch (error) {
      return null;
    }
  }

  static async login(email: string, password: string, role: string): Promise<{ user: AuthUser; token: string } | null> {
    let user: any = null;
    let userData: AuthUser | null = null;

    // Check user in appropriate table based on role
    switch (role) {
      case 'admin':
        user = await adminService.findByEmail(email);
        if (user && await this.comparePassword(password, user.password_hash)) {
          userData = {
            id: user.id,
            email: user.email,
            name: user.username,
            surname: '',
            role: 'admin'
          };
        }
        break;

      case 'therapist':
        user = await therapistService.findByEmail(email);
        if (user && await this.comparePassword(password, user.password_hash)) {
          userData = {
            id: user.id,
            email: user.email,
            name: user.name,
            surname: user.surname,
            role: 'therapist'
          };
        }
        break;

      case 'controller':
        user = await controllerService.findByEmail(email);
        if (user && await this.comparePassword(password, user.password_hash)) {
          userData = {
            id: user.id,
            email: user.email,
            name: user.name,
            surname: user.surname,
            role: 'controller',
            signoff_code: user.signoff_code
          };
        }
        break;

      case 'user':
        user = await userService.findByEmail(email);
        if (user && await this.comparePassword(password, user.password_hash)) {
          userData = {
            id: user.id,
            email: user.email,
            name: user.name,
            surname: user.surname,
            role: 'user',
            controller_id: user.controller_id
          };
        }
        break;
    }

    if (!userData) {
      return null;
    }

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
    const hashedPassword = await this.hashPassword(userData.password);
    
    try {
      switch (role) {
        case 'admin':
          return await adminService.create({
            username: userData.username,
            email: userData.email,
            password_hash: hashedPassword
          });

        case 'therapist':
          return await therapistService.create({
            name: userData.name,
            surname: userData.surname,
            email: userData.email,
            password_hash: hashedPassword
          });

        case 'controller':
          return await controllerService.create({
            name: userData.name,
            surname: userData.surname,
            mobile: userData.mobile,
            email: userData.email,
            password_hash: hashedPassword,
            user_id: userData.user_id,
            signoff_code: userData.signoff_code
          });

        case 'user':
          return await userService.create({
            name: userData.name,
            surname: userData.surname,
            mobile: userData.mobile,
            email: userData.email,
            password_hash: hashedPassword,
            controller_id: userData.controller_id
          });

        default:
          return null;
      }
    } catch (error) {
      console.error('Registration error:', error);
      return null;
    }
  }
}