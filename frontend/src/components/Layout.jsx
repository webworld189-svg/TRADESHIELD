import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTradingStore } from '../store/tradingStore';
import FnoSearch from './FnoSearch';
import {
  LayoutDashboard,
  LineChart,
  Briefcase,
  Search,
  TestTube2,
  Settings,
  Calendar,
  Shield,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  Layers,
  BarChart3,
  Eye,
  Calculator,
  ShieldCheck,
  Crown,
  Zap,
  Home,
  TrendingUp,
  TrendingDown,
  Activity,
  Wallet,
} from 'lucide-react';

// Navigation items - will be filtered based on mode
const baseNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, showInLive: false },
  { name: 'Option Chain', href: '/option-chain/NIFTY', icon: LineChart, showInLive: true, liveHref: '/option-chain/NIFTY?mode=live' },
  { name: 'Strategy Builder', href: '/strategy-builder/NIFTY', icon: Layers, showInLive: true },
  { name: 'Risk Management', href: '/risk-management', icon: ShieldCheck, showInLive: true },
  { name: 'Positions', href: '/positions', icon: Briefcase, showInLive: true },
  { name: 'Scanner', href: '/scanner', icon: Search, showInLive: true },
  { name: 'Watchlist', href: '/watchlist', icon: Eye, showInLive: true },
  { name: 'Alerts', href: '/alerts', icon: Bell, showInLive: true },
  { name: 'Analytics', href: '/analytics', icon: BarChart3, showInLive: true },
  { name: 'Calculator', href: '/calculator', icon: Calculator, showInLive: true },
  { name: 'Paper Trading', href: '/paper-trading', icon: TestTube2, showInLive: false },
  { name: 'Journal', href: '/journal', icon: Calendar, showInLive: true },
  { name: 'Discipline', href: '/discipline', icon: Shield, showInLive: true },
  { name: 'Broker Settings', href: '/broker-settings', icon: Settings, showInLive: true },
];

const premiumNav = [
  { name: 'Live Trading', href: '/live-trading', icon: Zap, premium: true },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { positions, paperPositions, dailyStats, fetchPositions, fetchDailyStats } = useTradingStore();

  // Check if user is in Live Trading mode (persisted in sessionStorage)
  const [isLiveMode, setIsLiveMode] = useState(() => {
    return sessionStorage.getItem('tradingMode') === 'live';
  });

  // Update live mode when navigating to/from live trading
  useEffect(() => {
    if (location.pathname === '/live-trading') {
      sessionStorage.setItem('tradingMode', 'live');
      setIsLiveMode(true);
    } else if (location.pathname === '/paper-trading' || location.pathname === '/dashboard') {
      sessionStorage.setItem('tradingMode', 'paper');
      setIsLiveMode(false);
    } else if (location.search.includes('mode=live')) {
      sessionStorage.setItem('tradingMode', 'live');
      setIsLiveMode(true);
    }
  }, [location]);
  
  // Filter navigation based on mode
  const navigation = isLiveMode 
    ? baseNavigation.filter(item => item.showInLive).map(item => ({
        ...item,
        href: item.liveHref || item.href
      }))
    : baseNavigation;

  // Fetch positions and stats on mount
  useEffect(() => {
    fetchPositions(false);
    fetchPositions(true);
    fetchDailyStats();
    const interval = setInterval(() => {
      fetchDailyStats();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const totalPositions = positions.length + paperPositions.length;
  const totalPnL = dailyStats.totalPnL || 0;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-dark-800 border-r border-dark-700 transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-dark-700">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary-500" />
            <span className="text-xl font-bold gradient-text">TradeShield</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
              title="Back to Home"
            >
              <Home className="w-5 h-5" />
            </Link>
            <button
              className="lg:hidden text-dark-400 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)]">
          {/* Live Mode Indicator */}
          {isLiveMode && (
            <div className="mb-4 p-3 bg-gradient-to-r from-danger-500/20 to-danger-600/10 border border-danger-500/30 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-danger-500 rounded-full animate-pulse" />
                <span className="text-danger-400 text-sm font-bold">LIVE TRADING MODE</span>
              </div>
              <p className="text-danger-400/70 text-xs mt-1">Real money trades enabled</p>
            </div>
          )}

          {/* F&O Search */}
          <div className="mb-4">
            <div className="px-1 mb-2">
              <FnoSearch compact mode={isLiveMode ? 'live' : 'paper'} />
            </div>
          </div>

          {/* Premium Section */}
          <div className="mb-4">
            <div className="flex items-center gap-2 px-3 py-2 mb-2">
              <Crown className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Premium</span>
            </div>
            {premiumNav.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/10 text-amber-400 border-l-2 border-amber-500'
                      : 'text-amber-300/80 hover:bg-amber-500/10 hover:text-amber-300'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  <span className="ml-auto text-[10px] bg-amber-500 text-dark-900 px-1.5 py-0.5 rounded font-bold">PRO</span>
                </Link>
              );
            })}
          </div>

          <div className="border-t border-dark-700 pt-3 mb-2">
            <span className={`px-3 text-xs font-semibold uppercase tracking-wider ${isLiveMode ? 'text-danger-400' : 'text-dark-500'}`}>
              {isLiveMode ? 'Live Tools' : 'Tools'}
            </span>
          </div>

          {navigation.map((item) => {
            const isActive = location.pathname.startsWith(item.href.split('/')[1] ? `/${item.href.split('/')[1]}` : item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? 'bg-primary-600/20 text-primary-400 border-l-2 border-primary-500'
                    : 'text-dark-300 hover:bg-dark-700 hover:text-white'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-dark-700">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center">
              <span className="text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-dark-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-dark-800/80 backdrop-blur-xl border-b border-dark-700">
          {/* Global P&L Bar */}
          <div className="h-10 bg-gradient-to-r from-dark-800 via-dark-750 to-dark-800 border-b border-dark-700 flex items-center justify-center gap-6 px-4 overflow-x-auto">
            <Link 
              to="/positions" 
              className="flex items-center gap-2 text-sm hover:bg-dark-700 px-3 py-1 rounded-lg transition-colors"
            >
              <Activity className="w-4 h-4 text-primary-400" />
              <span className="text-dark-400">Positions:</span>
              <span className="text-white font-semibold">{totalPositions}</span>
            </Link>
            
            <div className="h-4 w-px bg-dark-600" />
            
            <Link 
              to="/positions" 
              className={`flex items-center gap-2 text-sm hover:bg-dark-700 px-3 py-1 rounded-lg transition-colors ${
                totalPnL >= 0 ? 'text-success-400' : 'text-danger-400'
              }`}
            >
              {totalPnL >= 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span className="text-dark-400">Today's P&L:</span>
              <span className="font-bold">
                {totalPnL >= 0 ? '+' : ''}{formatCurrency(totalPnL)}
              </span>
            </Link>

            <div className="h-4 w-px bg-dark-600" />

            <div className="flex items-center gap-2 text-sm">
              <span className="text-dark-400">Trades:</span>
              <span className="text-white font-semibold">{dailyStats.todayTrades || 0}</span>
            </div>

            <div className="h-4 w-px bg-dark-600 hidden md:block" />

            <div className="hidden md:flex items-center gap-2 text-sm">
              <span className="text-dark-400">Realized:</span>
              <span className={`font-semibold ${dailyStats.realizedPnL >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                {formatCurrency(dailyStats.realizedPnL || 0)}
              </span>
            </div>
          </div>

          {/* Main Header */}
          <div className="flex items-center justify-between h-14 px-4">
            <button
              className="lg:hidden text-dark-400 hover:text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 lg:flex-none" />

            <div className="flex items-center gap-4">
              <button className="relative p-2 text-dark-400 hover:text-white rounded-lg hover:bg-dark-700">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full" />
              </button>

              <div className="relative">
                <button
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-dark-700"
                  onClick={() => setProfileOpen(!profileOpen)}
                >
                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-dark-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-dark-800 border border-dark-700 rounded-lg shadow-xl">
                    <div className="p-2">
                      <button
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-dark-300 hover:bg-dark-700 rounded-lg"
                        onClick={handleLogout}
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
