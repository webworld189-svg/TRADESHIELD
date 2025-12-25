import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

export default function TradingJournal() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState({});
  const [isPaper, setIsPaper] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayTrades, setDayTrades] = useState([]);

  useEffect(() => {
    fetchCalendarData();
  }, [currentDate, isPaper]);

  const fetchCalendarData = async () => {
    try {
      const response = await api.get('/discipline/calendar', {
        params: {
          year: currentDate.getFullYear(),
          month: currentDate.getMonth() + 1,
          isPaper,
        },
      });
      setCalendarData(response.data.data.calendar || {});
    } catch (error) {
      console.error('Failed to fetch calendar data');
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(i);
    }

    return days;
  };

  const formatDate = (day) => {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    return `${year}-${month}-${dayStr}`;
  };

  const getDayColor = (day) => {
    if (!day) return '';
    const dateStr = formatDate(day);
    const data = calendarData[dateStr];
    if (!data) return 'bg-dark-700';
    
    const intensity = Math.min(data.intensity * 100, 100);
    if (data.color === 'green') {
      return `bg-success-500/${Math.max(20, intensity)}`;
    } else if (data.color === 'red') {
      return `bg-danger-500/${Math.max(20, intensity)}`;
    }
    return 'bg-dark-700';
  };

  const getDayData = (day) => {
    if (!day) return null;
    const dateStr = formatDate(day);
    return calendarData[dateStr];
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const monthTotal = Object.values(calendarData).reduce((sum, day) => sum + (day?.pnl || 0), 0);
  const tradingDays = Object.keys(calendarData).length;
  const profitDays = Object.values(calendarData).filter((d) => d?.pnl > 0).length;
  const lossDays = Object.values(calendarData).filter((d) => d?.pnl < 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Trading Journal</h1>
          <p className="text-dark-400 mt-1">Track your daily performance</p>
        </div>

        <div className="flex bg-dark-800 rounded-lg p-1">
          <button
            onClick={() => setIsPaper(false)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              !isPaper ? 'bg-primary-600 text-white' : 'text-dark-400 hover:text-white'
            }`}
          >
            Live Trading
          </button>
          <button
            onClick={() => setIsPaper(true)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              isPaper ? 'bg-warning-500 text-dark-900' : 'text-dark-400 hover:text-white'
            }`}
          >
            Paper Trading
          </button>
        </div>
      </div>

      {/* Monthly Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-dark-400 text-sm">Month P&L</p>
          <p className={`text-2xl font-bold mt-1 ${
            monthTotal >= 0 ? 'text-success-400' : 'text-danger-400'
          }`}>
            {formatCurrency(monthTotal)}
          </p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Trading Days</p>
          <p className="text-2xl font-bold text-white mt-1">{tradingDays}</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Profit Days</p>
          <p className="text-2xl font-bold text-success-400 mt-1">{profitDays}</p>
        </div>
        <div className="card">
          <p className="text-dark-400 text-sm">Loss Days</p>
          <p className="text-2xl font-bold text-danger-400 mt-1">{lossDays}</p>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-400" />
            {currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </h3>
          
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-dark-500 text-sm font-medium py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {getDaysInMonth(currentDate).map((day, index) => {
            const dayData = getDayData(day);
            const isToday = day === new Date().getDate() && 
              currentDate.getMonth() === new Date().getMonth() &&
              currentDate.getFullYear() === new Date().getFullYear();

            return (
              <div
                key={index}
                onClick={() => day && dayData && setSelectedDate(formatDate(day))}
                className={`
                  aspect-square rounded-lg flex flex-col items-center justify-center
                  transition-all cursor-pointer relative
                  ${day ? 'hover:ring-2 hover:ring-primary-500' : ''}
                  ${isToday ? 'ring-2 ring-primary-500' : ''}
                  ${dayData?.color === 'green' ? 'bg-success-500/20' : ''}
                  ${dayData?.color === 'red' ? 'bg-danger-500/20' : ''}
                  ${!dayData && day ? 'bg-dark-700' : ''}
                `}
              >
                {day && (
                  <>
                    <span className={`text-sm ${isToday ? 'text-primary-400 font-bold' : 'text-dark-300'}`}>
                      {day}
                    </span>
                    {dayData && (
                      <span className={`text-xs font-medium mt-1 ${
                        dayData.pnl >= 0 ? 'text-success-400' : 'text-danger-400'
                      }`}>
                        {dayData.pnl >= 0 ? '+' : ''}{(dayData.pnl / 1000).toFixed(1)}K
                      </span>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-dark-700">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-success-500/40" />
            <span className="text-dark-400 text-sm">Profit Day</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-danger-500/40" />
            <span className="text-dark-400 text-sm">Loss Day</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-dark-700" />
            <span className="text-dark-400 text-sm">No Trading</span>
          </div>
        </div>
      </div>

      {/* Selected Day Details */}
      {selectedDate && calendarData[selectedDate] && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">
              {new Date(selectedDate).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </h3>
            <button
              onClick={() => setSelectedDate(null)}
              className="text-dark-400 hover:text-white"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">P&L</p>
              <p className={`text-xl font-bold mt-1 ${
                calendarData[selectedDate].pnl >= 0 ? 'text-success-400' : 'text-danger-400'
              }`}>
                {formatCurrency(calendarData[selectedDate].pnl)}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Trades</p>
              <p className="text-xl font-bold text-white mt-1">
                {calendarData[selectedDate].trades}
              </p>
            </div>
            <div className="p-4 bg-dark-700 rounded-lg text-center">
              <p className="text-dark-400 text-sm">Status</p>
              <div className="mt-1">
                {calendarData[selectedDate].pnl >= 0 ? (
                  <TrendingUp className="w-6 h-6 text-success-400 mx-auto" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-danger-400 mx-auto" />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
