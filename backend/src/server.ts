import { env } from './config/env.js';

console.log('✅ Configuration successfully loaded:');
console.log({
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  corsOrigin: env.CORS_ORIGIN,
  // Никогда не логируем секреты (JWT_SECRET, пароли БД)!
});