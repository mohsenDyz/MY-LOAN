const LOANS_KEY = 'user_loans_data';
const TRANSACTIONS_KEY = 'user_transactions_data';

// --- مدیریت وام‌ها و اقساط ---
export const getLoans = () => {
  const data = localStorage.getItem(LOANS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveLoan = (newLoan) => {
  const loans = getLoans();
  const installments = [];
  let startDate = new Date(newLoan.startDate);

  for (let i = 1; i <= newLoan.totalCount; i++) {
    installments.push({
      id: `${Date.now()}-${i}`,
      installmentNumber: i,
      amount: newLoan.installmentAmount,
      dueDate: new Date(startDate).toISOString().split('T')[0],
      status: 'PENDING',
      paidAt: null,
    });
    startDate.setMonth(startDate.getMonth() + 1);
  }

  const loanRecord = {
    id: Date.now().toString(),
    title: newLoan.title,
    totalAmount: newLoan.totalAmount,
    installmentAmount: newLoan.installmentAmount,
    totalCount: newLoan.totalCount,
    loanCode: newLoan.loanCode || '',
    note: newLoan.note || '',
    createdAt: new Date().toISOString(),
    installments: installments,
  };

  loans.push(loanRecord);
  localStorage.setItem(LOANS_KEY, JSON.stringify(loans));
  return loanRecord;
};

export const toggleInstallmentStatus = (loanId, installmentId) => {
  const loans = getLoans();
  const updatedLoans = loans.map((loan) => {
    if (loan.id === loanId) {
      const updatedInstallments = loan.installments.map((inst) => {
        if (inst.id === installmentId) {
          const isPaid = inst.status === 'PAID';
          return {
            ...inst,
            status: isPaid ? 'PENDING' : 'PAID',
            paidAt: isPaid ? null : new Date().toISOString(),
          };
        }
        return inst;
      });
      return { ...loan, installments: updatedInstallments };
    }
    return loan;
  });

  localStorage.setItem(LOANS_KEY, JSON.stringify(updatedLoans));
  return updatedLoans;
};

// --- مدیریت درآمد و هزینه‌ها ---
export const getTransactions = () => {
  const data = localStorage.getItem(TRANSACTIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveTransaction = (transaction) => {
  const transactions = getTransactions();
  const newRecord = {
    id: Date.now().toString(),
    title: transaction.title,
    amount: Number(transaction.amount),
    type: transaction.type, // 'INCOME' یا 'EXPENSE'
    category: transaction.category || 'سایر',
    date: transaction.date || new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
  };

  transactions.unshift(newRecord);
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  return newRecord;
};

export const deleteTransaction = (id) => {
  const transactions = getTransactions();
  const filtered = transactions.filter((t) => t.id !== id);
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(filtered));
  return filtered;
};