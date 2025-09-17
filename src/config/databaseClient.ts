// Client-side database mock for frontend development
// This simulates database connection without Node.js dependencies

export const testConnection = async (): Promise<boolean> => {
  // Simulate database connection check
  return new Promise((resolve) => {
    setTimeout(() => {
      // For development, always return true to simulate successful connection
      // In production, this would make an API call to check backend health
      console.log('✅ Mock database connection successful');
      resolve(true);
    }, 1000);
  });
};

export const executeQuery = async (sql: string, params: any[] = []): Promise<any[]> => {
  // Mock query execution for frontend development
  console.log('Mock query execution:', sql, params);
  return [];
};

export const executeTransaction = async (queries: Array<{ sql: string; params?: any[] }>): Promise<any[]> => {
  // Mock transaction execution for frontend development
  console.log('Mock transaction execution:', queries);
  return [];
};