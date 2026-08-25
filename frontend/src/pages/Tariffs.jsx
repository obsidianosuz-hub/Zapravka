import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { Fuel, Zap, Edit2, Check, X, Battery, Droplets } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function Tariffs() {
  const { fuels, setFuels, t } = useSettings();
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [selectedStockFuel, setSelectedStockFuel] = useState(null);
  const [stockTab, setStockTab] = useState('add');
  const [addVolume, setAddVolume] = useState('');
  const [editRemaining, setEditRemaining] = useState('');
  const [editMaxCapacity, setEditMaxCapacity] = useState('');

  const handleEditStockClick = (fuel) => {
    setSelectedStockFuel(fuel);
    setStockTab('add');
    setAddVolume('');
    setEditRemaining(fuel.remaining.toString());
    setEditMaxCapacity(fuel.maxCapacity.toString());
    setStockModalOpen(true);
  };

  const handleSaveStock = (e) => {
    e.preventDefault();
    setFuels(prev => prev.map(f => {
      if (f.id === selectedStockFuel.id) {
        if (stockTab === 'add') {
          const added = parseFloat(addVolume) || 0;
          return { ...f, remaining: f.remaining + added };
        } else {
          return { 
            ...f, 
            remaining: parseFloat(editRemaining) || 0,
            maxCapacity: parseFloat(editMaxCapacity) || f.maxCapacity
          };
        }
      }
      return f;
    }));
    setStockModalOpen(false);
  };

  const formatCurrency = (num) => new Intl.NumberFormat('uz-UZ').format(num || 0);

  const handleEditClick = (fuel) => {
    setEditingId(fuel.id);
    setEditPrice(fuel.price.toString());
  };

  const handleSavePrice = (id) => {
    const newPrice = parseFloat(editPrice);
    if (!isNaN(newPrice)) {
      setFuels((prev) =>
        prev.map((f) => (f.id === id ? { ...f, price: newPrice } : f))
      );
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'GAZ': return <Droplets className="w-6 h-6 text-blue-500" />;
      case 'BENZIN': return <Fuel className="w-6 h-6 text-orange-500" />;
      case 'ELEKTR': return <Zap className="w-6 h-6 text-yellow-500" />;
      default: return <Fuel className="w-6 h-6 text-gray-500" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'GAZ': return 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 border-blue-200 dark:border-blue-800';
      case 'BENZIN': return 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 border-orange-200 dark:border-orange-800';
      case 'ELEKTR': return 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 border-yellow-200 dark:border-yellow-800';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const filteredFuels = fuels.filter(fuel => activeTab === 'all' || fuel.category === activeTab);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
            <Fuel className="w-8 h-8 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('tariffs.title')}</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {t('tariffs.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveTab('all')}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border",
            activeTab === 'all'
              ? "bg-indigo-500 text-white border-indigo-600 shadow-sm"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
          )}
        >
          {t('tariffs.all')}
        </button>
        <button
          onClick={() => setActiveTab('GAZ')}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border flex items-center gap-2",
            activeTab === 'GAZ'
              ? "bg-blue-500 text-white border-blue-600 shadow-sm"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400"
          )}
        >
          <Droplets className="w-4 h-4" />
          {t('tariffs.gas')}
        </button>
        <button
          onClick={() => setActiveTab('BENZIN')}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border flex items-center gap-2",
            activeTab === 'BENZIN'
              ? "bg-orange-500 text-white border-orange-600 shadow-sm"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-orange-50 dark:hover:bg-gray-700 hover:text-orange-600 dark:hover:text-orange-400"
          )}
        >
          <Fuel className="w-4 h-4" />
          {t('tariffs.petrol')}
        </button>
        <button
          onClick={() => setActiveTab('ELEKTR')}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border flex items-center gap-2",
            activeTab === 'ELEKTR'
              ? "bg-yellow-500 text-white border-yellow-600 shadow-sm"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-yellow-50 dark:hover:bg-gray-700 hover:text-yellow-600 dark:hover:text-yellow-400"
          )}
        >
          <Zap className="w-4 h-4" />
          {t('tariffs.electric')}
        </button>
      </div>

      {/* ── Fuel Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFuels.map((fuel) => {
          const percentage = Math.min(100, Math.max(0, (fuel.remaining / fuel.maxCapacity) * 100));
          return (
            <div key={fuel.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={cn("p-2.5 rounded-lg border", getCategoryColor(fuel.category))}>
                      {getCategoryIcon(fuel.category)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{fuel.name}</h3>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                        {fuel.category}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 my-6">
                  {/* Price Section */}
                  <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('tariffs.current_price')}</span>
                      {editingId === fuel.id ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="w-24 px-2 py-1 text-right border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                          />
                          <button onClick={() => handleSavePrice(fuel.id)} className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-md">
                            <Check className="w-4 h-4" />
                          </button>
                          <button onClick={cancelEdit} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl font-black text-gray-900 dark:text-white">
                            {formatCurrency(fuel.price)} <span className="text-sm font-normal text-gray-500">UZS / {fuel.unit}</span>
                          </span>
                          <button
                            onClick={() => handleEditClick(fuel)}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-md transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Storage / Remaining Section */}
                  <div>
                    <div className="flex justify-between text-sm mb-1 items-center">
                      <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1"><Battery className="w-4 h-4"/> {t('tariffs.stock')}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-900 dark:text-white">
                          {formatCurrency(fuel.remaining)} <span className="font-normal text-gray-500">/ {formatCurrency(fuel.maxCapacity)} {fuel.unit}</span>
                        </span>
                        <button
                          onClick={() => handleEditStockClick(fuel)}
                          className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          percentage > 50 ? "bg-green-500" : percentage >= 20 ? "bg-yellow-500" : "bg-red-500"
                        )}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-right text-xs text-gray-400 mt-1">{percentage.toFixed(1)}% {t('tariffs.remaining')}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {/* Zaxira tahrirlash Modal */}
      {stockModalOpen && selectedStockFuel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {selectedStockFuel.name} Zaxirasini Tahrirlash
              </h3>
              <button
                onClick={() => setStockModalOpen(false)}
                className="p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl mb-6">
                <button
                  onClick={() => setStockTab('add')}
                  className={cn(
                    "flex-1 py-2 text-sm font-semibold rounded-lg transition-all",
                    stockTab === 'add' ? "bg-white dark:bg-gray-800 text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  Yangi Kirim
                </button>
                <button
                  onClick={() => setStockTab('edit')}
                  className={cn(
                    "flex-1 py-2 text-sm font-semibold rounded-lg transition-all",
                    stockTab === 'edit' ? "bg-white dark:bg-gray-800 text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  Joriy Zaxirani Tahrirlash
                </button>
              </div>
              
              <form onSubmit={handleSaveStock} className="space-y-4">
                {stockTab === 'add' ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Yangi kelgan hajm ({selectedStockFuel.unit})</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={addVolume}
                      onChange={(e) => setAddVolume(e.target.value)}
                      placeholder="+0.00"
                      className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Joriy Zaxira ({selectedStockFuel.unit})</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editRemaining}
                        onChange={(e) => setEditRemaining(e.target.value)}
                        className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Maksimal Sig'im ({selectedStockFuel.unit})</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editMaxCapacity}
                        onChange={(e) => setEditMaxCapacity(e.target.value)}
                        className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
                <div className="pt-4">
                  <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all">
                    Saqlash
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
