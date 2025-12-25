import { alertService } from '../services/alertService.js';
import { logger } from '../utils/logger.js';

export const createAlert = async (req, res) => {
  try {
    const result = await alertService.createAlert(req.userId, req.body);
    
    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.status(201).json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Create alert error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getAlerts = async (req, res) => {
  try {
    const { activeOnly } = req.query;
    const result = await alertService.getAlerts(req.userId, activeOnly !== 'false');

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Get alerts error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const { alertId } = req.params;
    const result = await alertService.deleteAlert(req.userId, alertId);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, message: 'Alert deleted' });
  } catch (error) {
    logger.error('Delete alert error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const toggleAlert = async (req, res) => {
  try {
    const { alertId } = req.params;
    const { isActive } = req.body;
    
    const result = await alertService.toggleAlert(req.userId, alertId, isActive);

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('Toggle alert error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getAlertTypes = async (req, res) => {
  res.json({
    success: true,
    data: {
      types: alertService.getAlertTypes(),
      conditions: alertService.getConditions(),
    },
  });
};

export default { createAlert, getAlerts, deleteAlert, toggleAlert, getAlertTypes };
