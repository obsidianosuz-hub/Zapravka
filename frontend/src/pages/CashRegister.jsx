import React, { useState } from 'react';
import { useTreasury } from '../context/TreasuryContext';
import { useSettings } from '../context/SettingsContext';
import { Wallet, Landmark, CreditCard, Building, Plus, ArrowRightLeft, ArrowUpRight, ArrowDownLeft, X, Check, Search, Edit2, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function CashRegister() {
  const { balances, transactions, addTransaction, editTransaction, deleteTransaction } = useTreasury();
  const { t } = useSettings();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('KIRIM'); // 'KIRIM', 'CHIQIM', 'TRANSFER'
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [amount, setAmount] = useState('');
  const [sourceKassa, setSourceKassa] = useState('cash');
  const [targetKassa, setTargetKassa] = useState('bank');
  const [partner, setPartner] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');

  // Filtering
  const [filterType, setFilterType] = useState('ALL');

  const formatMoney = (val) => {
    return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);
  };

  const handleOpenModal = (mode, defaultSource = 'cash') => {
    setEditingId(null);
    setModalMode(mode);
    setSourceKassa(defaultSource);
    setAmount('');
    setPartner('');
    setCategory('');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleEdit = (tx) => {
    setEditingId(tx.id);
    setModalMode(tx.type);
    setSourceKassa(tx.source);
    setTargetKassa(tx.target || 'bank');
    setPartner(tx.partner || '');
    setAmount(tx.amount || '');
    setCategory(tx.category || '');
    setNotes(tx.notes || '');
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm(t('cash_register.delete_confirm') || "Ushbu operatsiyani o'chirishni tasdiqlaysizmi?")) {
      deleteTransaction(id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount) return;

    if (modalMode === 'TRANSFER' && sourceKassa === targetKassa) {
      alert(t('cash_register.same_kassa_error') || "Bir xil kassaga o'tkazma qilib bo'lmaydi.");
      return;
    }

    if (editingId) {
      editTransaction(editingId, {
        type: modalMode,
        source: sourceKassa,
        target: targetKassa,
        partner,
        amount,
        category,
        notes
      });
    } else {
      addTransaction(
        modalMode,
        sourceKassa,
        targetKassa,
        partner,
        amount,
        category,
        notes
      );
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  const filteredTransactions = transactions.filter(tx => filterType === 'ALL' || tx.type === filterType);

  const getKassaName = (k) => {
    const map = {
      cash: t('kassa.cash_box') || 'Naqd Kassa',
      bank: t('kassa.bank_account') || 'Bank Kassa',
      credit: t('kassa.credit_box') || 'Kredit Kassa',
      internal: t('kassa.internal_box') || 'Ichki Kassa'
    };
    return map[k] || k;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('kassa.title') || 'Bosh Kassa va Operatsiyalar'}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('kassa.subtitle') || "Kompaniya va postavshiklar o'rtasidagi markaziy hisob-kitoblar"}</p>
        </div>
        <button
          onClick={() => handleOpenModal('KIRIM')}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          <span>{t('kassa.new_operation') || 'Yangi Operatsiya'}</span>
        </button>
      </div>

      {/* Balances Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Naqd Kassa */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl">
              <Wallet className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-xs font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-lg">UZS</span>
          </div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1 relative z-10">{t('kassa.cash_box') || 'Naqd Kassa'}</p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white relative z-10">{formatMoney(balances.cash)}</h3>
          
          <div className="mt-5 flex gap-2 relative z-10">
            <button onClick={() => handleOpenModal('KIRIM', 'cash')} className="flex-1 bg-indigo-900/80 hover:bg-indigo-800 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 text-indigo-100 dark:text-indigo-200 border border-indigo-700/50 dark:border-indigo-800/50 shadow-sm">
              <ArrowDownLeft className="w-3.5 h-3.5" /> {t('kassa.btn_kirim') || 'Kirim'}
            </button>
            <button onClick={() => handleOpenModal('CHIQIM', 'cash')} className="flex-1 bg-indigo-900/80 hover:bg-indigo-800 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 text-indigo-100 dark:text-indigo-200 border border-indigo-700/50 dark:border-indigo-800/50 shadow-sm">
              <ArrowUpRight className="w-3.5 h-3.5" /> {t('kassa.btn_chiqim') || 'Chiqim'}
            </button>
          </div>
        </div>

        {/* Bank Kassa */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
              <Landmark className="w-6 h-6 text-blue-500" />
            </div>
            <span className="text-xs font-bold text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg">UZS</span>
          </div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1 relative z-10">{t('kassa.bank_account') || 'Bank Kassa (Hisob-raqam)'}</p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white relative z-10">{formatMoney(balances.bank)}</h3>
          
          <div className="mt-5 flex gap-2 relative z-10">
            <button onClick={() => handleOpenModal('KIRIM', 'bank')} className="flex-1 bg-indigo-900/80 hover:bg-indigo-800 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 text-indigo-100 dark:text-indigo-200 border border-indigo-700/50 dark:border-indigo-800/50 shadow-sm">
              <ArrowDownLeft className="w-3.5 h-3.5" /> {t('kassa.btn_tushum') || 'Tushum'}
            </button>
            <button onClick={() => handleOpenModal('CHIQIM', 'bank')} className="flex-1 bg-indigo-900/80 hover:bg-indigo-800 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 text-indigo-100 dark:text-indigo-200 border border-indigo-700/50 dark:border-indigo-800/50 shadow-sm">
              <ArrowUpRight className="w-3.5 h-3.5" /> {t('kassa.btn_otkazma') || "O'tkazma"}
            </button>
          </div>
        </div>

        {/* Kredit / Nasiya Kassa */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="p-3 bg-amber-50 dark:bg-amber-900/30 rounded-xl">
              <CreditCard className="w-6 h-6 text-amber-500" />
            </div>
          </div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1 relative z-10">{t('kassa.credit_box') || 'Kredit / Nasiya Kassa'}</p>
          <h3 className={cn("text-2xl font-black relative z-10", balances.credit < 0 ? "text-red-500" : "text-emerald-500")}>
            {formatMoney(balances.credit)}
          </h3>
          <div className="mt-5">
            <p className="text-[11px] text-gray-400 font-medium">{t('kassa.credit_desc') || 'Umumiy debitor/kreditor qarzdorliklar balansi'}</p>
          </div>
        </div>

        {/* Ichki Kassa */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
              <Building className="w-6 h-6 text-purple-500" />
            </div>
          </div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1 relative z-10">{t('kassa.internal_box') || 'Ichki Kassa'}</p>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white relative z-10">{formatMoney(balances.internal)}</h3>
          <div className="mt-5 flex gap-2 relative z-10">
            <button onClick={() => handleOpenModal('TRANSFER', 'cash')} className="w-full bg-indigo-900/80 hover:bg-indigo-800 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 text-indigo-100 dark:text-indigo-200 border border-indigo-700/50 dark:border-indigo-800/50 shadow-sm">
              <ArrowRightLeft className="w-3.5 h-3.5" /> {t('kassa.transfer') || "Ichki O'tkazma"}
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t('kassa.ledger_title') || 'Tranzaksiyalar Tarixi'}</h3>
          <div className="flex space-x-2">
            {['ALL', 'KIRIM', 'CHIQIM', 'TRANSFER'].map(mode => (
              <button
                key={mode}
                onClick={() => setFilterType(mode)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors",
                  filterType === mode
                    ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400"
                    : "bg-gray-50 dark:bg-gray-900 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
              >
                {mode === 'ALL' ? (t('kassa.filter_all') || 'Barchasi') :
                 mode === 'KIRIM' ? (t('kassa.filter_kirim') || 'KIRIM') :
                 mode === 'CHIQIM' ? (t('kassa.filter_chiqim') || 'CHIQIM') :
                 (t('kassa.filter_transfer') || 'TRANSFER')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">{t('kassa.col_date') || 'Sana va Vaqt'}</th>
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">{t('kassa.col_kassa') || 'Kassa Turi'}</th>
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">{t('kassa.col_op') || 'Operatsiya'}</th>
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">{t('kassa.col_partner') || 'Hamkor / Tashkilot'}</th>
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">{t('kassa.col_amount') || "Mabla'g'"}</th>
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">{t('kassa.col_category') || 'Kategoriya / Izoh'}</th>
                <th className="pb-3 text-xs font-bold text-gray-400 uppercase text-right">{t('cash_register.col_actions') || 'Amallar'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 text-sm text-gray-900 dark:text-white whitespace-nowrap">
                    {new Date(tx.timestamp).toLocaleString('uz-UZ')}
                  </td>
                  <td className="py-3 text-sm font-semibold text-gray-900 dark:text-white">
                    {tx.type === 'TRANSFER' ? `${getKassaName(tx.source)} ➔ ${getKassaName(tx.target)}` : getKassaName(tx.source)}
                  </td>
                  <td className="py-3">
                    <span className={cn(
                      "px-2.5 py-1 text-[10px] font-bold rounded-lg border",
                      tx.type === 'KIRIM' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                      tx.type === 'CHIQIM' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                      "bg-blue-500/10 text-blue-500 border-blue-500/20"
                    )}>
                      {tx.type === 'KIRIM' ? (t('kassa.filter_kirim') || 'KIRIM') :
                       tx.type === 'CHIQIM' ? (t('kassa.filter_chiqim') || 'CHIQIM') :
                       (t('kassa.filter_transfer') || 'TRANSFER')}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-gray-900 dark:text-white font-medium">
                    {tx.partner || '-'}
                  </td>
                  <td className="py-3 text-sm font-bold text-gray-900 dark:text-white whitespace-nowrap">
                    {formatMoney(tx.amount)}
                  </td>
                  <td className="py-3 text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-700 dark:text-gray-300 block">{tx.category}</span>
                    {tx.notes && <span className="opacity-80">{tx.notes}</span>}
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end space-x-2">
                      <button onClick={() => handleEdit(tx)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors" title={t('cash_register.edit') || "Tahrirlash"}>
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(tx.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title={t('cash_register.delete') || "O'chirish"}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-400 text-sm">
                    {t('error_no_data') || "Ma'lumot topilmadi"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unified Operation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 w-full max-w-lg p-6 rounded-3xl relative shadow-2xl">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-xl font-black mb-6 text-gray-900 dark:text-white">
              {editingId ? (t('cash_register.edit_title') || 'Tranzaksiyani Tahrirlash') : (t('kassa.new_operation') || 'Yangi Kassa Operatsiyasi')}
            </h3>

            <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl mb-6">
              {[
                { id: 'KIRIM', label: t('kassa.modal_kirim') || 'Kirim (Tushum)' },
                { id: 'CHIQIM', label: t('kassa.modal_chiqim') || "Chiqim (To'lov)" },
                { id: 'TRANSFER', label: t('kassa.modal_transfer') || "Ichki O'tkazma" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setModalMode(tab.id)}
                  className={cn(
                    "flex-1 py-2 text-sm font-bold rounded-lg transition-all",
                    modalMode === tab.id
                      ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5">
                    {modalMode === 'KIRIM' ? (t('kassa.label_to_kassa') || 'Qaysi kassaga:') : modalMode === 'CHIQIM' ? (t('kassa.label_from_kassa') || 'Qaysi kassadan:') : (t('kassa.label_from_source') || 'Qaysi kassadan (Manba):')}
                  </label>
                  <select
                    value={sourceKassa}
                    onChange={(e) => setSourceKassa(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-medium text-sm text-gray-900 dark:text-white"
                  >
                    <option value="cash">{t('kassa.cash_box') || 'Naqd Kassa'}</option>
                    <option value="bank">{t('kassa.bank_account') || 'Bank Kassa'}</option>
                    <option value="credit">{t('kassa.credit_box') || 'Kredit Kassa'}</option>
                    <option value="internal">{t('kassa.internal_box') || 'Ichki Kassa'}</option>
                  </select>
                </div>

                {modalMode === 'TRANSFER' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t('kassa.label_to_target') || 'Qaysi kassaga (Maqsad):'}</label>
                    <select
                      value={targetKassa}
                      onChange={(e) => setTargetKassa(e.target.value)}
                      className="w-full p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-medium text-sm text-gray-900 dark:text-white"
                    >
                      <option value="cash">{t('kassa.cash_box') || 'Naqd Kassa'}</option>
                      <option value="bank">{t('kassa.bank_account') || 'Bank Kassa'}</option>
                      <option value="credit">{t('kassa.credit_box') || 'Kredit Kassa'}</option>
                      <option value="internal">{t('kassa.internal_box') || 'Ichki Kassa'}</option>
                    </select>
                  </div>
                )}

                {modalMode !== 'TRANSFER' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">
                      {modalMode === 'KIRIM' ? (t('kassa.client_company') || 'Mijoz / Kompaniya:') : (t('kassa.supplier') || 'Yetkazib beruvchi / Hamkor:')}
                    </label>
                    <input
                      type="text"
                      value={partner}
                      onChange={(e) => setPartner(e.target.value)}
                      placeholder={t('cash_register.placeholder_partner') || "MChJ, Ism, yoki tashkilot"}
                      className="w-full p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-medium text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5">{t('kassa.label_sum') || 'Summa (UZS)'}</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-black font-mono text-lg text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5">{t('kassa.label_category') || 'Kategoriya / Maqsad'}</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={modalMode === 'KIRIM' ? (t('kassa.placeholder_kirim') || 'Tushum maqsadi') : modalMode === 'CHIQIM' ? (t('kassa.placeholder_chiqim') || "To'lov maqsadi") : (t('kassa.placeholder_transfer') || "O'tkazma maqsadi")}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-medium text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5">{t('kassa.label_notes') || "Qo'shimcha izoh (ixtiyoriy)"}</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="2"
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-medium text-sm text-gray-900 dark:text-white resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className={cn(
                  "w-full py-3.5 text-white rounded-xl font-bold transition-colors shadow-sm",
                  modalMode === 'KIRIM' ? "bg-emerald-600 hover:bg-emerald-700" :
                  modalMode === 'CHIQIM' ? "bg-red-600 hover:bg-red-700" :
                  "bg-blue-600 hover:bg-blue-700"
                )}
              >
                {editingId ? (t('cash_register.save_changes') || "O'zgarishlarni Saqlash") : (t('kassa.btn_submit') || 'Tasdiqlash va Saqlash')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
