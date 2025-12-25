import express from 'express';
import { createAlert, getAlerts, deleteAlert, toggleAlert, getAlertTypes } from '../controllers/alertController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, createAlert);
router.get('/', authenticateToken, getAlerts);
router.delete('/:alertId', authenticateToken, deleteAlert);
router.patch('/:alertId/toggle', authenticateToken, toggleAlert);
router.get('/types', authenticateToken, getAlertTypes);

export default router;
