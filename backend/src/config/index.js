import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceKey: process.env.SUPABASE_SERVICE_KEY,
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'mock-secret-key-for-development-only',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  angelOne: {
    apiKey: process.env.ANGEL_API_KEY,
    clientId: process.env.ANGEL_CLIENT_ID,
    redirectUri: process.env.ANGEL_REDIRECT_URI,
    baseUrl: 'https://apiconnect.angelone.in',
    wsUrl: 'wss://smartapisocket.angelone.in/smart-stream',
  },
  
  encryption: {
    key: process.env.ENCRYPTION_KEY,
    algorithm: 'aes-256-gcm',
  },
  
  vapid: {
    publicKey: process.env.VAPID_PUBLIC_KEY,
    privateKey: process.env.VAPID_PRIVATE_KEY,
    email: process.env.VAPID_EMAIL,
  },
  
  newsApi: {
    key: process.env.NEWS_API_KEY,
  },
  
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  trading: {
    defaultStopLoss: 0.01,
    defaultTarget: 0.03,
    trailingSteps: [
      { trigger: 0.01, moveSLTo: 0 },
      { trigger: 0.02, moveSLTo: 0.01 },
    ],
    maxDailyLosses: 4,
    warningAtLosses: 3,
    paperTradingBalance: 1000000,
    positionCheckInterval: 500,
    scannerInterval: 120000,
  },
};

export default config;
