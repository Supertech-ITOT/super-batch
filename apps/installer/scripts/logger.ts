export const log = {
  info: (message: string): void => console.log(`[INFO] ${message}`),
  build: (message: string): void => console.log(`\n[BUILD] ${message}`),
  success: (message: string): void => console.log(`[OK] ${message}`),
  error: (message: string): void => console.error(`[ERROR] ${message}`),
  done: (message: string): void => console.log(`\n[SUCCESS] ${message}`),
};
