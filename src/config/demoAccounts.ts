/**
 * Demo account credentials for testing and demonstration purposes
 *
 * 🔗 KEEP IN SYNC WITH BACKEND: ttv-backend/prisma/seed.ts
 * These credentials are hardcoded in both repos and must be manually synchronized.
 * The backend seed script creates these accounts in the database.
 */

export const DEMO_ACCOUNTS = {
  customer: {
    email: "demo.customer@tabletopvault.com",
    password: "demo123",
    label: "Demo Customer Account",
  },
  admin: {
    email: "demo.admin@tabletopvault.com",
    password: "demo123",
    label: "Demo Admin Account",
  },
} as const;

export type DemoAccountType = keyof typeof DEMO_ACCOUNTS;
