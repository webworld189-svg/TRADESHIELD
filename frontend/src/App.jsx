import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import OptionChain from './pages/OptionChain';
import Positions from './pages/Positions';
import Scanner from './pages/Scanner';
import PaperTrading from './pages/PaperTrading';
import BrokerSettings from './pages/BrokerSettings';
import TradingJournal from './pages/TradingJournal';
import Discipline from './pages/Discipline';
import StrategyBuilder from './pages/StrategyBuilder';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import Watchlist from './pages/Watchlist';
import Calculator from './pages/Calculator';
import RiskManagement from './pages/RiskManagement';
import LiveTrading from './pages/LiveTrading';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155',
          },
          success: {
            iconTheme: { primary: '#22c55e', secondary: '#f1f5f9' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#f1f5f9' },
          },
        }}
      />
      
      <Routes>
        <Route path="/" element={<Landing />} />
        
        <Route path="/login" element={
          <PublicRoute><Login /></PublicRoute>
        } />
        
        <Route path="/register" element={
          <PublicRoute><Register /></PublicRoute>
        } />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/option-chain/:symbol?" element={
          <ProtectedRoute>
            <Layout><OptionChain /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/positions" element={
          <ProtectedRoute>
            <Layout><Positions /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/scanner" element={
          <ProtectedRoute>
            <Layout><Scanner /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/paper-trading" element={
          <ProtectedRoute>
            <Layout><PaperTrading /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/broker-settings" element={
          <ProtectedRoute>
            <Layout><BrokerSettings /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/journal" element={
          <ProtectedRoute>
            <Layout><TradingJournal /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/discipline" element={
          <ProtectedRoute>
            <Layout><Discipline /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/strategy-builder/:symbol?" element={
          <ProtectedRoute>
            <Layout><StrategyBuilder /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/analytics" element={
          <ProtectedRoute>
            <Layout><Analytics /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/alerts" element={
          <ProtectedRoute>
            <Layout><Alerts /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/watchlist" element={
          <ProtectedRoute>
            <Layout><Watchlist /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/calculator" element={
          <ProtectedRoute>
            <Layout><Calculator /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/risk-management" element={
          <ProtectedRoute>
            <Layout><RiskManagement /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/live-trading" element={
          <ProtectedRoute>
            <Layout><LiveTrading /></Layout>
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default App;
