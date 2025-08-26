import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// Verifica variável de ambiente em tempo de execução.
// Em produção lançamos um erro para evitar start silencioso sem Redis.
const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("REDIS_URL não está definida. Defina REDIS_URL em produção.");
  } else {
    // eslint-disable-next-line no-console
    console.warn("REDIS_URL não definida — usando fallback redis://127.0.0.1:6379 para desenvolvimento.");
  }
}

const redis = new Redis(redisUrl ?? "redis://127.0.0.1:6379");

export default redis;
