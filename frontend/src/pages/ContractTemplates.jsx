import React, { useState } from 'react';
import { 
  FileText, Plus, Trash2, Edit, Save, ArrowLeft, Upload, FileCheck, Check 
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useSettings } from '../context/SettingsContext';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function ContractTemplates() {
  const { t } = useSettings();
  const [templates, setTemplates] = useState(() => {
    const saved = localStorage.getItem('contractTemplates');
    if (saved) return JSON.parse(saved);
    const initial = [
      { id: 1, name: "Yoqilg'i yetkazib berish shartnomasi v1", date: '2026-07-15', type: 'Ichki savdo', content: 'Ushbu shartnoma {{MIJOZ_NOMI}} va EcoGas MCHJ o\'rtasida tuzildi. Shartnoma raqami: {{SHARTNOMA_RAQAMI}}, umumiy summa: {{SUMMA}} UZS, imzolangan sana: {{SANA}}.' },
      { id: 2, name: "Import mahsulotlar shartnomasi shabloni", date: '2026-07-14', type: 'Import', content: 'Yuk yetkazib berish shartnomasi {{SHARTNOMA_RAQAMI}}. Import qiluvchi hamkor: {{MIJOZ_NOMI}}. Summa: {{SUMMA}} USD. Imzolangan sana: {{SANA}}.' }
    ];
    localStorage.setItem('contractTemplates', JSON.stringify(initial));
    return initial;
  });

  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('Ichki savdo');
  const [content, setContent] = useState('');

  const [toast, setToast] = useState('');

  const TEMPLATE_NAME_KEYS = {
    "Yoqilg'i yetkazib berish shartnomasi v1": "templates.default_1_name",
    "Import mahsulotlar shartnomasi shabloni": "templates.default_2_name",
  };

  const TEMPLATE_TYPE_KEYS = {
    "Ichki savdo": "templates.type_domestic",
    "Import": "templates.type_import",
    "Xizmat ko'rsatish": "templates.type_service",
    "Mehnat shartnomasi": "templates.type_labor",
  };

  const translateTplName = (val) => (TEMPLATE_NAME_KEYS[val] ? t(TEMPLATE_NAME_KEYS[val]) : val);
  const translateTplType = (val) => (TEMPLATE_TYPE_KEYS[val] ? t(TEMPLATE_TYPE_KEYS[val]) : val);

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast('');
    }, 3000);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;

    const newTemplate = {
      id: Date.now(),
      name: name.trim(),
      date: new Date().toISOString().split('T')[0],
      type,
      content: content.trim()
    };

    const updated = [...templates, newTemplate];
    setTemplates(updated);
    localStorage.setItem('contractTemplates', JSON.stringify(updated));
    
    // Reset Form
    setName('');
    setContent('');
    setIsCreating(false);
    triggerToast(t('templates.toast_save'));
  };

  const handleDelete = (id) => {
    if (window.confirm(t('templates.confirm_del'))) {
      const updated = templates.filter(tpl => tpl.id !== id);
      setTemplates(updated);
      localStorage.setItem('contractTemplates', JSON.stringify(updated));
      triggerToast(t('templates.toast_delete'));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center space-x-3 font-semibold text-sm animate-in fade-in slide-in-from-top-4 duration-200">
          <Check className="w-5 h-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('templates.title')}</h1>
            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
              {t('templates.badge')}
            </span>
          </div>
          {!isCreating && (
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] w-fit text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{t('templates.add_btn')}</span>
            </button>
          )}
        </div>
        <p className="text-gray-650 dark:text-gray-350 mt-2 max-w-3xl text-sm leading-relaxed">
          {t('templates.desc')}
        </p>
      </div>

      {isCreating ? (
        /* Create Template Form */
        <div className="bg-[#1e293b] border border-slate-800 rounded-3xl p-6 shadow-xl text-white space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center space-x-2 text-indigo-400">
              <FileText className="w-5 h-5" />
              <span>{t('templates.create_title')}</span>
            </h3>
            <button
              onClick={() => setIsCreating(false)}
              className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {t('templates.form_name')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-slate-900/50 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-semibold"
                  placeholder={t('templates.form_name_ph')}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {t('templates.form_type')}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full p-3 bg-slate-900/50 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-semibold"
                >
                  <option value="Ichki savdo">{t('templates.type_domestic')}</option>
                  <option value="Import">{t('templates.type_import')}</option>
                  <option value="Xizmat ko'rsatish">{t('templates.type_service')}</option>
                  <option value="Mehnat shartnomasi">{t('templates.type_labor')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                {t('templates.form_content')}
              </label>
              <textarea
                required
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-4 bg-slate-900/50 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-mono leading-relaxed"
                placeholder={t('templates.form_content_ph')}
              />
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                <span className="font-bold">{t('templates.available_placeholders')}</span>
                <span className="bg-slate-900 px-2 py-1 rounded text-indigo-400 font-mono">{"{{MIJOZ_NOMI}}"}</span>
                <span className="bg-slate-900 px-2 py-1 rounded text-indigo-400 font-mono">{"{{SHARTNOMA_RAQAMI}}"}</span>
                <span className="bg-slate-900 px-2 py-1 rounded text-indigo-400 font-mono">{"{{SUMMA}}"}</span>
                <span className="bg-slate-900 px-2 py-1 rounded text-indigo-400 font-mono">{"{{SANA}}"}</span>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-5 py-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-sm font-bold transition-all"
              >
                {t('templates.cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold transition-all flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{t('templates.save')}</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Templates List Table */
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-6">
            • {t('templates.list_title')}
          </h3>

          <div className="overflow-x-auto">
            {templates.length === 0 ? (
              <div className="text-center py-16 text-gray-600 dark:text-gray-450 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-semibold text-sm">{t('templates.empty')}</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-semibold">
                    <th className="pb-4 w-12 text-center">#</th>
                    <th className="pb-4">{t('templates.col_name')}</th>
                    <th className="pb-4">{t('templates.col_date')}</th>
                    <th className="pb-4">{t('templates.col_type')}</th>
                    <th className="pb-4 text-right">{t('templates.col_actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {templates.map((tpl, index) => (
                    <tr key={tpl.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-colors">
                      <td className="py-4 text-sm font-bold text-center text-gray-400">{index + 1}</td>
                      <td className="py-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{translateTplName(tpl.name)}</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm">{tpl.date}</td>
                      <td className="py-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-gray-800 dark:text-gray-200">
                          {translateTplType(tpl.type)}
                        </span>
                      </td>
                      <td className="py-4 text-right space-x-2">
                        <button
                          onClick={() => handleDelete(tpl.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title={t('templates.delete')}
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
