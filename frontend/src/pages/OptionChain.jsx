import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useMarketStore } from '../store/marketStore';
import { useTradingStore } from '../store/tradingStore';
import toast from 'react-hot-toast';
import { RefreshCw, TrendingUp, TrendingDown, Minus, Plus, Activity, BarChart3, Target, Clock, Zap, Search } from 'lucide-react';
import { getStockBySymbol, indices } from '../data/fnoStocks';
import FnoSearch from '../components/FnoSearch';

const defaultSymbols = ['NIFTY', 'BANKNIFTY', 'FINNIFTY'];

export default function OptionChain() {
  const { symbol = 'NIFTY' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { optionChain, isLoading, fetchOptionChain } = useMarketStore();
  const { placeOrder, placePaperOrder, fetchPositions, fetchDailyStats } = useTradingStore();
  const [selectedSymbol, setSelectedSymbol] = useState(symbol.toUpperCase());
  const [lots, setLots] = useState(1);
  
  // Check live mode from URL param OR sessionStorage
  const isLiveSession = sessionStorage.getItem('tradingMode') === 'live';
  const [orderMode, setOrderMode] = useState(
    searchParams.get('mode') === 'live' || isLiveSession ? 'live' : 'paper'
  );
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [showSearch, setShowSearch] = useState(false);

  // Get stock info
  const stockInfo = getStockBySymbol(selectedSymbol);
  const isIndex = stockInfo?.type === 'INDEX';
  
  // Build symbol tabs - show default indices + current stock if it's not in defaults
  const symbolTabs = defaultSymbols.includes(selectedSymbol) 
    ? defaultSymbols 
    : [selectedSymbol, ...defaultSymbols.slice(0, 2)];

  useEffect(() => {
    fetchOptionChain(selectedSymbol);
    setLastUpdate(new Date());
    const interval = setInterval(() => {
      fetchOptionChain(selectedSymbol);
      setLastUpdate(new Date());
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedSymbol]);

  // Calculate stats from option chain
  const totalCallOI = optionChain?.chain?.reduce((sum, row) => sum + (row.call.oi || 0), 0) || 0;
  const totalPutOI = optionChain?.chain?.reduce((sum, row) => sum + (row.put.oi || 0), 0) || 0;
  const pcrRatio = totalCallOI > 0 ? (totalPutOI / totalCallOI).toFixed(2) : 0;
  const maxCallOI = optionChain?.chain?.reduce((max, row) => Math.max(max, row.call.oi || 0), 0) || 0;
  const maxPutOI = optionChain?.chain?.reduce((max, row) => Math.max(max, row.put.oi || 0), 0) || 0;
  const maxCallStrike = optionChain?.chain?.find(row => row.call.oi === maxCallOI)?.strike || '-';
  const maxPutStrike = optionChain?.chain?.find(row => row.put.oi === maxPutOI)?.strike || '-';

  const handleSymbolChange = (sym) => {
    setSelectedSymbol(sym);
    const modeParam = orderMode === 'live' ? '?mode=live' : '';
    navigate(`/option-chain/${sym}${modeParam}`);
  };

  const handleSearchSelect = (stock) => {
    setSelectedSymbol(stock.symbol);
    const modeParam = orderMode === 'live' ? '?mode=live' : '';
    navigate(`/option-chain/${stock.symbol}${modeParam}`);
    setShowSearch(false);
  };

  // Update selectedSymbol when URL changes
  useEffect(() => {
    setSelectedSymbol(symbol.toUpperCase());
  }, [symbol]);

  const handleOrder = async (option, type, transactionType) => {
    const lotSize = optionChain?.lotSize || 25;
    const quantity = lots * lotSize;

    const orderData = {
      tradingSymbol: option.symbol,
      symbolToken: option.token,
      exchange: 'NFO',
      transactionType,
      quantity,
      lotSize,
      price: option.ltp,
    };

    const result = orderMode === 'paper'
      ? await placePaperOrder(orderData)
      : await placeOrder(orderData);

    if (result.success) {
      toast.success(
        <div>
          <strong>{type} {transactionType} Order Placed!</strong>
          <p className="text-sm">{option.symbol} @ ₹{option.ltp}</p>
          <p className="text-xs text-gray-400">Qty: {quantity} | Mode: {orderMode.toUpperCase()}</p>
        </div>
      );
      // Refresh positions
      fetchPositions(orderMode === 'paper');
      fetchDailyStats();
    } else {
      toast.error(result.error || 'Order failed');
    }
  };

  const handleBuy = (option, type) => handleOrder(option, type, 'BUY');
  const handleSell = (option, type) => handleOrder(option, type, 'SELL');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Live Option Chain</h1>
            <p className="text-dark-400 mt-1">
              {optionChain ? `Spot: ₹${optionChain.spotPrice} | Expiry: ${optionChain.expiry}` : 'Loading...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Symbol Tabs */}
          <div className="flex bg-dark-800 rounded-lg p-1">
            {symbolTabs.map((sym) => (
              <button
                key={sym}
                onClick={() => handleSymbolChange(sym)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  selectedSymbol === sym
                    ? 'bg-primary-600 text-white'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                {sym}
              </button>
            ))}
            {/* Search Button */}
            <button
              onClick={() => setShowSearch(!showSearch)}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                showSearch ? 'bg-primary-600 text-white' : 'text-dark-400 hover:text-white'
              }`}
              title="Search F&O Stocks"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => fetchOptionChain(selectedSymbol)}
            disabled={isLoading}
            className="btn btn-outline"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Search Dropdown */}
      {showSearch && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-white">Search F&O Stocks</h3>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              orderMode === 'live' 
                ? 'bg-danger-500/20 text-danger-400' 
                : 'bg-warning-500/20 text-warning-400'
            }`}>
              {orderMode === 'live' ? 'LIVE' : 'PAPER'}
            </span>
          </div>
          <FnoSearch mode={orderMode} onSelect={handleSearchSelect} />
          {stockInfo && (
            <div className="mt-3 p-2 bg-dark-700 rounded-lg flex items-center justify-between">
              <div>
                <p className="text-white font-medium">{stockInfo.symbol}</p>
                <p className="text-dark-500 text-xs">{stockInfo.name}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-0.5 rounded ${
                  isIndex ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-600 text-dark-400'
                }`}>
                  {stockInfo.type}
                </span>
                <p className="text-dark-500 text-xs mt-1">Lot: {stockInfo.lotSize}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="card bg-gradient-to-br from-primary-500/20 to-primary-600/10 border-primary-500/30 p-3">
          <p className="text-dark-400 text-xs">Spot Price</p>
          <p className="text-xl font-bold text-white">₹{optionChain?.spotPrice || '-'}</p>
        </div>
        <div className="card bg-gradient-to-br from-success-500/20 to-success-600/10 border-success-500/30 p-3">
          <p className="text-dark-400 text-xs">PCR Ratio</p>
          <p className="text-xl font-bold text-success-400">{pcrRatio}</p>
        </div>
        <div className="card bg-gradient-to-br from-danger-500/20 to-danger-600/10 border-danger-500/30 p-3">
          <p className="text-dark-400 text-xs">Max Call OI</p>
          <p className="text-lg font-bold text-white">{maxCallStrike}</p>
          <p className="text-xs text-danger-400">{(maxCallOI/100000).toFixed(1)}L</p>
        </div>
        <div className="card bg-gradient-to-br from-success-500/20 to-success-600/10 border-success-500/30 p-3">
          <p className="text-dark-400 text-xs">Max Put OI</p>
          <p className="text-lg font-bold text-white">{maxPutStrike}</p>
          <p className="text-xs text-success-400">{(maxPutOI/100000).toFixed(1)}L</p>
        </div>
        <div className="card p-3">
          <p className="text-dark-400 text-xs">Lot Size</p>
          <p className="text-xl font-bold text-white">{optionChain?.lotSize || 25}</p>
        </div>
        <div className="card p-3">
          <p className="text-dark-400 text-xs flex items-center gap-1"><Clock className="w-3 h-3" /> Updated</p>
          <p className="text-sm font-medium text-primary-400">{lastUpdate.toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="card flex flex-wrap items-center gap-4">
        {/* Lot Selector */}
        <div className="flex items-center gap-2">
          <span className="text-dark-400 text-sm">Lots:</span>
          <div className="flex items-center bg-dark-700 rounded-lg">
            <button
              onClick={() => setLots(Math.max(1, lots - 1))}
              className="p-2 hover:bg-dark-600 rounded-l-lg"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 py-2 text-white font-medium min-w-[60px] text-center">
              {lots}
            </span>
            <button
              onClick={() => setLots(lots + 1)}
              className="p-2 hover:bg-dark-600 rounded-r-lg"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <span className="text-dark-500 text-sm">
            = {lots * (optionChain?.lotSize || 25)} qty
          </span>
        </div>

        {/* Order Mode Toggle - Hide if in live session */}
        {!isLiveSession ? (
          <div className="flex items-center gap-2">
            <span className="text-dark-400 text-sm">Mode:</span>
            <div className="flex bg-dark-700 rounded-lg p-1">
              <button
                onClick={() => setOrderMode('paper')}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                  orderMode === 'paper'
                    ? 'bg-warning-500 text-dark-900'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                Paper
              </button>
              <button
                onClick={() => setOrderMode('live')}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                  orderMode === 'live'
                    ? 'bg-success-500 text-dark-900'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                Live
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded text-sm font-bold bg-danger-500/20 text-danger-400 border border-danger-500/50">
              🔴 LIVE TRADING - REAL MONEY
            </span>
          </div>
        )}

        {/* Risk Info */}
        <div className="ml-auto text-dark-400 text-sm">
          Auto: <span className="text-danger-400">1% SL</span> | <span className="text-success-400">3% Target</span>
        </div>
      </div>

      {/* Option Chain Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-700">
              <tr>
                <th className="table-header text-left">Delta</th>
                <th className="table-header text-right">OI</th>
                <th className="table-header text-right">Call LTP</th>
                <th className="table-header text-center" colSpan="2">CALL</th>
                <th className="table-header text-center bg-dark-600">Strike</th>
                <th className="table-header text-center" colSpan="2">PUT</th>
                <th className="table-header text-left">Put LTP</th>
                <th className="table-header text-left">OI</th>
                <th className="table-header text-right">Theta</th>
              </tr>
            </thead>
            <tbody>
              {optionChain?.chain?.map((row, index) => (
                <tr
                  key={row.strike}
                  className={`border-b border-dark-700 hover:bg-dark-750 transition-colors ${
                    row.isATM ? 'bg-primary-500/10' : ''
                  } ${row.call.flash === 'green' ? 'flash-green' : ''} ${
                    row.call.flash === 'red' ? 'flash-red' : ''
                  }`}
                >
                  {/* Call Side */}
                  <td className="table-cell">
                    <span className={`font-mono text-sm ${
                      row.call.delta > 0.5 ? 'text-success-400' : 'text-dark-400'
                    }`}>
                      {row.call.delta}
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-dark-400 text-sm">
                      {(row.call.oi / 1000).toFixed(0)}K
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <span className={`font-mono font-medium ${
                      row.isITM.call ? 'text-success-400' : 'text-white'
                    }`}>
                      ₹{row.call.ltp}
                    </span>
                    <span className={`block text-xs ${
                      row.call.change >= 0 ? 'text-success-400' : 'text-danger-400'
                    }`}>
                      {row.call.change >= 0 ? '+' : ''}{row.call.change?.toFixed(1)}
                    </span>
                  </td>
                  {/* CALL BUY */}
                  <td className="table-cell text-center">
                    <button
                      onClick={() => handleBuy(row.call, 'CE')}
                      className="px-2 py-1 bg-success-600 hover:bg-success-500 text-white text-xs font-medium rounded transition-colors"
                    >
                      B
                    </button>
                  </td>
                  {/* CALL SELL */}
                  <td className="table-cell text-center">
                    <button
                      onClick={() => handleSell(row.call, 'CE')}
                      className="px-2 py-1 bg-danger-600 hover:bg-danger-500 text-white text-xs font-medium rounded transition-colors"
                    >
                      S
                    </button>
                  </td>

                  {/* Strike */}
                  <td className={`table-cell text-center font-bold ${
                    row.isATM ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-700 text-white'
                  }`}>
                    {row.strike}
                    {row.isATM && <span className="block text-xs text-primary-400">ATM</span>}
                  </td>

                  {/* PUT BUY */}
                  <td className="table-cell text-center">
                    <button
                      onClick={() => handleBuy(row.put, 'PE')}
                      className="px-2 py-1 bg-success-600 hover:bg-success-500 text-white text-xs font-medium rounded transition-colors"
                    >
                      B
                    </button>
                  </td>
                  {/* PUT SELL */}
                  <td className="table-cell text-center">
                    <button
                      onClick={() => handleSell(row.put, 'PE')}
                      className="px-2 py-1 bg-danger-600 hover:bg-danger-500 text-white text-xs font-medium rounded transition-colors"
                    >
                      S
                    </button>
                  </td>
                  <td className="table-cell">
                    <span className={`font-mono font-medium ${
                      row.isITM.put ? 'text-success-400' : 'text-white'
                    }`}>
                      ₹{row.put.ltp}
                    </span>
                    <span className={`block text-xs ${
                      row.put.change >= 0 ? 'text-success-400' : 'text-danger-400'
                    }`}>
                      {row.put.change >= 0 ? '+' : ''}{row.put.change?.toFixed(1)}
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className="text-dark-400 text-sm">
                      {(row.put.oi / 1000).toFixed(0)}K
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="font-mono text-sm text-danger-400">
                      {row.put.theta}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {isLoading && !optionChain && (
          <div className="p-12 text-center">
            <RefreshCw className="w-8 h-8 text-primary-400 animate-spin mx-auto mb-4" />
            <p className="text-dark-400">Loading option chain...</p>
          </div>
        )}
      </div>
    </div>
  );
}
