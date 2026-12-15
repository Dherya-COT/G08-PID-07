import 'dotenv/config';

const isProd = process.env.NODE_ENV === 'production';

function need(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable ${name}`);
  return v;
}

export const config = {
  isProd,
  port: Number(process.env.PORT) || 4000,
  databaseUrl: need('DATABASE_URL'),
  jwtSecret: need('JWT_SECRET'),
  campusTz: process.env.CAMPUS_TZ || 'Asia/Kolkata',
  // In production Postgres providers usually require TLS
  dbSsl: process.env.DATABASE_SSL === 'true',
};

if (isProd && config.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}
