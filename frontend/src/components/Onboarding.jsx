import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import {
  Shield,
  TrendingUp,
  Target,
  AlertTriangle,
  Check,
  ArrowRight,
  Wallet,
} from 'lucide-react';

const steps = [
  {
    id: 1,
    title: 'Welcome to TradeShield',
    description: 'The only trading platform that protects you from yourself.',
    icon: Shield,
  },
  {
    id: 2,
    title: 'Automatic Risk Management',
    description: 'Every trade gets 1% Stop Loss and 3% Target automatically. No manual intervention needed.',
    icon: Target,
    features: ['1% Stop Loss on every trade', '3% Target profit booking', 'Trailing SL moves with profit'],
  },
  {
    id: 3,
    title: 'Discipline Protection',
    description: 'Hit 4 stop losses in a day? Trading locks until tomorrow to prevent revenge trading.',
    icon: AlertTriangle,
    features: ['Warning at 3 losses', 'Lock at 4 losses', 'Resets at midnight'],
  },
  {
    id: 4,
    title: 'Paper Trading',
    description: 'Practice with ₹10 Lakh virtual money before risking real capital.',
    icon: Wallet,
    features: ['Same rules as live', 'Risk-free practice', 'Track performance'],
  },
  {
    id: 5,
    title: 'Connect Your Broker',
    description: 'Connect Angel One to start live trading, or skip to explore paper trading first.',
    icon: TrendingUp,
    action: true,
  },
];

export default function Onboarding({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const { updateProfile } = useAuthStore();

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSkip = async () => {
    await updateProfile({ onboarding_completed: true });
    onComplete?.();
    navigate('/dashboard');
  };

  const handleConnectBroker = () => {
    handleSkip();
    navigate('/broker-settings');
  };

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 bg-dark-900 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded-full transition-all ${
                index <= currentStep ? 'bg-primary-500' : 'bg-dark-700'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-primary-500/20 flex items-center justify-center mx-auto mb-6">
            <step.icon className="w-10 h-10 text-primary-400" />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-3">{step.title}</h2>
          <p className="text-dark-400 text-lg">{step.description}</p>

          {step.features && (
            <div className="mt-6 space-y-3">
              {step.features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-dark-800 rounded-lg text-left"
                >
                  <Check className="w-5 h-5 text-success-400 flex-shrink-0" />
                  <span className="text-dark-200">{feature}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {currentStep < steps.length - 1 ? (
            <>
              <button onClick={handleSkip} className="btn btn-outline flex-1">
                Skip Tour
              </button>
              <button onClick={handleNext} className="btn btn-primary flex-1">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button onClick={handleSkip} className="btn btn-outline flex-1">
                Start Paper Trading
              </button>
              <button onClick={handleConnectBroker} className="btn btn-primary flex-1">
                Connect Broker <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Step indicator */}
        <p className="text-center text-dark-500 text-sm mt-6">
          Step {currentStep + 1} of {steps.length}
        </p>
      </div>
    </div>
  );
}
