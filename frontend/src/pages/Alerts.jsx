import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Bell, Plus, Trash2, ToggleLeft, ToggleRight, X } from 'lucide-react';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [alertTypes, setAlertTypes] = useState({ types: [], conditions: [] });
  const [formData, setFormData] = useState({
    symbol: '',
    symbolToken: '',
    alertType: 'PRICE',
    condition: 'ABOVE',
    targetValue: '',
    message: '',
  });

  useEffect(() => {
    fetchAlerts();
    fetchAlertTypes();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/alerts?activeOnly=false');
      setAlerts(response.data.data);
    } catch (error) {
      console.error('Failed to fetch alerts');
    }
  };

  const fetchAlertTypes = async () => {
    try {
      const response = await api.get('/alerts/types');
      setAlertTypes(response.data.data);
    } catch (error) {
      console.error('Failed to fetch alert types');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/alerts', formData);
      toast.success('Alert created');
      setShowModal(false);
      setFormData({ symbol: '', symbolToken: '', alertType: 'PRICE', condition: 'ABOVE', targetValue: '', message: '' });
      fetchAlerts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create alert');
    }
  };

  const handleDelete = async (alertId) => {
    if (!confirm('Delete this alert?')) return;
    try {
      await api.delete(`/alerts/${alertId}`);
      toast.success('Alert deleted');
      fetchAlerts();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleToggle = async (alertId, currentState) => {
    try {
      await api.patch(`/alerts/${alertId}/toggle`, { isActive: !currentState });
      fetchAlerts();
    } catch (error) {
      toast.error('Failed to toggle');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="w-8 h-8 text-primary-500" />
          <div>
            <h1 className="text-2xl font-bold text-white">Price Alerts</h1>
            <p className="text-dark-400">Get notified when price targets are hit</p>
          </div>
        </div>

        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Create Alert
        </button>
      </div>

      {/* Alerts List */}
      <div className="card">
        {alerts.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400">No alerts created yet</p>
            <button onClick={() => setShowModal(true)} className="text-primary-400 hover:text-primary-300 text-sm mt-2">
              Create your first alert →
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  alert.triggered ? 'bg-success-500/10 border border-success-500/30' :
                  alert.is_active ? 'bg-dark-700' : 'bg-dark-800 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{alert.symbol}</span>
                    <span className={`badge ${alert.triggered ? 'badge-success' : alert.is_active ? 'badge-primary' : 'badge-warning'}`}>
                      {alert.triggered ? 'Triggered' : alert.is_active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-dark-400 text-sm mt-1">
                    {alert.alert_type} {alert.condition} {alert.target_value}
                  </p>
                  {alert.message && <p className="text-dark-500 text-xs mt-1">{alert.message}</p>}
                  {alert.triggered && (
                    <p className="text-success-400 text-xs mt-1">
                      Triggered at {alert.triggered_value} on {new Date(alert.triggered_at).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!alert.triggered && (
                    <button
                      onClick={() => handleToggle(alert.id, alert.is_active)}
                      className="p-2 hover:bg-dark-600 rounded-lg"
                    >
                      {alert.is_active ? (
                        <ToggleRight className="w-6 h-6 text-success-400" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-dark-500" />
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(alert.id)}
                    className="p-2 hover:bg-danger-500/20 rounded-lg text-danger-400"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-dark-800 rounded-xl border border-dark-700 w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b border-dark-700">
              <h3 className="text-lg font-semibold text-white">Create Alert</h3>
              <button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-4 space-y-4">
              <div>
                <label className="label">Symbol</label>
                <input
                  type="text"
                  value={formData.symbol}
                  onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                  className="input"
                  placeholder="e.g., NIFTY, RELIANCE"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Alert Type</label>
                  <select
                    value={formData.alertType}
                    onChange={(e) => setFormData({ ...formData, alertType: e.target.value })}
                    className="input"
                  >
                    {alertTypes.types.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Condition</label>
                  <select
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                    className="input"
                  >
                    {alertTypes.conditions.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Target Value</label>
                <input
                  type="number"
                  value={formData.targetValue}
                  onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                  className="input"
                  placeholder="Enter target price/value"
                  required
                />
              </div>

              <div>
                <label className="label">Message (Optional)</label>
                <input
                  type="text"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="input"
                  placeholder="Custom notification message"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Create Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
