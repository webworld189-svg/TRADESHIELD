import { Link } from 'react-router-dom';
import { Shield, TrendingUp, Target, Brain, Zap, Lock, Crown, TrendingDown } from 'lucide-react';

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

export default function Landing() {
  return (
    <div className="min-h-screen bg-theme-bg">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-theme-card/80 backdrop-blur-xl border-b border-theme-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-theme-accent" />
              <span className="text-xl font-bold text-theme-text">TradeShield</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-theme-textSecondary hover:text-theme-text transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-theme-accent/10 border border-theme-accent/20 mb-8">
            <Zap className="w-4 h-4 text-theme-accent" />
            <span className="text-sm text-theme-accent">Professional Trading Platform</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-theme-text mb-6 leading-tight">
            Trade Smarter with
            <span className="block bg-gradient-to-r from-theme-accent to-theme-success bg-clip-text text-transparent">Automated Risk Control</span>
          </h1>
          
          <p className="text-xl text-theme-textSecondary max-w-2xl mx-auto mb-10">
            The only trading platform that protects you from yourself. 
            Built-in discipline engine, automatic SL/Target, and intelligent position management.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn btn-primary text-lg px-8 py-3">
              Start Trading Free
            </Link>
            <Link to="/login" className="btn btn-outline text-lg px-8 py-3">
              View Demo
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-20">
            <div>
              <p className="text-3xl font-bold text-white">₹10L</p>
              <p className="text-dark-400">Paper Trading Capital</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">1%/3%</p>
              <p className="text-dark-400">Auto SL/Target</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">500ms</p>
              <p className="text-dark-400">Position Monitoring</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-dark-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">
              Everything You Need to Trade Professionally
            </h2>
            <p className="text-dark-400 max-w-2xl mx-auto">
              Built by traders, for traders. Every feature designed to maximize profits and minimize emotional decisions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Link
                to={feature.link}
                key={feature.title}
                className={`card card-hover group cursor-pointer relative ${
                  feature.isPro 
                    ? 'bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-amber-500/10 border-amber-500/30 hover:border-amber-400/50' 
                    : ''
                }`}
              >
                {feature.isPro && (
                  <div className="absolute top-3 right-3">
                    <span className="text-[10px] bg-amber-500 text-dark-900 px-2 py-1 rounded-full font-bold">
                      PRO
                    </span>
                  </div>
                )}
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors ${
                  feature.isPro 
                    ? 'bg-amber-500/20 group-hover:bg-amber-500/30' 
                    : 'bg-primary-500/20 group-hover:bg-primary-500/30'
                }`}>
                  <feature.icon className={`w-6 h-6 ${feature.isPro ? 'text-amber-400' : 'text-primary-400'}`} />
                </div>
                <h3 className={`text-lg font-semibold text-white mb-2 transition-colors ${
                  feature.isPro ? 'group-hover:text-amber-400' : 'group-hover:text-primary-400'
                }`}>
                  {feature.title}
                </h3>
                <p className="text-dark-400">{feature.description}</p>
                <span className={`text-sm mt-3 inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                  feature.isPro ? 'text-amber-400' : 'text-primary-400'
                }`}>
                  {feature.isPro ? 'Start Trading →' : 'Open Dashboard →'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to Trade with Discipline?
          </h2>
          <p className="text-xl text-dark-400 mb-8">
            Join thousands of traders who've improved their win rate with TradeShield's automated risk management.
          </p>
          <Link to="/register" className="btn btn-primary text-lg px-8 py-3">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-dark-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary-500" />
            <span className="font-semibold text-white">TradeShield</span>
          </div>
          <p className="text-dark-500 text-sm">
            © 2024 TradeShield. Trading involves risk. Not investment advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
