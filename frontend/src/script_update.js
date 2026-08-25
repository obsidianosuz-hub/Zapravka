const fs = require('fs');
const file = 'E:/Loyihalar/Biznes loyiha/Zapravka/frontend/src/pages/Reports.jsx';
let content = fs.readFileSync(file, 'utf8');

// Insert useSales import
content = content.replace('import { useSettings } from \'../context/SettingsContext\';', 'import { useSettings } from \'../context/SettingsContext\';\nimport { useSales } from \'../context/SalesContext\';');

// Also need useMemo
content = content.replace('import React, { useState, useEffect } from \'react\';', 'import React, { useState, useEffect, useMemo } from \'react\';');

// Inside Reports component
content = content.replace(
  '  const { t } = useSettings();\n  const [transactions, setTransactions] = useState([]);',
  '  const { t } = useSettings();\n  const { transactions: salesTransactions } = useSales();'
);

content = content.replace(
  '  // Financial summary numbers',
  '  const allTransactions = useMemo(() => {\n    const mappedSales = (salesTransactions || []).map(tx => {\n      const d = new Date(tx.timestamp || Date.now());\n      const dStr = d.toLocaleDateString(\\'sv-SE\\');\n      const tStr = d.toLocaleTimeString(\\'en-US\\', { hour12: false, hour: \\'2-digit\\', minute: \\'2-digit\\' });\n      \n      let pType = tx.paymentMethod;\n      if (pType === \\'BANK_CARD\\') pType = \\'Karta\\';\n      else if (pType === \\'CASH\\') pType = \\'Naqd pul\\';\n      else if (pType === \\'CLICK\\') pType = \\'Click\\';\n      else if (pType === \\'MIXED\\') pType = \\'Aralash\\';\n      \n      let fType = tx.fuelId || tx.category || \\'Unknown\\';\n      if (fType === \\'METHANE\\') fType = \\'Metan\\';\n      else if (fType === \\'PROPANE\\') fType = \\'Propan\\';\n      else if (fType === \\'ELECTRIC\\') fType = \\'Elektr\\';\n      \n      let unit = \\' L\\';\n      if (tx.category === \\'METHANE\\') unit = \\' m?\\';\n      else if (tx.category === \\'ELECTRIC\\') unit = \\' kW\\';\n\n      return {\n        id: tx.id,\n        dateTime: ${dStr} ,\n        fuelType: fType,\n        volume: tx.volume + unit,\n        amount: tx.totalSum,\n        paymentType: pType,\n        type: \\'Kirim\\',\n        category: \\'Yoqilg\\\\\\'i sotuvi\\'\n      };\n    });\n    \n    const mockLogs = [\n      { id: 6, dateTime: \\'2026-07-09 16:30\\', fuelType: \\'---\\', volume: \\'---\\', amount: 4500000, paymentType: \\'Naqd pul\\', type: \\'Chiqim\\', category: \\'Xodim oyligi\\' },\n      { id: 7, dateTime: \\'2026-07-09 12:00\\', fuelType: \\'---\\', volume: \\'---\\', amount: 35000000, paymentType: \\'Karta\\', type: \\'Chiqim\\', category: \\'Yoqilg\\\\\\'i xaridi\\' }\n    ];\n    return [...mappedSales, ...mockLogs];\n  }, [salesTransactions]);\n\n  const summary = useMemo(() => {\n    const totalInflow = allTransactions.filter(t => t.type === \\'Kirim\\').reduce((sum, t) => sum + t.amount, 0);\n    const totalOutflow = allTransactions.filter(t => t.type === \\'Chiqim\\').reduce((sum, t) => sum + t.amount, 0);\n    return { totalInflow, totalOutflow, netProfit: totalInflow - totalOutflow };\n  }, [allTransactions]);\n  // Old summary removed'
);

// Remove the old summary and useEffect
const oldEffectRegex = /const summary = \{\s+totalInflow: 114500000,\s+totalOutflow: 38200000,\s+netProfit: 76300000\s+\};\s+useEffect\(\(\) => \{[\s\S]*?\}, \[\]\);/m;
content = content.replace(oldEffectRegex, '');

// Replace 	ransactions with llTransactions in filtering and export
content = content.replace(/const filteredTransactions = transactions\.filter/g, 'const filteredTransactions = allTransactions.filter');
content = content.replace(/const filteredData = transactions\.filter/g, 'const filteredData = allTransactions.filter');

// Translate header keys
content = content.replace(/{t\\('finance_reports_title'\\)}/g, '{t(\\'reports.title\\')}');
content = content.replace(/{t\\('finance_reports_subtitle'\\)}/g, '{t(\\'reports.subtitle\\')}');
content = content.replace(/{t\\('export_report'\\)}/g, '{t(\\'reports.download_report\\')}');

// Translate summary keys
content = content.replace(/{t\\('total_income'\\)}/g, '{t(\\'reports.total_income\\')}');
content = content.replace(/{t\\('total_expense'\\)}/g, '{t(\\'reports.total_expense\\')}');
content = content.replace(/{t\\('net_profit'\\)}/g, '{t(\\'reports.net_profit\\')}');

// Translate section keys
content = content.replace(/{t\\('detailed_reports'\\)}/g, '{t(\\'reports.detailed_reports\\')}');
content = content.replace(/{t\\('all'\\)}/g, '{t(\\'reports.filter_all\\')}');
content = content.replace(/{t\\('income'\\)}/g, '{t(\\'reports.filter_income\\')}');
content = content.replace(/{t\\('expense'\\)}/g, '{t(\\'reports.filter_expense\\')}');

// Category keys
content = content.replace(/{t\\('all_categories'\\)}/g, '{t(\\'reports.all_categories\\')}');

// Table headers
content = content.replace(/{t\\('date_time'\\)}/g, '{t(\\'reports.col_date\\')}');
content = content.replace(/{t\\('fuel_type'\\)}/g, '{t(\\'reports.col_fuel\\')}');
content = content.replace(/{t\\('volume'\\)}/g, '{t(\\'reports.col_volume\\')}');
content = content.replace(/{t\\('total_amount'\\)}/g, '{t(\\'reports.col_amount\\')}');
content = content.replace(/{t\\('payment_method'\\)}/g, '{t(\\'reports.col_payment\\')}');

// Save back
fs.writeFileSync(file, content);
console.log('Update complete');

