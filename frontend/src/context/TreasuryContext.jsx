import React, { createContext, useContext, useState, useEffect } from 'react';

const TreasuryContext = createContext();

export const useTreasury = () => {
  return useContext(TreasuryContext);
};

export const TreasuryProvider = ({ children }) => {
  // Try to load initial treasury data from localStorage
  const [balances, setBalances] = useState(() => {
    try {
      const saved = localStorage.getItem('globalTreasuryBalances');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      cash: 150000000,     // Naqd Kassa
      bank: 850000000,     // Bank Kassa
      credit: -25000000,   // Kredit / Nasiya
      internal: 5000000    // Ichki Kassa
    };
  });

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('globalTreasuryTransactions');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('globalTreasuryBalances', JSON.stringify(balances));
  }, [balances]);

  useEffect(() => {
    localStorage.setItem('globalTreasuryTransactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (type, source, target, partner, amount, category, notes, date) => {
    const tx = {
      id: `trx_${Date.now()}`,
      timestamp: date || new Date().toISOString(),
      type, // 'KIRIM', 'CHIQIM', 'TRANSFER'
      source, // e.g. 'cash', 'bank', 'credit', 'internal'
      target, // used for transfers
      partner,
      amount: parseFloat(amount),
      category,
      notes
    };

    setBalances((prev) => {
      const newBalances = { ...prev };
      const parsedAmount = parseFloat(amount);

      if (type === 'KIRIM') {
        if (newBalances[source] !== undefined) {
          newBalances[source] += parsedAmount;
        }
      } else if (type === 'CHIQIM') {
        if (newBalances[source] !== undefined) {
          newBalances[source] -= parsedAmount;
        }
      } else if (type === 'TRANSFER') {
        if (newBalances[source] !== undefined) {
          newBalances[source] -= parsedAmount;
        }
        if (newBalances[target] !== undefined) {
          newBalances[target] += parsedAmount;
        }
      }
      return newBalances;
    });

    setTransactions((prev) => [tx, ...prev]);
  };

  const deleteTransaction = (id) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    setBalances((prev) => {
      const newBalances = { ...prev };
      if (tx.type === 'KIRIM') {
        if (newBalances[tx.source] !== undefined) newBalances[tx.source] -= tx.amount;
      } else if (tx.type === 'CHIQIM') {
        if (newBalances[tx.source] !== undefined) newBalances[tx.source] += tx.amount;
      } else if (tx.type === 'TRANSFER') {
        if (newBalances[tx.source] !== undefined) newBalances[tx.source] += tx.amount;
        if (newBalances[tx.target] !== undefined) newBalances[tx.target] -= tx.amount;
      }
      return newBalances;
    });

    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const editTransaction = (id, updatedData) => {
    const oldTx = transactions.find(t => t.id === id);
    if (!oldTx) return;

    setBalances(prev => {
      const newBalances = { ...prev };
      // 1. Revert old transaction
      if (oldTx.type === 'KIRIM') {
        if (newBalances[oldTx.source] !== undefined) newBalances[oldTx.source] -= oldTx.amount;
      } else if (oldTx.type === 'CHIQIM') {
        if (newBalances[oldTx.source] !== undefined) newBalances[oldTx.source] += oldTx.amount;
      } else if (oldTx.type === 'TRANSFER') {
        if (newBalances[oldTx.source] !== undefined) newBalances[oldTx.source] += oldTx.amount;
        if (newBalances[oldTx.target] !== undefined) newBalances[oldTx.target] -= oldTx.amount;
      }

      // 2. Apply new transaction
      const newAmount = parseFloat(updatedData.amount);
      if (updatedData.type === 'KIRIM') {
        if (newBalances[updatedData.source] !== undefined) newBalances[updatedData.source] += newAmount;
      } else if (updatedData.type === 'CHIQIM') {
        if (newBalances[updatedData.source] !== undefined) newBalances[updatedData.source] -= newAmount;
      } else if (updatedData.type === 'TRANSFER') {
        if (newBalances[updatedData.source] !== undefined) newBalances[updatedData.source] -= newAmount;
        if (newBalances[updatedData.target] !== undefined) newBalances[updatedData.target] += newAmount;
      }

      return newBalances;
    });

    setTransactions(prev => prev.map(t => t.id === id ? { 
      ...t, 
      ...updatedData, 
      amount: parseFloat(updatedData.amount) 
    } : t));
  };

  return (
    <TreasuryContext.Provider value={{ balances, transactions, addTransaction, editTransaction, deleteTransaction }}>
      {children}
    </TreasuryContext.Provider>
  );
};
