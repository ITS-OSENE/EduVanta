import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { authSchema } from "./auth-schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://localhost:5432/eduvanta";

export const database = drizzle({
  client: neon(connectionString),
  schema: authSchema,
});
