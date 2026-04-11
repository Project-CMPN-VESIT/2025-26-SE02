import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  // Upstash requires TLS — ioredis auto-detects rediss:// scheme
  // Better for persistent servers to keep trying
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: false,
});

redis.on('error', (err) => {
  console.error('[Redis] connection error:', err.message);
});

redis.on('connect', () => {
  console.log('[Redis] connected');
});

export default redis;
