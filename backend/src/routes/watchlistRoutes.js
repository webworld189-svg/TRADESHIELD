import express from 'express';
import { addToWatchlist, removeFromWatchlist, getWatchlist, updateNotes } from '../controllers/watchlistController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, addToWatchlist);
router.get('/', authenticateToken, getWatchlist);
router.delete('/:symbol', authenticateToken, removeFromWatchlist);
router.patch('/:symbol/notes', authenticateToken, updateNotes);

export default router;
