import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  // Upstash requires TLS — ioredis auto-detects rediss:// scheme
  maxRetriesPerRequest: 3,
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
