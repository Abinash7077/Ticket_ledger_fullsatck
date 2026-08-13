const config = {
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017",
  mongodbDb: process.env.MONGODB_DB || "ticket_ledger",
  jwtSecret: process.env.JWT_SECRET || "dev-secret",
  jwtExpireMinutes: parseInt(process.env.JWT_EXPIRE_MINUTES || "1440", 10),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
};

export default config;
