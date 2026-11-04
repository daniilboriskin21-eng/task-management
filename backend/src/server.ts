import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { checkDbConnection } from "./db/index.js";

const app = buildApp();

async function start() {
  try {
    const dbConnected = await checkDbConnection();
    if (!dbConnected) {
      console.error("Database connection failed. Server will not start.");
      process.exit(1);
    }
    console.log("Database connection successful. Starting server...");

    await app.listen({
      port: env.PORT,
      host: "0.0.0.0",
    });
    console.log(`Server listening on http://localhost:${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

// Graceful shutdown при остановке процесса
const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];
for (const signal of signals) {
  process.on(signal, async () => {
    console.log(`\nReceived ${signal}. Gracefully shutting down...`);
    try {
      await app.close();
      console.log("Server closed successfully.");
      process.exit(0);
    } catch (err) {
      console.error("Error during server shutdown:", err);
      process.exit(1);
    }
  });
}

start();
