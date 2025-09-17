import { executeQuery, executeTransaction } from '../config/database.backend';
import { 
  Admin, 
  Therapist, 
  User, 
  Controller, 
  ChargeType, 
  WeeklySheet, 
  DailyAllowance,
  DailyControl,
  Charge, 
  ChargeLog,
  WeeklySheetSummary,
  DailyData
} from '../types/database';

// Admin operations
export const adminService = {
  async findByEmail(email: string): Promise<Admin | null> {
    const result = await executeQuery(
      'SELECT * FROM admins WHERE email = ?', 
      [email]
    ) as Admin[];
    return result[0] || null;
  },

  async create(admin: Omit<Admin, 'id' | 'created_at'>): Promise<string> {
    const id = crypto.randomUUID();
    await executeQuery(
      'INSERT INTO admins (id, username, email, password_hash) VALUES (?, ?, ?, ?)',
      [id, admin.username, admin.email, admin.password_hash]
    );
    return id;
  }
};

// Therapist operations
export const therapistService = {
  async findByEmail(email: string): Promise<Therapist | null> {
    const result = await executeQuery(
      'SELECT * FROM therapists WHERE email = ?', 
      [email]
    ) as Therapist[];
    return result[0] || null;
  },

  async create(therapist: Omit<Therapist, 'id' | 'created_at'>): Promise<string> {
    const id = crypto.randomUUID();
    await executeQuery(
      'INSERT INTO therapists (id, name, surname, email, password_hash) VALUES (?, ?, ?, ?, ?)',
      [id, therapist.name, therapist.surname, therapist.email, therapist.password_hash]
    );
    return id;
  },

  async getAssignedUsers(therapistId: string): Promise<User[]> {
    const result = await executeQuery(`
      SELECT u.* FROM users u
      INNER JOIN therapist_users tu ON u.id = tu.user_id
      WHERE tu.therapist_id = ?
    `, [therapistId]) as User[];
    return result;
  }
};

// Controller operations
export const controllerService = {
  async findByEmail(email: string): Promise<Controller | null> {
    const result = await executeQuery(
      'SELECT * FROM controllers WHERE email = ?', 
      [email]
    ) as Controller[];
    return result[0] || null;
  },

  async create(controller: Omit<Controller, 'id' | 'created_at'>): Promise<string> {
    const id = crypto.randomUUID();
    await executeQuery(
      'INSERT INTO controllers (id, name, surname, mobile, email, password_hash, user_id, signoff_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, controller.name, controller.surname, controller.mobile, controller.email, controller.password_hash, controller.user_id, controller.signoff_code]
    );
    return id;
  },

  async validateSignoffCode(controllerId: string, code: string): Promise<boolean> {
    const result = await executeQuery(
      'SELECT COUNT(*) as count FROM controllers WHERE id = ? AND signoff_code = ?',
      [controllerId, code]
    ) as any[];
    return result[0].count > 0;
  }
};

// User operations
export const userService = {
  async findByEmail(email: string): Promise<User | null> {
    const result = await executeQuery(
      'SELECT * FROM users WHERE email = ?', 
      [email]
    ) as User[];
    return result[0] || null;
  },

  async create(user: Omit<User, 'id' | 'created_at'>): Promise<string> {
    const id = crypto.randomUUID();
    await executeQuery(
      'INSERT INTO users (id, name, surname, mobile, email, password_hash, controller_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, user.name, user.surname, user.mobile, user.email, user.password_hash, user.controller_id]
    );
    return id;
  }
};

// Charge Types operations
export const chargeTypeService = {
  async getAll(): Promise<ChargeType[]> {
    const result = await executeQuery('SELECT * FROM charge_types ORDER BY name') as ChargeType[];
    return result;
  },

  async create(name: string): Promise<string> {
    const id = crypto.randomUUID();
    await executeQuery(
      'INSERT INTO charge_types (id, name) VALUES (?, ?)',
      [id, name]
    );
    return id;
  }
};

// Weekly Sheet operations
export const weeklySheetService = {
  async createNewSheet(controllerId: string, userId: string, startDate: Date, defaultAllowance: number = 50.00): Promise<string> {
    const result = await executeQuery(
      'CALL CreateWeeklySheet(?, ?, ?, ?)',
      [controllerId, userId, startDate.toISOString().split('T')[0], defaultAllowance]
    ) as any[];
    return result[0][0].sheet_id;
  },

  async getActiveSheet(controllerId: string, userId: string): Promise<WeeklySheet | null> {
    const result = await executeQuery(`
      SELECT * FROM weekly_sheets 
      WHERE controller_id = ? AND user_id = ? AND status = 'active'
      ORDER BY start_date DESC
      LIMIT 1
    `, [controllerId, userId]) as WeeklySheet[];
    return result[0] || null;
  },

  async closeSheet(sheetId: string): Promise<boolean> {
    const result = await executeQuery(
      'UPDATE weekly_sheets SET status = "closed" WHERE id = ?',
      [sheetId]
    ) as any;
    return result.affectedRows > 0;
  },

  async getSheetSummaries(controllerId?: string): Promise<WeeklySheetSummary[]> {
    let sql = 'SELECT * FROM weekly_sheet_summary';
    const params = [];
    
    if (controllerId) {
      sql += ' WHERE controller_id = ?';
      params.push(controllerId);
    }
    
    sql += ' ORDER BY start_date DESC';
    
    const result = await executeQuery(sql, params) as WeeklySheetSummary[];
    return result;
  }
};

// Daily operations
export const dailyService = {
  async getDailyData(sheetId: string): Promise<DailyData[]> {
    // Get allowances
    const allowances = await executeQuery(`
      SELECT * FROM daily_allowances 
      WHERE sheet_id = ? 
      ORDER BY weekday
    `, [sheetId]) as DailyAllowance[];

    // Get charges grouped by date
    const charges = await executeQuery(`
      SELECT c.*, ct.name as charge_type_name
      FROM charges c
      INNER JOIN charge_types ct ON c.charge_type_id = ct.id
      WHERE c.sheet_id = ?
      ORDER BY c.date, c.timestamp
    `, [sheetId]) as (Charge & { charge_type_name: string })[];

    // Get signoffs
    const signoffs = await executeQuery(`
      SELECT * FROM daily_control 
      WHERE sheet_id = ?
    `, [sheetId]) as DailyControl[];

    // Combine data by day
    const dailyData: DailyData[] = allowances.map(allowance => {
      const dayCharges = charges.filter(charge => 
        charge.date.toDateString() === allowance.date.toDateString()
      );
      const dailyTotal = dayCharges.reduce((sum, charge) => sum + Number(charge.amount), 0);
      const signoff = signoffs.find(s => s.weekday === allowance.weekday);

      return {
        weekday: allowance.weekday,
        date: allowance.date,
        allowance_amount: Number(allowance.allowance_amount),
        charges: dayCharges,
        daily_total: dailyTotal,
        daily_balance: Number(allowance.allowance_amount) - dailyTotal,
        is_signed_off: !!signoff?.signoff
      };
    });

    return dailyData;
  },

  async updateAllowance(sheetId: string, weekday: number, amount: number): Promise<boolean> {
    const result = await executeQuery(
      'UPDATE daily_allowances SET allowance_amount = ? WHERE sheet_id = ? AND weekday = ?',
      [amount, sheetId, weekday]
    ) as any;
    return result.affectedRows > 0;
  },

  async signOffDay(sheetId: string, weekday: number, signoffCode: string): Promise<boolean> {
    const result = await executeQuery(
      'UPDATE daily_control SET signoff = ? WHERE sheet_id = ? AND weekday = ?',
      [signoffCode, sheetId, weekday]
    ) as any;
    return result.affectedRows > 0;
  }
};

// Charge operations
export const chargeService = {
  async create(charge: Omit<Charge, 'id' | 'timestamp' | 'created_at'>): Promise<string> {
    const id = crypto.randomUUID();
    
    const queries = [
      {
        sql: `INSERT INTO charges 
              (id, user_id, sheet_id, date, amount, charge_type_id, payment_type, comment, receipt_id) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [id, charge.user_id, charge.sheet_id, charge.date, charge.amount, charge.charge_type_id, charge.payment_type, charge.comment, charge.receipt_id]
      },
      {
        sql: `INSERT INTO charge_logs (charge_id, action, new_values, user_id) 
              VALUES (?, 'create', ?, ?)`,
        params: [id, JSON.stringify(charge), charge.user_id]
      }
    ];

    await executeTransaction(queries);
    return id;
  },

  async update(id: string, updates: Partial<Charge>, userId: string): Promise<boolean> {
    // Get old values first
    const oldCharge = await executeQuery(
      'SELECT * FROM charges WHERE id = ?',
      [id]
    ) as Charge[];

    if (oldCharge.length === 0) return false;

    // Build dynamic update query
    const updateFields = Object.keys(updates).filter(key => key !== 'id');
    const setClause = updateFields.map(field => `${field} = ?`).join(', ');
    const values = updateFields.map(field => (updates as any)[field]);

    const queries = [
      {
        sql: `UPDATE charges SET ${setClause} WHERE id = ?`,
        params: [...values, id]
      },
      {
        sql: `INSERT INTO charge_logs (charge_id, action, old_values, new_values, user_id) 
              VALUES (?, 'update', ?, ?, ?)`,
        params: [id, JSON.stringify(oldCharge[0]), JSON.stringify(updates), userId]
      }
    ];

    const results = await executeTransaction(queries);
    return (results[0] as any).affectedRows > 0;
  },

  async delete(id: string, userId: string): Promise<boolean> {
    // Get charge data for logging
    const charge = await executeQuery(
      'SELECT * FROM charges WHERE id = ?',
      [id]
    ) as Charge[];

    if (charge.length === 0) return false;

    const queries = [
      {
        sql: `INSERT INTO charge_logs (charge_id, action, old_values, user_id) 
              VALUES (?, 'delete', ?, ?)`,
        params: [id, JSON.stringify(charge[0]), userId]
      },
      {
        sql: 'DELETE FROM charges WHERE id = ?',
        params: [id]
      }
    ];

    const results = await executeTransaction(queries);
    return (results[1] as any).affectedRows > 0;
  }
};

// Utility functions
export const utilityService = {
  async getMondayOfWeek(date: Date): Promise<Date> {
    const result = await executeQuery(
      'SELECT GetMondayOfWeek(?) as monday_date',
      [date.toISOString().split('T')[0]]
    ) as any[];
    return new Date(result[0].monday_date);
  },

  async exportTableData(tableName: string): Promise<any[]> {
    const result = await executeQuery(`SELECT * FROM ${tableName}`);
    return result as any[];
  }
};