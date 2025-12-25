import bcrypt from 'bcryptjs';
import { config } from '../config/index.js';
import { supabaseAdmin, isMockMode } from '../config/supabase.js';
import { generateToken } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

// In-memory user storage for mock mode
const mockUsers = new Map();
let mockUserId = 1;

export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and name are required',
      });
    }

    // Mock mode - store in memory
    if (isMockMode) {
      const existingUser = Array.from(mockUsers.values()).find(u => u.email === email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'User with this email already exists',
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const userId = `mock-${mockUserId++}`;
      const user = {
        id: userId,
        email,
        password: hashedPassword,
        name,
        virtual_balance: config.trading.paperTradingBalance,
        broker_connected: false,
        created_at: new Date().toISOString(),
      };
      mockUsers.set(userId, user);

      const token = generateToken(userId);
      logger.info(`[MOCK MODE] User registered: ${email}`);

      return res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            virtualBalance: user.virtual_balance,
            brokerConnected: user.broker_connected,
          },
          token,
        },
      });
    }

    // Supabase mode
    const { data: existingUser } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { data: user, error } = await supabaseAdmin
      .from('profiles')
      .insert({
        email,
        password: hashedPassword,
        name,
        virtual_balance: config.trading.paperTradingBalance,
        broker_connected: false,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      logger.error('Register error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to create user',
      });
    }

    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          virtualBalance: user.virtual_balance,
          brokerConnected: user.broker_connected,
        },
        token,
      },
    });
  } catch (error) {
    logger.error('Register error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    // Mock mode
    if (isMockMode) {
      const user = Array.from(mockUsers.values()).find(u => u.email === email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials',
        });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials',
        });
      }

      const token = generateToken(user.id);
      logger.info(`[MOCK MODE] User logged in: ${email}`);

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            virtualBalance: user.virtual_balance,
            brokerConnected: user.broker_connected,
          },
          token,
        },
      });
    }

    // Supabase mode
    const { data: user, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    const token = generateToken(user.id);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          virtualBalance: user.virtual_balance,
          brokerConnected: user.broker_connected,
        },
        token,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    // Mock mode
    if (isMockMode) {
      const user = mockUsers.get(req.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      return res.json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          virtualBalance: user.virtual_balance,
          brokerConnected: user.broker_connected,
          brokerConnectedAt: user.broker_connected_at,
          createdAt: user.created_at,
        },
      });
    }

    // Supabase mode
    const { data: user, error } = await supabaseAdmin
      .from('profiles')
      .select('id, email, name, virtual_balance, broker_connected, broker_connected_at, created_at')
      .eq('id', req.userId)
      .single();

    if (error || !user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        virtualBalance: user.virtual_balance,
        brokerConnected: user.broker_connected,
        brokerConnectedAt: user.broker_connected_at,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    // Mock mode
    if (isMockMode) {
      const user = mockUsers.get(req.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }
      user.name = name;
      mockUsers.set(req.userId, user);

      return res.json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      });
    }

    // Supabase mode
    const { data: user, error } = await supabaseAdmin
      .from('profiles')
      .update({ name })
      .eq('id', req.userId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Failed to update profile',
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};

export default { register, login, getProfile, updateProfile };
