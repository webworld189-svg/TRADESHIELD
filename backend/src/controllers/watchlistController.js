import { watchlistService } from '../services/watchlistService.js';
import { logger } from '../utils/logger.js';

export const addToWatchlist = async (req, res) => {
  try {
    const result = await watchlistService.addToWatchlist(req.userId, req.body);
    
    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.status(201).json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Add to watchlist error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const removeFromWatchlist = async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await watchlistService.removeFromWatchlist(req.userId, symbol);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, message: 'Removed from watchlist' });
  } catch (error) {
    logger.error('Remove from watchlist error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getWatchlist = async (req, res) => {
  try {
    const result = await watchlistService.getWatchlist(req.userId);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Get watchlist error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const updateNotes = async (req, res) => {
  try {
    const { symbol } = req.params;
    const { notes } = req.body;
    
    const result = await watchlistService.updateNotes(req.userId, symbol, notes);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Update notes error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export default { addToWatchlist, removeFromWatchlist, getWatchlist, updateNotes };
