import 'dotenv/config';

const corsOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://localhost:8081')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

export const config = {
    port: parseInt(process.env.PORT || '4000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigins,
    jwtSecret: process.env.JWT_SECRET || 'please_change_me',
    smtp: {
        host: process.env.SMTP_HOST || '',
        port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 0,
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
        from: process.env.FROM_EMAIL || 'Stock Alerts <alerts@example.com>'
    }
};
