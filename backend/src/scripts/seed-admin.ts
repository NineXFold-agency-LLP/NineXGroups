import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import { AdminUser } from "../models/AdminUser.js";

async function main() { if (!env.adminEmail || !env.adminPassword) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD first"); await connectDatabase(); const passwordHash = await bcrypt.hash(env.adminPassword, 12); await AdminUser.findOneAndUpdate({ email: env.adminEmail.toLowerCase() }, { email: env.adminEmail.toLowerCase(), passwordHash, name: "Admin" }, { upsert: true }); console.log("Admin user ready"); process.exit(0); }
main().catch((error) => { console.error(error); process.exit(1); });
