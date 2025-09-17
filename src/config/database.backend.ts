import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

interface DatabaseConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port: number;
  charset: string;
  timezone: string;
}

interface Config {
  development: DatabaseConfig;
  production: DatabaseConfig;
}

// Load configuration from JSON file
const configPath = path.join(process.cwd(), 'config', 'database.json');
let config: Config;

try {
  const configFile = fs.readFileSync(configPath, 'utf8');
  config = JSON.parse(configFile);
} catch (error) {
  console.error('Error loading database configuration:', error);
  throw new Error('Database configuration file not found or invalid');
}

// Determine environment
const environment = process.env.NODE_ENV || 'development';
const dbConfig = config[environment as keyof Config];

if (!dbConfig) {
  throw new Error(`Database configuration for environment '${environment}' not found`);
}

console.log(`Connecting to MySQL database: ${dbConfig.database} at ${dbConfig.host}:${dbConfig.port}`);

// Create connection pool
export const pool = mysql.createPool({
  host: dbConfig.host,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  port: dbConfig.port,
  charset: dbConfig.charset,
  timezone: dbConfig.timezone,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  ssl: false
});

// Test connection
export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`✅ Database connected successfully to ${dbConfig.database}`);
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Execute query helper
export const executeQuery = async (sql: string, params: any[] = []) => {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('Query execution error:', error);
    throw error;
  }
};

// Transaction helper
export const executeTransaction = async (queries: Array<{ sql: string; params?: any[] }>) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const results = [];
    for (const query of queries) {
      const [result] = await connection.execute(query.sql, query.params || []);
      results.push(result);
    }
    
    await connection.commit();
    return results;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export default pool;