import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Shield,
  Link2,
  Unlink,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';

export default function BrokerSettings() {
  const [brokerStatus, setBrokerStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    clientId: '',
    password: '',
    totpSecret: '',
    apiKey: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showTotp, setShowTotp] = useState(false);

  useEffect(() => {
    fetchBrokerStatus();
  }, []);

  const fetchBrokerStatus = async () => {
    try {
      const response = await api.get('/broker/status');
      setBrokerStatus(response.data.data);
    } catch (error) {
      console.error('Failed to fetch broker status');
    }
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post('/broker/connect', formData);
      if (response.data.success) {
        toast.success('Broker connected successfully!');
        setShowModal(false);
        fetchBrokerStatus();
        setFormData({ clientId: '', password: '', totpSecret: '', apiKey: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Disconnect broker? You will need to reconnect to trade.')) return;

    try {
      await api.post('/broker/disconnect');
      toast.success('Broker disconnected');
      fetchBrokerStatus();
    } catch (error) {
      toast.error('Failed to disconnect');
    }
  };

  const handleRefreshSession = async () => {
    setIsLoading(true);
    try {
      await api.post('/broker/refresh');
      toast.success('Session refreshed');
      fetchBrokerStatus();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Refresh failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Broker Settings</h1>
        <p className="text-dark-400 mt-1">Connect your Angel One account for live trading</p>
      </div>

      {/* Connection Status Card */}
      <div className="card">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${
              brokerStatus?.connected ? 'bg-success-500/20' : 'bg-dark-700'
            }`}>
              <Shield className={`w-8 h-8 ${
                brokerStatus?.connected ? 'text-success-400' : 'text-dark-500'
              }`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Angel One</h3>
              <div className="flex items-center gap-2 mt-1">
                {brokerStatus?.connected ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-success-400" />
                    <span className="text-success-400">Connected</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-dark-500" />
                    <span className="text-dark-500">Not Connected</span>
                  </>
                )}
              </div>
              {brokerStatus?.connected && (
                <p className="text-dark-500 text-sm mt-1">
                  Client ID: {brokerStatus.clientId}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {brokerStatus?.connected ? (
              <>
                <button
                  onClick={handleRefreshSession}
                  disabled={isLoading}
                  className="btn btn-outline"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  onClick={handleDisconnect}
                  className="btn btn-danger"
                >
                  <Unlink className="w-4 h-4" />
                  Disconnect
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="btn btn-primary"
              >
                <Link2 className="w-4 h-4" />
                Connect Broker
              </button>
            )}
          </div>
        </div>

        {brokerStatus?.connected && (
          <div className="mt-6 pt-6 border-t border-dark-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-dark-500 text-sm">WebSocket</p>
                <p className={`font-medium ${
                  brokerStatus.websocketConnected ? 'text-success-400' : 'text-danger-400'
                }`}>
                  {brokerStatus.websocketConnected ? 'Connected' : 'Disconnected'}
                </p>
              </div>
              <div>
                <p className="text-dark-500 text-sm">Subscribed Tokens</p>
                <p className="text-white font-medium">{brokerStatus.subscribedTokens || 0}</p>
              </div>
              <div>
                <p className="text-dark-500 text-sm">Connected At</p>
                <p className="text-white font-medium">
                  {brokerStatus.connectedAt
                    ? new Date(brokerStatus.connectedAt).toLocaleString()
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-dark-500 text-sm">Session Status</p>
                <p className="text-success-400 font-medium">Active</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="card bg-primary-500/10 border-primary-500/30">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-primary-400 mt-0.5" />
          <div>
            <p className="text-primary-400 font-medium">Secure Connection</p>
            <p className="text-dark-300 text-sm mt-1">
              Your credentials are encrypted with AES-256 and stored securely. 
              We never store your password - only the session tokens needed for trading.
              TOTP secret is used to auto-generate OTP for seamless trading.
            </p>
          </div>
        </div>
      </div>

      {/* How to Connect Guide */}
      {!brokerStatus?.connected && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">How to Connect</h3>
          <ol className="space-y-3 text-dark-300">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-sm flex-shrink-0">1</span>
              <span>Login to your Angel One account and go to Smart API settings</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-sm flex-shrink-0">2</span>
              <span>Create a new API key if you don't have one</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-sm flex-shrink-0">3</span>
              <span>Enable TOTP in your Angel One app and copy the secret key</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-sm flex-shrink-0">4</span>
              <span>Enter your credentials in the connection form</span>
            </li>
          </ol>
        </div>
      )}

      {/* Connection Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-dark-800 rounded-xl border border-dark-700 w-full max-w-md">
            <div className="p-6 border-b border-dark-700">
              <h3 className="text-lg font-semibold text-white">Connect Angel One</h3>
              <p className="text-dark-400 text-sm mt-1">Enter your trading credentials</p>
            </div>

            <form onSubmit={handleConnect} className="p-6 space-y-4">
              <div>
                <label className="label">Client ID</label>
                <input
                  type="text"
                  value={formData.clientId}
                  onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                  className="input"
                  placeholder="Your Angel One Client ID"
                  required
                />
              </div>

              <div>
                <label className="label">Password / MPIN</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="input pr-10"
                    placeholder="Your trading password"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label">TOTP Secret</label>
                <div className="relative">
                  <input
                    type={showTotp ? 'text' : 'password'}
                    value={formData.totpSecret}
                    onChange={(e) => setFormData({ ...formData, totpSecret: e.target.value })}
                    className="input pr-10"
                    placeholder="TOTP secret from Angel One app"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400"
                    onClick={() => setShowTotp(!showTotp)}
                  >
                    {showTotp ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label">API Key (Optional)</label>
                <input
                  type="text"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="input"
                  placeholder="Leave blank to use default"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-outline flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary flex-1"
                >
                  {isLoading ? 'Connecting...' : 'Connect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
