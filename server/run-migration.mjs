// run-migration.mjs - Run from disaster_webapp root
// Usage: node server/run-migration.mjs
import { execFileSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATABASE_URL = "postgresql://disasteradmin:Disaster@Azure2026!@disaster-shared-db.postgres.database.azure.com:5432/disaster_webapp?schema=public&sslmode=require";
const env = { ...process.env, DATABASE_URL };
const prismaCmd = path.join(__dirname, 'node_modules', 'prisma', 'build', 'index.js');
const opts = { env, stdio: 'inherit', cwd: __dirname };

console.log("[1] Prisma generate...");
execFileSync(process.execPath, [prismaCmd, 'generate'], opts);

console.log("[2] Prisma db push...");
execFileSync(process.execPath, [prismaCmd, 'db', 'push', '--accept-data-loss'], opts);
console.log("Migrations complete!");

console.log("[3] Seeding database...");
execFileSync(process.execPath, ['prisma/seed.js'], opts);
console.log("Seeded! Admin: admin@aadhyapath.gov.in / adminpassword");
