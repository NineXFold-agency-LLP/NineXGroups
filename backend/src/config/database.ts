import mongoose from "mongoose";
import dns from "node:dns";
import { requireEnv } from "./env.js";
import { env } from "./env.js";

export async function connectDatabase() {
  // Atlas mongodb+srv URLs need SRV DNS lookups. Some routers block these;
  // use configurable public resolvers instead of relying on the local router.
  if (requireEnv("mongoUri").startsWith("mongodb+srv://") && env.mongoDnsServers.length) {
    dns.setServers(env.mongoDnsServers);
  }
  await mongoose.connect(requireEnv("mongoUri"));
  console.log("MongoDB connected");
}
