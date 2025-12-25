import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Eye, Plus, Trash2, ArrowRight, Edit2, Check, X } from 'lucide-react';

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingNotes, setEditingNotes] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [newSymbol, setNewSymbol] = useState('');

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const response = await api.get('/watchlist');
      setWatchlist(response.data.data);
    } catch (error) {
      console.error('Failed to fetch watchlist');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/watchlist', {
        symbol: newSymbol.toUpperCase(),
        symbolToken: '12345',
        exchange: 'NSE',
      });
      toast.success('Added to watchlist');
      setShowModal(false);
      setNewSymbol('');
      fetchWatchlist();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add');
    }
  };

  const handleRemove = async (symbol) => {
    if (!confirm(`Remove ${symbol} from watchlist?`)) return;
    try {
      await api.delete(`/watchlist/${symbol}`);
      toast.success('Removed from watchlist');
      fetchWatchlist();
    } catch (error) {
      toast.error('Failed to remove');
    }
  };

  const handleUpdateNotes = async (symbol) => {
    try {
      await api.patch(`/watchlist/${symbol}/notes`, { notes: noteText });
      setEditingNotes(null);
      fetchWatchlist();
    } catch (error) {
      toast.error('Failed to update notes');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Eye className="w-8 h-8 text-primary-500" />
          <div>
            <h1 className="text-2xl font-bold text-white">Watchlist</h1>
            <p className="text-dark-400">Track your favorite stocks</p>
          </div>
        </div>

        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Symbol
        </button>
      </div>

      {/* Watchlist Grid */}
      {watchlist.length === 0 ? (
        <div className="card text-center py-12">
          <Eye className="w-12 h-12 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400">Your watchlist is empty</p>
          <button onClick={() => setShowModal(true)} className="text-primary-400 hover:text-primary-300 text-sm mt-2">
            Add your first symbol →
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {watchlist.map((item) => (
            <div key={item.id} className="card hover:border-dark-500 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">{item.symbol}</h3>
                  <p className="text-dark-500 text-sm">{item.exchange}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingNotes(item.symbol);
                      setNoteText(item.notes || '');
                    }}
                    className="p-1.5 hover:bg-dark-700 rounded"
                  >
                    <Edit2 className="w-4 h-4 text-dark-400" />
                  </button>
                  <button
                    onClick={() => handleRemove(item.symbol)}
                    className="p-1.5 hover:bg-danger-500/20 rounded text-danger-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {editingNotes === item.symbol ? (
                <div className="mb-3">
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="input text-sm h-20 resize-none"
                    placeholder="Add notes..."
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleUpdateNotes(item.symbol)}
                      className="btn btn-primary btn-sm flex-1"
                    >
                      <Check className="w-3 h-3" /> Save
                    </button>
                    <button
                      onClick={() => setEditingNotes(null)}
                      className="btn btn-outline btn-sm flex-1"
                    >
                      <X className="w-3 h-3" /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                item.notes && (
                  <p className="text-dark-400 text-sm mb-3 line-clamp-2">{item.notes}</p>
                )
              )}

              <div className="flex items-center justify-between pt-3 border-t border-dark-700">
                <span className="text-dark-500 text-xs">
                  Added {new Date(item.created_at).toLocaleDateString()}
                </span>
                <Link
                  to={`/option-chain/${item.symbol}`}
                  className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1"
                >
                  Trade <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-dark-800 rounded-xl border border-dark-700 w-full max-w-sm">
            <div className="flex items-center justify-between p-4 border-b border-dark-700">
              <h3 className="text-lg font-semibold text-white">Add to Watchlist</h3>
              <button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-4 space-y-4">
              <div>
                <label className="label">Symbol</label>
                <input
                  type="text"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                  className="input"
                  placeholder="e.g., RELIANCE, TCS"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
