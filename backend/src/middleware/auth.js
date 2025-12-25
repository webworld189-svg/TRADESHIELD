import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { supabaseAdmin, isMockMode } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

// Import mock users from authController (shared reference)
let mockUsersRef = null;
export const setMockUsersRef = (ref) => { mockUsersRef = ref; };

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, config.jwt.secret || 'mock-secret-key');
    
    // Mock mode - trust the token
    if (isMockMode) {
      req.userId = decoded.userId;
      req.user = { id: decoded.userId };
      return next();
    }

    const { data: user, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid token or user not found' 
      });
    }

    req.user = user;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    logger.error('Auth middleware error:', error);
    return res.status(403).json({ 
      success: false, 
      error: 'Invalid or expired token' 
    });
  }
};

export const checkDisciplineBlock = async (req, res, next) => {
  try {
    // Mock mode - skip discipline check
    if (isMockMode) {
      req.dailyStats = null;
      return next();
    }

    const today = new Date().toISOString().split('T')[0];
    
    const { data: dailyStats } = await supabaseAdmin
      .from('daily_stats')
      .select('*')
      .eq('user_id', req.userId)
      .eq('date', today)
      .single();

    if (dailyStats?.is_blocked) {
      return res.status(403).json({
        success: false,
        error: 'Trading locked for today due to discipline protection',
        blocked: true,
        message: 'You hit 4 stop losses today. Trading resumes tomorrow.',
      });
    }

    req.dailyStats = dailyStats;
    next();
  } catch (error) {
    next();
  }
};

export const generateToken = (userId) => {
  return jwt.sign({ userId }, config.jwt.secret, { 
    expiresIn: config.jwt.expiresIn 
  });
};

export default { authenticateToken, checkDisciplineBlock, generateToken };
