import { Link } from 'react-router-dom';
import { Shield, TrendingUp, Target, Brain, Zap, Lock, Crown, ArrowRight, Check, Menu, X, BarChart3, Clock, Settings, Users, Award, Star, ChevronDown, Play, Globe, MessageCircle, LineChart, Activity, TrendingDown, Sun, Moon, Languages, Mail, FileText, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useThemeStore } from '../store/themeStore';
import { useLanguageStore, translations } from '../store/languageStore';

const features = [
  {
    icon: Crown,
    title: 'Live Trading',
    description: 'Professional execution with Angel One. Auto SL/Target & Trailing system.',
    link: '/live-trading',
    isPro: true,
  },
  {
    icon: TrendingUp,
    title: 'Live Option Chain',
    description: 'Real-time Greeks, IV, and price updates with professional-grade analytics.',
    link: '/option-chain',
  },
  {
    icon: Target,
    title: 'Auto Risk Management',
    description: '1% Stop Loss, 3% Target with intelligent trailing SL system.',
    link: '/risk-management',
  },
  {
    icon: Lock,
    title: 'Discipline Protection',
    description: 'Anti-overtrading system locks trading after 4 consecutive losses.',
    link: '/discipline',
  },
  {
    icon: Crown,
    title: 'Premium Scanner',
    description: 'Top 5 Gainers & Top 5 Losers • 70% Probability • 13-Point Strategy Filter',
    link: '/scanner',
    isPro: true,
  },
  {
    icon: Brain,
    title: 'AI-Powered Scanners',
    description: 'Volume Shockers, VWAP Cross, ORB Breakout & Mean Reversion signals.',
    link: '/scanner',
  },
  {
    icon: Zap,
    title: 'Paper Trading',
    description: 'Practice with ₹10 Lakh virtual cash using live market data.',
    link: '/paper-trading',
  },
  {
    icon: Shield,
    title: 'Secure & Fast',
    description: 'Bank-grade encryption with sub-second order execution.',
    link: '/dashboard',
  },
];

const marketIndices = [
  { symbol: 'NIFTY 50', value: '26,142.10', change: -30.00, changePercent: -0.53 },
  { symbol: 'BANK NIFTY', value: '59,183.60', change: -1.90, changePercent: -0.20 },
  { symbol: 'FIN NIFTY', value: '27,565.50', change: -19.05, changePercent: -0.07 },
  { symbol: 'SENSEX', value: '85,408.70', change: -16.14, changePercent: -0.4 },
  { symbol: 'MIDCPNIFTY', value: '13,813.30', change: -15.25, changePercent: -0.96 },
];

// Indian stocks for market trend table (similar to crypto table in screenshot)
const indianStocks = [
  { name: 'Reliance Industries', symbol: 'RELIANCE', price: '2,856.50', change: 45.20, changePercent: 1.61 },
  { name: 'TCS', symbol: 'TCS', price: '4,245.80', change: -89.30, changePercent: -2.06 },
  { name: 'HDFC Bank', symbol: 'HDFCBANK', price: '1,752.40', change: 12.50, changePercent: 0.72 },
  { name: 'ICICI Bank', symbol: 'ICICIBANK', price: '1,245.60', change: -15.80, changePercent: -1.25 },
  { name: 'Infosys', symbol: 'INFY', price: '1,856.20', change: 28.90, changePercent: 1.58 },
  { name: 'HDFC', symbol: 'HDFC', price: '2,745.30', change: -42.10, changePercent: -1.51 },
  { name: 'Bharti Airtel', symbol: 'BHARTIARTL', price: '1,342.80', change: 18.40, changePercent: 1.39 },
  { name: 'ITC', symbol: 'ITC', price: '485.60', change: 4.20, changePercent: 0.87 },
];

const benefits = [
  {
    icon: Shield,
    title: 'Automated Protection',
    description: 'Built-in discipline engine prevents emotional trading decisions',
  },
  {
    icon: TrendingUp,
    title: 'Real-Time Analytics',
    description: 'Live option chain with Greeks, IV, and professional-grade insights',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Sub-second order execution with WebSocket real-time updates',
  },
  {
    icon: Brain,
    title: 'AI-Powered Insights',
    description: 'Advanced scanners with 70-95% confidence scores',
  },
  {
    icon: Target,
    title: 'Risk Management',
    description: 'Automatic stop-loss, targets, and trailing stop system',
  },
  {
    icon: BarChart3,
    title: 'Comprehensive Analytics',
    description: 'Trading journal, P&L heatmap, and performance tracking',
  },
];

const testimonials = [
  {
    name: 'Rajesh K.',
    role: 'Professional Trader',
    text: 'TradeShield has transformed my trading discipline. The automated risk management keeps me protected from emotional decisions.',
    rating: 5,
  },
  {
    name: 'Priya S.',
    role: 'Options Trader',
    text: 'The real-time option chain with Greeks is exceptional. It helps me make informed decisions quickly.',
    rating: 5,
  },
  {
    name: 'Amit M.',
    role: 'Day Trader',
    text: 'The AI-powered scanners have improved my win rate significantly. Highly recommended for serious traders.',
    rating: 5,
  },
];

const reviews = [
  { feature: 'Risk Management', rating: 5, count: 1240 },
  { feature: 'Option Chain', rating: 5, count: 980 },
  { feature: 'Scanner Accuracy', rating: 4.8, count: 850 },
  { feature: 'Ease of Use', rating: 4.9, count: 1120 },
];

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const { theme, toggleTheme } = useThemeStore();
  const { language, toggleLanguage } = useLanguageStore();

  const t = translations[language] || translations.en;

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    // UI only - no backend call
    setNewsletterSubmitted(true);
    setTimeout(() => setNewsletterSubmitted(false), 3000);
  };

  // Theme-aware classes - Dark Finance-Grade Theme (Behance-inspired)
  const bgPrimary = theme === 'dark' ? 'bg-[#0a0e1a]' : 'bg-white';
  const bgSecondary = theme === 'dark' ? 'bg-[#0f1419]' : 'bg-gray-50';
  const textPrimary = theme === 'dark' ? 'text-slate-50' : 'text-gray-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-gray-600';
  const borderColor = theme === 'dark' ? 'border-slate-800/50' : 'border-gray-200';
  const cardBg = theme === 'dark' ? 'bg-[#131720]' : 'bg-white';
  const hoverBg = theme === 'dark' ? 'hover:bg-[#1a1f2e]' : 'hover:bg-gray-50';
  const accentBg = theme === 'dark' ? 'bg-[#1e2329]' : 'bg-blue-600';
  const accentHoverBg = theme === 'dark' ? 'hover:bg-[#252a33]' : 'hover:bg-blue-700';
  const accentBorder = theme === 'dark' ? 'border-slate-700/30' : 'border-blue-600';
  const accentText = theme === 'dark' ? 'text-slate-50' : 'text-white';
  const accentIcon = theme === 'dark' ? 'text-slate-300' : 'text-white';
  const greenText = 'text-[#26a69a]'; // Finance green (softer)
  const redText = 'text-[#ef5350]'; // Finance red

  return (
    <div className={`min-h-screen ${bgPrimary} ${textPrimary} transition-colors duration-300`}>
      {/* Header - Lean, Minimalist Design */}
      <header className={`fixed top-0 left-0 right-0 z-50 ${bgSecondary} border-b ${borderColor} backdrop-blur-xl bg-opacity-98 transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className={`w-9 h-9 ${cardBg} rounded-lg flex items-center justify-center border ${borderColor} transition-all duration-200`}>
                <Shield className={`w-5 h-5 ${textPrimary}`} />
              </div>
              <span className="text-lg font-semibold ${textPrimary}">TradeShield</span>
            </Link>
            
            {/* Desktop Navigation - Lean */}
            <nav className="hidden md:flex items-center gap-1">
              <Link to="/scanner" className={`px-4 py-2 ${textSecondary} ${theme === 'dark' ? 'hover:text-slate-50' : 'hover:text-gray-900'} text-sm font-medium transition-colors duration-200`}>Scanner</Link>
              <Link to="/option-chain" className={`px-4 py-2 ${textSecondary} ${theme === 'dark' ? 'hover:text-slate-50' : 'hover:text-gray-900'} text-sm font-medium transition-colors duration-200`}>Option Chain</Link>
              <Link to="/analytics" className={`px-4 py-2 ${textSecondary} ${theme === 'dark' ? 'hover:text-slate-50' : 'hover:text-gray-900'} text-sm font-medium transition-colors duration-200`}>Analytics</Link>
              
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 ${borderColor} border rounded-lg ${hoverBg} transition-colors duration-200 ml-2`}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              
              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className={`p-2 ${borderColor} border rounded-lg ${hoverBg} transition-colors duration-200 flex items-center gap-1`}
                aria-label="Toggle language"
              >
                <Languages className="w-4 h-4" />
                <span className="text-xs font-medium">{language === 'en' ? 'EN' : 'HI'}</span>
              </button>
              
              <Link to="/login" className={`px-4 py-2 ${textSecondary} ${theme === 'dark' ? 'hover:text-slate-50' : 'hover:text-gray-900'} text-sm font-medium transition-colors duration-200 ml-2`}>Sign In</Link>
              <Link
                to="/register"
                className={`${accentBg} ${accentHoverBg} ${accentText} px-5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 border ${accentBorder} ml-2`}
              >
                Start Trading
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2.5 rounded-lg ${textSecondary} ${theme === 'dark' ? 'hover:text-white hover:bg-white/10' : 'hover:text-gray-900 hover:bg-gray-100'} transition-all duration-200`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className={`md:hidden border-t ${borderColor} ${bgSecondary} animate-in slide-in-from-top duration-300`}>
            <nav className="px-4 py-6 space-y-2">
              <Link to="/scanner" className={`block px-4 py-3 ${textSecondary} font-medium ${theme === 'dark' ? 'hover:text-white hover:bg-white/10' : 'hover:text-gray-900 hover:bg-gray-100'} rounded-lg transition-all duration-200`}>Scanner</Link>
              <Link to="/option-chain" className={`block px-4 py-3 ${textSecondary} font-medium ${theme === 'dark' ? 'hover:text-white hover:bg-white/10' : 'hover:text-gray-900 hover:bg-gray-100'} rounded-lg transition-all duration-200`}>Option Chain</Link>
              <Link to="/analytics" className={`block px-4 py-3 ${textSecondary} font-medium ${theme === 'dark' ? 'hover:text-white hover:bg-white/10' : 'hover:text-gray-900 hover:bg-gray-100'} rounded-lg transition-all duration-200`}>Analytics</Link>
              <div className="flex items-center gap-2 pt-2 pb-2">
                <button onClick={toggleTheme} className={`p-2.5 rounded-lg ${borderColor} border ${hoverBg} transition-all duration-200 flex-1`}>
                  {theme === 'dark' ? <Sun className="w-5 h-5 mx-auto" /> : <Moon className="w-5 h-5 mx-auto" />}
                </button>
                <button onClick={toggleLanguage} className={`p-2.5 rounded-lg ${borderColor} border ${hoverBg} flex items-center gap-1.5 justify-center flex-1 transition-all duration-200`}>
                  <Languages className="w-5 h-5" />
                  <span className="text-sm font-semibold">{language === 'en' ? 'EN' : 'HI'}</span>
                </button>
              </div>
              <Link to="/login" className={`block px-4 py-3 ${textSecondary} font-medium ${theme === 'dark' ? 'hover:text-white hover:bg-white/10' : 'hover:text-gray-900 hover:bg-gray-100'} rounded-lg transition-all duration-200 text-center`}>Sign In</Link>
              <Link
                to="/register"
                className={`block ${accentBg} ${accentHoverBg} ${accentText} px-6 py-3.5 rounded-xl font-semibold text-center border ${accentBorder} shadow-lg transition-all duration-200 active:scale-95`}
              >
                Start Trading
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Market Indices Bar - Clean, Minimalist */}
      <section className={`pt-16 ${bgSecondary} border-b ${borderColor} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center gap-6 overflow-x-auto no-scrollbar">
            {marketIndices.map((index) => (
              <div key={index.symbol} className="flex items-center gap-3 min-w-fit">
                <div>
                  <p className={`text-xs ${textSecondary} font-medium uppercase tracking-wide`}>{index.symbol}</p>
                  <p className={`text-base font-semibold ${textPrimary}`}>{index.value}</p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${
                  index.change >= 0 
                    ? greenText
                    : redText
                }`}>
                  {index.change >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>
                    {index.change >= 0 ? '+' : ''}{index.change} ({index.changePercent}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hero Section - Screenshot-inspired */}
      <section className={`pt-32 pb-20 px-4 ${theme === 'dark' ? 'bg-gradient-to-b from-[#0a0e1a] to-[#0f1419]' : 'bg-gradient-to-b from-white to-gray-50'} relative overflow-hidden`}>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
            {/* Left Column - Text Content */}
            <div className="text-center lg:text-left">
              {/* Badge */}
              <div className={`inline-flex items-center gap-2 px-4 py-2 ${cardBg} border ${borderColor} rounded-full mb-6`}>
                <span className={`text-sm font-medium ${textSecondary}`}>0% trading commission</span>
              </div>
              
              {/* Main Headline */}
              <h1 className={`text-5xl md:text-6xl lg:text-7xl font-bold ${textPrimary} mb-6 leading-tight`}>
                Join the best Indian stock trading platform
              </h1>
              
              <p className={`text-xl ${textSecondary} mb-8 max-w-2xl ${theme === 'dark' ? 'lg:mx-0' : 'lg:mx-0'} mx-auto`}>
                Trade with over 5000+ stocks and derivatives, including NIFTY, BANK NIFTY, and real-time option chain analytics with automated risk management.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center lg:items-start gap-4 justify-center lg:justify-start">
                <Link
                  to="/register"
                  className={`inline-flex items-center gap-2 ${accentBg} ${accentHoverBg} ${accentText} px-8 py-4 rounded-lg text-lg font-semibold transition-colors duration-200 border ${accentBorder}`}
                >
                  START TRADING
                </Link>
              </div>
            </div>

            {/* Right Column - Hero Image */}
            <div className="relative">
              <div className="relative rounded-lg overflow-hidden shadow-2xl">
                <img 
                  src="/hero-bulls-image.png" 
                  alt="Indian Stock Market Trading - Bull Market Visualization"
                  className="w-full h-auto object-contain rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Stock Price Cards (similar to BTC/USDT cards in screenshot) */}
          <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto mt-12">
            <div className={`${cardBg} rounded-lg p-4 border ${borderColor}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm ${textSecondary}`}>NIFTY 50/USD</span>
                <span className={`text-xs font-medium ${greenText}`}>+0.79%</span>
              </div>
              <div className={`text-2xl font-bold ${textPrimary}`}>26,142.25</div>
              <div className={`text-sm ${textSecondary} mt-1`}>₹26,112.00</div>
            </div>
            <div className={`${cardBg} rounded-lg p-4 border ${borderColor}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm ${textSecondary}`}>BANK NIFTY/USD</span>
                <span className={`text-xs font-medium ${greenText}`}>+2.96%</span>
              </div>
              <div className={`text-2xl font-bold ${textPrimary}`}>59,183.60</div>
              <div className={`text-sm ${textSecondary} mt-1`}>₹59,005.70</div>
            </div>
            <div className={`${cardBg} rounded-lg p-4 border ${borderColor}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm ${textSecondary}`}>RELIANCE/USD</span>
                <span className={`text-xs font-medium ${redText}`}>-1.96%</span>
              </div>
              <div className={`text-2xl font-bold ${textPrimary}`}>2,856.50</div>
              <div className={`text-sm ${textSecondary} mt-1`}>₹2,913.20</div>
            </div>
          </div>
        </div>
      </section>

      {/* Market Trend Section - Similar to screenshot crypto table */}
      <section className={`py-16 px-4 ${bgPrimary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <h2 className={`text-3xl md:text-4xl font-bold ${textPrimary} mb-8 text-center`}>
            Market trend
          </h2>
          <p className={`text-lg ${textSecondary} mb-8 text-center max-w-2xl mx-auto`}>
            Discover Indian stocks that we currently support, as well as real-time market updates
          </p>

          {/* Market Table */}
          <div className={`${cardBg} rounded-lg border ${borderColor} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`${bgSecondary} border-b ${borderColor}`}>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${textSecondary} uppercase tracking-wider`}>Name</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${textSecondary} uppercase tracking-wider`}>Last price</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${textSecondary} uppercase tracking-wider`}>24h Change</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${textSecondary} uppercase tracking-wider`}>Chart</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${textSecondary} uppercase tracking-wider`}>Trade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {indianStocks.map((stock, idx) => (
                    <tr key={idx} className={hoverBg}>
                      <td className={`px-6 py-4 whitespace-nowrap`}>
                        <div className="flex items-center">
                          <div className={`w-8 h-8 ${accentBg} rounded-full flex items-center justify-center mr-3`}>
                            <span className={`text-xs font-bold ${accentText}`}>{stock.symbol[0]}</span>
                          </div>
                          <div>
                            <div className={`text-sm font-semibold ${textPrimary}`}>{stock.name}</div>
                            <div className={`text-xs ${textSecondary}`}>{stock.symbol}</div>
                          </div>
                        </div>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap`}>
                        <div className={`text-sm font-semibold ${textPrimary}`}>₹{stock.price}</div>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap`}>
                        <div className={`text-sm font-semibold ${stock.change >= 0 ? greenText : redText}`}>
                          {stock.change >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                        </div>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap`}>
                        <div className="w-16 h-8 flex items-center justify-center">
                          <LineChart className={`w-4 h-4 ${textSecondary} opacity-50`} />
                        </div>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap`}>
                        <Link
                          to="/scanner"
                          className={`text-sm font-medium ${greenText} hover:underline`}
                        >
                          Trade
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={`${bgSecondary} px-6 py-4 border-t ${borderColor} text-center`}>
              <Link
                to="/scanner"
                className={`text-sm font-medium ${greenText} hover:underline`}
              >
                View more markets →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Let's see how it works - Step by step (Screenshot-inspired) */}
      <section className={`py-24 px-4 ${bgSecondary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              Let's see how it works
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Things that make it the best place to start trading
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className={`${cardBg} rounded-lg p-8 border ${borderColor} text-center`}>
              <div className={`w-16 h-16 ${accentBg} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <Users className={`w-8 h-8 ${accentIcon}`} />
              </div>
              <h3 className={`text-xl font-semibold ${textPrimary} mb-3`}>Create an account</h3>
              <p className={`${textSecondary} text-sm leading-relaxed`}>
                Enter your information and ensure your details are safe and secure
              </p>
            </div>

            {/* Step 2 */}
            <div className={`${cardBg} rounded-lg p-8 border ${borderColor} text-center`}>
              <div className={`w-16 h-16 ${accentBg} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <Settings className={`w-8 h-8 ${accentIcon}`} />
              </div>
              <h3 className={`text-xl font-semibold ${textPrimary} mb-3`}>Connect broker account</h3>
              <p className={`${textSecondary} text-sm leading-relaxed`}>
                We store the vast majority of your trading data in secure encrypted storage
              </p>
            </div>

            {/* Step 3 */}
            <div className={`${cardBg} rounded-lg p-8 border ${borderColor} text-center`}>
              <div className={`w-16 h-16 ${accentBg} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <TrendingUp className={`w-8 h-8 ${accentIcon}`} />
              </div>
              <h3 className={`text-xl font-semibold ${textPrimary} mb-3`}>Start your trading</h3>
              <p className={`${textSecondary} text-sm leading-relaxed`}>
                Trading data stored on our servers is covered by our insurance and security measures
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid - Finance-Grade, Minimalist */}
      <section className={`py-24 px-4 ${bgPrimary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              Professional Trading Tools
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Everything you need to trade like a professional
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, idx) => (
              <Link
                to={feature.link}
                key={idx}
                className={`group relative ${cardBg} rounded-lg p-6 border ${borderColor} ${theme === 'dark' ? 'hover:border-slate-700/50' : 'hover:border-gray-300'} transition-all duration-200`}
              >
                {feature.isPro && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-[#ffa726] text-white text-xs font-semibold px-2 py-0.5 rounded">
                      PRO
                    </span>
                  </div>
                )}
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                  feature.isPro 
                    ? 'bg-[#ffa726]/10 border border-[#ffa726]/20' 
                    : `${cardBg} border ${borderColor}`
                }`}>
                  <feature.icon className={`w-6 h-6 ${
                    feature.isPro ? 'text-[#ffa726]' : accentIcon
                  }`} />
                </div>
                <h3 className={`text-lg font-semibold ${textPrimary} mb-2`}>
                  {feature.title}
                </h3>
                <p className={`${textSecondary} text-sm leading-relaxed`}>
                  {feature.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why we are most trusted - Screenshot-inspired */}
      <section className={`py-24 px-4 ${bgSecondary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              Why we are most trusted Trading platform?
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Here are a few reasons why you should choose TradeShield
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Secure Store */}
            <div className={`${cardBg} rounded-lg p-8 border ${borderColor}`}>
              <Shield className={`w-12 h-12 ${greenText} mb-4`} />
              <h3 className={`text-2xl font-bold ${textPrimary} mb-3`}>Secure Store</h3>
              <p className={`${textSecondary} text-sm leading-relaxed mb-4`}>
                We store the vast majority of the trading data in secure offline storage.
              </p>
              <Link to="/security" className={`text-sm font-medium ${greenText} hover:underline`}>
                Learn how TradeShield keeps your funds safe and secure →
              </Link>
            </div>

            {/* Protected by insurance */}
            <div className={`${cardBg} rounded-lg p-8 border ${borderColor}`}>
              <Lock className={`w-12 h-12 ${greenText} mb-4`} />
              <h3 className={`text-2xl font-bold ${textPrimary} mb-3`}>Protected by insurance</h3>
              <p className={`${textSecondary} text-sm leading-relaxed mb-4`}>
                TradeShield maintains trading insurance and all account balances are covered by company insurance, up to a maximum of ₹25,00,000.
              </p>
              <Link to="/insurance" className={`text-sm font-medium ${greenText} hover:underline`}>
                Learn how your trading is covered by our insurance policy →
              </Link>
            </div>

            {/* Largest Trading platform */}
            <div className={`${cardBg} rounded-lg p-8 border ${borderColor}`}>
              <BarChart3 className={`w-12 h-12 ${greenText} mb-4`} />
              <h3 className={`text-2xl font-bold ${textPrimary} mb-3`}>Largest Trading platform</h3>
              <p className={`${textSecondary} text-sm leading-relaxed mb-4`}>
                TradeShield supports a variety of the most popular Indian stocks and derivatives.
              </p>
              <Link to="/features" className={`text-sm font-medium ${greenText} hover:underline`}>
                Learn how we implement industry best practices for account security →
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            <div className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <div className={`text-4xl font-bold ${greenText} mb-2`}>₹327B</div>
              <div className={`text-sm ${textSecondary}`}>Quarterly volume traded</div>
            </div>
            <div className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <div className={`text-4xl font-bold ${greenText} mb-2`}>5000+</div>
              <div className={`text-sm ${textSecondary}`}>Stocks supported</div>
            </div>
            <div className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <div className={`text-4xl font-bold ${greenText} mb-2`}>73K+</div>
              <div className={`text-sm ${textSecondary}`}>Verified users</div>
            </div>
          </div>
        </div>
      </section>

      {/* Option Chain Preview - Finance-Grade */}
      <section className={`py-24 px-4 ${bgPrimary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              Real-Time Option Chain Analytics
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Professional-grade option chain with live Greeks and IV analysis
            </p>
          </div>

          <div className={`${cardBg} rounded-lg border ${borderColor} overflow-hidden`}>
            <div className={`${bgSecondary} px-6 py-4 border-b ${borderColor}`}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className={`font-semibold ${textPrimary}`}>NIFTY</span>
                  <span className={`${textSecondary} text-sm`}>Expiry: 28 Dec 2023</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`${textSecondary} text-sm`}>Spot:</span>
                  <span className={`font-semibold ${textPrimary} ${greenText}`}>26,142.10</span>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`${bgSecondary} rounded-lg p-4 border ${borderColor}`}>
                    <div className={`text-xs ${textSecondary} mb-2 font-medium uppercase`}>Strike {26500 + i * 100}</div>
                    <div className={`text-xl font-bold ${textPrimary} mb-2`}>₹{125 + i * 10}</div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={textSecondary}>IV:</span>
                      <span className={`${greenText} font-semibold`}>{(15 + i * 0.5).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <Link
                  to="/option-chain"
                  className={`inline-flex items-center gap-2 ${greenText} font-medium text-sm transition-colors`}
                >
                  View Full Option Chain
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scanner Preview - Finance-Grade */}
      <section className={`py-24 px-4 ${bgSecondary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              AI-Powered Stock Scanners
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Find trading opportunities with advanced pattern recognition
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className={`${cardBg} rounded-lg border ${borderColor} p-6`}>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className={`w-5 h-5 ${greenText}`} />
                <h3 className={`text-lg font-semibold ${textPrimary}`}>Top Gainers</h3>
              </div>
              <div className="space-y-3">
                {['RELIANCE', 'TCS', 'HDFCBANK'].map((stock, idx) => (
                  <div key={idx} className={`${bgSecondary} flex items-center justify-between p-3 rounded-lg border ${borderColor}`}>
                    <div>
                      <div className={`font-semibold ${textPrimary}`}>{stock}</div>
                      <div className={`${textSecondary} text-sm`}>₹{2500 + idx * 100}</div>
                    </div>
                    <div className={`${greenText} font-semibold`}>+{2.5 + idx * 0.5}%</div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${cardBg} rounded-lg border ${borderColor} p-6`}>
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className={`w-5 h-5 ${redText}`} />
                <h3 className={`text-lg font-semibold ${textPrimary}`}>Top Losers</h3>
              </div>
              <div className="space-y-3">
                {['IDEA', 'PNB', 'BANDHANBNK'].map((stock, idx) => (
                  <div key={idx} className={`${bgSecondary} flex items-center justify-between p-3 rounded-lg border ${borderColor}`}>
                    <div>
                      <div className={`font-semibold ${textPrimary}`}>{stock}</div>
                      <div className={`${textSecondary} text-sm`}>₹{12 + idx * 5}</div>
                    </div>
                    <div className={`${redText} font-semibold`}>-{3.2 + idx * 0.3}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              to="/scanner"
              className={`inline-flex items-center gap-2 ${accentBg} ${accentHoverBg} ${accentText} px-6 py-3 rounded-lg font-medium transition-colors border ${accentBorder}`}
            >
              Explore All Scanners
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section - Clean, Minimalist */}
      <section className={`py-24 px-4 ${bgPrimary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              What Traders Say
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Trusted by Indian stock market traders
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className={`${cardBg} rounded-lg p-6 border ${borderColor}`}>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className={`${textSecondary} mb-6 leading-relaxed text-sm italic`}>"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${accentBg} border ${accentBorder} rounded-full flex items-center justify-center ${accentIcon} font-semibold text-sm`}>
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <div className={`font-semibold ${textPrimary}`}>{testimonial.name}</div>
                    <div className={`text-xs ${textSecondary}`}>{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews & Ratings Section - Clean, Minimalist */}
      <section className={`py-24 px-4 ${bgSecondary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              Platform Ratings
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Rated by our users across key features
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {reviews.map((review, idx) => (
              <div key={idx} className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
                <div className={`text-3xl font-bold mb-3 ${greenText}`}>{review.rating.toFixed(1)}</div>
                <div className="flex items-center justify-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.floor(review.rating) ? 'fill-amber-400 text-amber-400' : theme === 'dark' ? 'text-slate-700' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <div className={`text-lg font-semibold ${textPrimary} mb-2`}>{review.feature}</div>
                <div className={`text-xs ${textSecondary}`}>{review.count.toLocaleString()} reviews</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section - Clean, Minimalist */}
      <section className={`py-24 px-4 ${bgPrimary} transition-colors duration-300`}>
        <div className="max-w-4xl mx-auto text-center">
          <Mail className={`w-12 h-12 ${textSecondary} mx-auto mb-6`} />
          <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
            Stay Updated
          </h2>
          <p className={`text-lg ${textSecondary} mb-8 max-w-xl mx-auto`}>
            Get the latest trading insights and platform updates
          </p>
          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className={`flex-1 px-4 py-3 ${cardBg} border ${borderColor} rounded-lg ${textPrimary} ${theme === 'dark' ? 'placeholder-slate-500' : 'placeholder-gray-400'} focus:outline-none focus:ring-1 focus:ring-slate-600 text-sm`}
                required
              />
              <button
                type="submit"
                className={`${accentBg} ${accentHoverBg} ${accentText} px-6 py-3 rounded-lg font-medium transition-colors border ${accentBorder} text-sm`}
              >
                Subscribe
              </button>
            </div>
            {newsletterSubmitted && (
              <p className={`${greenText} mt-4 text-sm font-medium`}>Thank you for subscribing!</p>
            )}
            <p className={`text-xs ${textSecondary} mt-4`}>
              By subscribing, you agree to receive updates. You can unsubscribe at any time.
            </p>
          </form>
        </div>
      </section>

      {/* Trust & Compliance Section - Clean, Minimalist */}
      <section className={`py-24 px-4 ${bgSecondary} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
              Trust & Compliance
            </h2>
            <p className={`text-lg ${textSecondary} max-w-2xl mx-auto`}>
              Your security and privacy are our top priorities
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <Shield className={`w-10 h-10 ${greenText} mx-auto mb-4`} />
              <h3 className={`text-xl font-semibold ${textPrimary} mb-3`}>Secure Platform</h3>
              <p className={`${textSecondary} leading-relaxed text-sm`}>Bank-grade encryption and security measures</p>
            </div>
            <div className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <FileText className={`w-10 h-10 ${greenText} mx-auto mb-4`} />
              <h3 className={`text-xl font-semibold ${textPrimary} mb-3`}>Data Privacy</h3>
              <p className={`${textSecondary} leading-relaxed text-sm`}>GDPR compliant data protection</p>
            </div>
            <div className={`${cardBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <Award className={`w-10 h-10 ${greenText} mx-auto mb-4`} />
              <h3 className={`text-xl font-semibold ${textPrimary} mb-3`}>Compliance</h3>
              <p className={`${textSecondary} leading-relaxed text-sm`}>Adheres to financial regulations and standards</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Clean, Minimalist */}
      <section className={`py-24 px-4 ${theme === 'dark' ? 'bg-gradient-to-b from-[#0f1419] to-[#0a0e1a]' : 'bg-gradient-to-b from-gray-50 to-white'} border-t ${borderColor}`}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className={`text-4xl md:text-5xl font-bold ${textPrimary} mb-4 tracking-tight`}>
            Ready to Start Trading?
          </h2>
          <p className={`text-lg ${textSecondary} mb-8 max-w-xl mx-auto`}>
            Join thousands of traders using TradeShield for professional-grade trading with automated risk management.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className={`inline-flex items-center gap-2 ${accentBg} ${accentHoverBg} ${accentText} px-6 py-3 rounded-lg font-medium transition-colors border ${accentBorder}`}
            >
              Create Free Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className={`inline-flex items-center gap-2 border ${borderColor} ${textPrimary} px-6 py-3 rounded-lg font-medium ${theme === 'dark' ? 'hover:border-slate-700 hover:bg-[#1a1f2e]' : 'hover:border-gray-300 hover:bg-gray-50'} transition-all duration-200`}
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer - Comprehensive */}
      <footer className={`${bgPrimary} border-t ${borderColor} py-16 px-4`}>
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-8 mb-12">
            {/* Brand */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-10 h-10 ${cardBg} border ${borderColor} rounded-lg flex items-center justify-center`}>
                  <Shield className={`w-6 h-6 ${textPrimary}`} />
                </div>
                <span className="text-xl font-bold">TradeShield</span>
              </div>
              <p className={`${textSecondary} mb-6 leading-relaxed text-sm`}>
                Professional trading platform with automated risk management for Indian stock market.
              </p>
            </div>

            {/* Company */}
            <div>
              <h4 className={`font-semibold mb-4 ${textPrimary}`}>Company</h4>
              <ul className={`space-y-3 ${textSecondary} text-sm`}>
                <li><Link to="/" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>About Us</Link></li>
                <li><Link to="/" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Contact Us</Link></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Careers</a></li>
              </ul>
            </div>

            {/* Product */}
            <div>
              <h4 className={`font-semibold mb-4 ${textPrimary}`}>Product</h4>
              <ul className={`space-y-3 ${textSecondary} text-sm`}>
                <li><Link to="/" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Features</Link></li>
                <li><Link to="/scanner" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Scanner</Link></li>
                <li><Link to="/option-chain" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Charts</Link></li>
                <li><Link to="/" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Education</Link></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className={`font-semibold mb-4 ${textPrimary}`}>Resources</h4>
              <ul className={`space-y-3 ${textSecondary} text-sm`}>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Blog</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Help Center</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>FAQs</a></li>
              </ul>
            </div>

            {/* Legal & Policies */}
            <div>
              <h4 className={`font-semibold mb-4 ${textPrimary}`}>Legal & Policies</h4>
              <ul className={`space-y-3 ${textSecondary} text-sm`}>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Privacy Policy</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Terms & Conditions</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Disclaimer</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Risk Disclosure</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Refund Policy</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Cookie Policy</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Data Protection</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>GDPR</a></li>
                <li><a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>No Investment Advice</a></li>
              </ul>
            </div>
          </div>

          {/* Trust & Compliance Footer */}
          <div className={`border-t ${borderColor} pt-8 mb-8`}>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h5 className={`font-semibold mb-3 ${textPrimary}`}>Secure Platform Notice</h5>
                <p className={`${textSecondary} text-sm`}>All data is encrypted and securely stored</p>
              </div>
              <div>
                <h5 className={`font-semibold mb-3 ${textPrimary}`}>Data Privacy Notice</h5>
                <p className={`${textSecondary} text-sm`}>We protect your personal information</p>
              </div>
              <div>
                <h5 className={`font-semibold mb-3 ${textPrimary}`}>Compliance Statement</h5>
                <p className={`${textSecondary} text-sm`}>Adheres to financial regulations</p>
              </div>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className={`border-t ${borderColor} pt-8 flex flex-col md:flex-row items-center justify-between gap-4`}>
            <p className={`${textSecondary} text-sm`}>
              © 2025 TradeShield. All rights reserved. Trading involves risk.
            </p>
            <div className={`flex gap-6 text-sm ${textSecondary}`}>
              <a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Privacy</a>
              <a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Terms</a>
              <a href="#" className={`${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors`}>Disclaimer</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
