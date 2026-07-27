const STORAGE_KEY = 'user_loans_data';

export const getLoans = () => {
  const data = localStorage.getItem(STORAGE_KEY);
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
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

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLoans));
  return updatedLoans;
};