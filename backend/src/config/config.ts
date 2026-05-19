import dotenv from "dotenv";

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  logLevel: string;
  logDir: string;
}

// Validate required environment variables
function validateEnv() {
  const requiredEnvVars = ["MONGO_URI", "JWT_SECRET"];
  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName],
  );

  if (missingVars.length > 0) {
    console.error("❌ Missing required environment variables:");
    missingVars.forEach((varName) => {
      console.error(`   - ${varName}`);
    });
    console.error(
      "\n💡 Please check your .env file and ensure all required variables are set.",
    );
    console.error("   See .env.example for reference.\n");
    process.exit(1);
  }

  // Warn about using default JWT secret in production
  if (
    process.env.NODE_ENV === "production" &&
    process.env.JWT_SECRET === "your-secret-key-change-in-production"
  ) {
    console.warn(
      "⚠️  WARNING: Using default JWT_SECRET in production is insecure!",
    );
    console.warn(
      "   Please set a strong, unique JWT_SECRET in your .env file.\n",
    );
  }
}

// Run validation
validateEnv();

const config: Config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI!,
  jwtSecret: process.env.JWT_SECRET!,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  logLevel:
    process.env.LOG_LEVEL ||
    (process.env.NODE_ENV === "production" ? "info" : "debug"),
  logDir: process.env.LOG_DIR || "logs",
};

export default config;
