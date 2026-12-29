// Applies db/*.sql in order. Each file holds one statement that is safe to run twice.
// Usage: pnpm db:migrate (takes DATABASE_URL from the linked Vercel project)
import { readdir, readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
const sql = neon(process.env.DATABASE_URL);
const folder = new URL("../db/", import.meta.url);

for (const file of (await readdir(folder)).filter((name) => name.endsWith(".sql")).sort()) {
  await sql.query(await readFile(new URL(file, folder), "utf8"));
  console.log("applied", file);
}
