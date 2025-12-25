import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, X } from 'lucide-react';
import { searchFnoStocks, indices } from '../data/fnoStocks';

export default function FnoSearch({ mode = 'paper', onSelect, compact = false }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (query.length > 0) {
      setResults(searchFnoStocks(query));
      setSelectedIndex(0);
    } else {
      setResults(indices);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (stock) => {
    if (onSelect) {
      onSelect(stock);
    } else {
      const modeParam = mode === 'live' ? '?mode=live' : '';
      navigate(`/option-chain/${stock.symbol}${modeParam}`);
    }
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search F&O stocks..."
          className={`w-full bg-dark-700 border border-dark-600 rounded-lg pl-9 pr-8 py-2 text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors ${
            compact ? 'text-sm py-1.5' : ''
          }`}
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-dark-800 border border-dark-700 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
          {results.length > 0 ? (
            <>
              <div className="px-3 py-2 border-b border-dark-700">
                <span className="text-xs text-dark-500 uppercase tracking-wider">
                  {query ? 'Search Results' : 'Popular Indices'}
                </span>
              </div>
              {results.map((stock, index) => (
                <button
                  key={stock.symbol}
                  onClick={() => handleSelect(stock)}
                  className={`w-full flex items-center justify-between px-3 py-2 hover:bg-dark-700 transition-colors ${
                    index === selectedIndex ? 'bg-dark-700' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      stock.type === 'INDEX' ? 'bg-primary-500/20' : 'bg-dark-600'
                    }`}>
                      <TrendingUp className={`w-4 h-4 ${
                        stock.type === 'INDEX' ? 'text-primary-400' : 'text-dark-400'
                      }`} />
                    </div>
                    <div className="text-left">
                      <p className="text-white font-medium text-sm">{stock.symbol}</p>
                      <p className="text-dark-500 text-xs truncate max-w-[150px]">{stock.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      stock.type === 'INDEX' 
                        ? 'bg-primary-500/20 text-primary-400' 
                        : 'bg-dark-600 text-dark-400'
                    }`}>
                      {stock.type}
                    </span>
                    <p className="text-dark-500 text-xs mt-1">Lot: {stock.lotSize}</p>
                  </div>
                </button>
              ))}
            </>
          ) : (
            <div className="px-3 py-4 text-center text-dark-500 text-sm">
              No stocks found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
