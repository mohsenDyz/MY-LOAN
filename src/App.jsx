import React, { useState, useEffect } from 'react';
import Features from './components/Features';
import { 
  auth, db, googleProvider, signInWithPopup, 
  createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  signOut, onAuthStateChanged 
} from './firebase';

import { 
  collection, addDoc, query, where, onSnapshot, 
  deleteDoc, updateDoc, doc, serverTimestamp 
} from 'firebase/firestore';

import AuthForm from './components/AuthForm';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Profile from './components/Profile';
import SavingsBoxes from './components/SavingsBoxes';
import AddLoanForm from './components/AddLoanForm';
import LoanList from './components/LoanList';
import { numberToPersianWords } from './utils/numberToWords';

import { ShoppingCart, TrendingUp, Plus, ChevronDown } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [error, setError] = useState('');

  // Form State
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Main Finance Data
  const [balance, setBalance] = useState(-25000);
  const [loans, setLoans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [members, setMembers] = useState([]);

  // Transaction Modal State
  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('خوراک');
  const [txTitle, setTxTitle] = useState('');

  // Loans Form State
  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [installments, setInstallments] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [payDay, setPayDay] = useState('');
  const [note, setNote] = useState('');

  const [showAddLoanModal, setShowAddLoanModal] = useState(false);

  // Listen to Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setError('');
    });
    return () => unsubscribe();
  }, []);

  // Listen to Firestore
  useEffect(() => {
    if (!user) return;

    const qLoans = query(collection(db, "loans"), where("userId", "==", user.uid));
    const unsubLoans = onSnapshot(qLoans, (s) => setLoans(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    const qTx = query(collection(db, "transactions"), where("userId", "==", user.uid));
    const unsubTx = onSnapshot(qTx, (s) => setTransactions(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    const qBoxes = query(collection(db, "boxes"), where("userId", "==", user.uid));
    const unsubBoxes = onSnapshot(qBoxes, (s) => setBoxes(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    const qMembers = query(collection(db, "members"), where("userId", "==", user.uid));
    const unsubMembers = onSnapshot(qMembers, (s) => setMembers(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    return () => { unsubLoans(); unsubTx(); unsubBoxes(); unsubMembers(); };
  }, [user]);

  // Compute Balance
  useEffect(() => {
    let computed = 0;
    transactions.forEach(t => {
      if (t.type === 'income') computed += Number(t.amount || 0);
      else computed -= Number(t.amount || 0);
    });
    boxes.forEach(b => {
      computed -= Number(b.current || 0);
    });
    
    if (transactions.length > 0) {
      setBalance(computed);
    }
  }, [transactions, boxes]);

  // Auth Operations
  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isSignUp) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (err) { setError('خطا در احراز هویت.'); }
  };

  const handleGoogleSignIn = async () => {
    try { await signInWithPopup(auth, googleProvider); } 
    catch (err) { setError('خطا در ورود گوگل.'); }
  };

  // Add Transaction
  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!txAmount || !txTitle) return;
    await addDoc(collection(db, "transactions"), {
      title: txTitle,
      amount: Number(txAmount),
      type: txType,
      category: txCategory,
      userId: user.uid,
      createdAt: serverTimestamp()
    });
    setTxAmount('');
    setTxTitle('');
    setShowTxModal(false);
  };

  if (!user) {
    return (
      <AuthForm 
        isSignUp={isSignUp} 
        setIsSignUp={setIsSignUp} 
        email={email} 
        setEmail={setEmail} 
        password={password} 
        setPassword={setPassword} 
        handleAuth={handleAuth} 
        handleGoogleSignIn={handleGoogleSignIn} 
        error={error} 
        setError={setError} 
      />
    );
  }

  const boxesTotal = boxes.reduce((acc, c) => acc + (c.current || 0), 0);
  const totalAssets = balance + boxesTotal;

  return (



    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans" dir="rtl">
      {/* هدر بالای صفحه */}
      <div className="p-4 pb-0 max-w-md mx-auto">
        <Header userEmail={user.email} setActiveTab={setActiveTab} />
      </div>

      <main className="max-w-md mx-auto">
        {/* ==================== 1. صفحه داشبورد ==================== */}
        {activeTab === 'dashboard' && (
          <DashboardView 
            balance={balance}
            totalAssets={totalAssets}
            transactions={transactions}
            onOpenModal={() => setShowTxModal(true)}
          />
        )}

    {activeTab === 'features' && (
  <div className="p-4">
    <Features setActiveTab={setActiveTab} />
  </div>
)}
        {/* ==================== 2. صفحه وام‌ها ==================== */}
        {/* ==================== 2. صفحه وام‌ها ==================== */}
{activeTab === 'loans' && (
  <div className="p-4 space-y-6 pb-24">
    {/* لیست وام‌ها + دکمه شناور وام جدید */}
    <LoanList 
      loans={loans} 
      handleDeleteLoan={id => deleteDoc(doc(db, "loans", id))} 
      handleToggleInstallment={async (id, val) => await updateDoc(doc(db, "loans", id), { paidInstallments: val })} 
      onOpenAddModal={() => setShowAddLoanModal(true)}
    />

    {/* کشو / مدال افزودن وام جدید (اسکرین‌شات ۲) */}
    <AddLoanForm 
      isOpen={showAddLoanModal}
      onClose={() => setShowAddLoanModal(false)}
      title={title} setTitle={setTitle} 
      totalAmount={totalAmount} setTotalAmount={setTotalAmount} 
      installments={installments} setInstallments={setInstallments} 
      payDay={payDay} setPayDay={setPayDay} 
      note={note} setNote={setNote} 
      handleAddLoan={async (e) => {
        e.preventDefault();
        if (!title || !totalAmount || !installments) return;
        await addDoc(collection(db, "loans"), {
          title,
          totalAmount: Number(totalAmount),
          installments: Number(installments),
          monthlyAmount: Math.round(Number(totalAmount) / Number(installments)),
          paidInstallments: 0,
          payDay: payDay ? Number(payDay) : null,
          note: note || '',
          userId: user.uid
        });
        setTitle(''); setTotalAmount(''); setInstallments(''); setPayDay(''); setNote('');
        
        // بستن مدال بعد از ثبت موفق
        setShowAddLoanModal(false);
      }} 
    />
  </div>
)}

        {/* ==================== 3. صفحه صندوق‌های پس‌انداز ==================== */}
        {activeTab === 'savings' && (
          <div className="p-4 pb-24">
            <SavingsBoxes 
              boxes={boxes} 
              balance={balance} 
              handleAddBox={async (t, g) => await addDoc(collection(db, "boxes"), { title: t, goal: g, current: 0, userId: user.uid })} 
              handleTransferBox={async (id, type, amt) => {
                const b = boxes.find(x => x.id === id);
                if (!b) return;
                const newC = type === 'deposit' ? (b.current || 0) + amt : Math.max(0, (b.current || 0) - amt);
                await updateDoc(doc(db, "boxes", id), { current: newC });
              }} 
              handleDeleteBox={async (b) => await deleteDoc(doc(db, "boxes", b.id))} 
            />
          </div>
        )}

        {/* ==================== 4. صفحه پروفایل ==================== */}
        {activeTab === 'profile' && (
          <div className="p-4 pb-24">
            <Profile 
              userEmail={user.email} 
              handleLogout={() => signOut(auth)} 
              familyCode="FAM-88219" 
              members={members} 
              handleAddMember={async (n, inc) => await addDoc(collection(db, "members"), { name: n, income: inc, userId: user.uid })} 
              handleDeleteMember={async (id) => await deleteDoc(doc(db, "members", id))} 
              handleJoinFamily={(code) => alert(`کد ${code} ثبت شد.`)} 
            />
          </div>
        )}
      </main>

      {/* مدال ثبت تراکنش جدید */}
      {showTxModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-2xl max-w-sm w-full space-y-4">
            <h3 className="font-bold text-slate-100 text-sm">ثبت تراکنش جدید</h3>
            <form onSubmit={handleAddTransaction} className="space-y-3">
              <input 
                type="text" 
                placeholder="عنوان تراکنش" 
                value={txTitle} 
                onChange={e => setTxTitle(e.target.value)} 
                className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white" 
                required 
              />
              <div>
                <input 
                  type="number" 
                  placeholder="مبلغ (تومان)" 
                  value={txAmount} 
                  onChange={e => setTxAmount(e.target.value)} 
                  className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white text-left font-mono" 
                  dir="ltr" 
                  required 
                />
                {txAmount && <p className="text-[11px] text-blue-400 mt-1">{numberToPersianWords(Number(txAmount))}</p>}
              </div>
              <div className="flex gap-2">
                <select value={txType} onChange={e => setTxType(e.target.value)} className="flex-1 bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white">
                  <option value="expense">هزینه</option>
                  <option value="income">درآمد</option>
                </select>
                <select value={txCategory} onChange={e => setTxCategory(e.target.value)} className="flex-1 bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white">
                  <option value="خوراک">خوراک</option>
                  <option value="قبوض">قبوض</option>
                  <option value="حقوق">حقوق</option>
                  <option value="اقساط">اقساط</option>
                  <option value="سایر">سایر</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white text-xs py-2.5 rounded-xl font-bold">ثبت</button>
                <button type="button" onClick={() => setShowTxModal(false)} className="flex-1 bg-slate-700 text-slate-300 text-xs py-2.5 rounded-xl">انصراف</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* نوار ابزار پایینی */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

{/* ==================== کامپوننت داخلی داشبورد با Bottom Sheet کامل ==================== */}
function DashboardView({ balance, totalAssets, transactions, onOpenModal }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="relative min-h-[calc(100vh-100px)] overflow-hidden">
      
      {/* ۱. کارت بالای صفحه (موجودی) */}
      <div className={`pt-4 pb-4 px-5 text-center space-y-3 transition-all duration-300 ${isExpanded ? 'opacity-20 blur-[1px]' : 'opacity-100'}`}>
        <p className="text-[13px] text-[#3b82f6] font-medium tracking-wide">
          موجودی قابل خرج اصلی
        </p>

        <div className="flex items-center justify-center gap-2" dir="ltr">
          <span className="text-4xl font-extrabold text-white tracking-tight">
            {balance < 0 ? `${Math.abs(balance).toLocaleString('fa-IR')}-` : balance.toLocaleString('fa-IR')}
          </span>
          <span className="text-sm text-slate-400 font-normal">تومان</span>
        </div>

        <div>
          <p className="text-[12px] text-slate-400">
            کل دارایی (موجودی + صندوق‌ها):{' '}
            <span className="text-[#10b981] font-medium dir-ltr inline-block mr-1">
              {totalAssets < 0 ? `${Math.abs(totalAssets).toLocaleString('fa-IR')}-` : totalAssets.toLocaleString('fa-IR')} تومان
            </span>
          </p>
        </div>

        <div className="pt-2">
          <div className="flex items-center gap-2">
            <button 
              onClick={onOpenModal}
              className="flex-1 bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] text-[#60a5fa] py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm transition active:scale-[0.98]"
            >
              <Plus size={20} className="text-[#3b82f6]" />
              <span>دخل و خرج</span>
            </button>
            
            <button 
              onClick={onOpenModal}
              className="bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] p-3.5 rounded-2xl text-[#60a5fa] transition active:scale-[0.98]"
            >
              <ChevronDown size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* ۲. شیت کشویی اصلی (Bottom Sheet) */}
      <div 
        className={`fixed left-0 right-0 max-w-md mx-auto bg-[#131927] border-t border-[#1f293d] rounded-t-[32px] p-5 pt-2 shadow-2xl transition-all duration-300 ease-in-out z-30 flex flex-col ${
          isExpanded ? 'top-[75px] bottom-[64px]' : 'bottom-[64px] h-[52vh]'
        }`}
      >
        {/* دستگیره بالای شیت (با کلیک روی دستگیره باز و بسته می‌شود) */}
        <div 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-2.5 cursor-pointer flex justify-center items-center group"
        >
          <div className="w-12 h-1.5 bg-[#27354e] group-hover:bg-blue-500 rounded-full transition" />
        </div>

        <div className="flex items-center justify-between pr-1 mb-3">
          <h3 className="text-sm font-bold text-slate-200">
            تراکنش‌های اخیر
          </h3>
          {isExpanded && (
            <button 
              onClick={() => setIsExpanded(false)}
              className="text-xs text-blue-400 font-medium px-2 py-1 rounded-lg bg-blue-500/10"
            >
              بستن
            </button>
          )}
        </div>

        {/* لیست تراکنش‌ها */}
        <div className="space-y-3 overflow-y-auto flex-1 pb-4">
          {transactions.length === 0 ? (
            <>
              <div className="bg-[#182032] border border-[#232f48] p-3.5 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#2b1724] border border-[#4a1d2e] flex items-center justify-center text-[#f87171]">
                    <ShoppingCart size={18} />
                  </div>
                  <span className="text-xs font-medium text-slate-200">خرید ماست (خوراک)</span>
                </div>
                
                <div className="bg-[#3b1825] border border-[#5c2032] px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-bold text-[#f87171]" dir="ltr">
                    ۲۵,۰۰۰- تومان
                  </span>
                </div>
              </div>

              <div className="bg-[#182032] border border-[#232f48] p-3.5 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#122c27] border border-[#18473c] flex items-center justify-center text-[#34d399]">
                    <TrendingUp size={18} />
                  </div>
                  <span className="text-xs font-medium text-slate-200">واریز یارانه معیشتی</span>
                </div>
                
                <div className="bg-[#0e352b] border border-[#145242] px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-bold text-[#34d399]" dir="ltr">
                    +۸۵,۰۰۰ تومان
                  </span>
                </div>
              </div>
            </>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="bg-[#182032] border border-[#232f48] p-3.5 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    tx.type === 'income' 
                      ? 'bg-[#122c27] border border-[#18473c] text-[#34d399]' 
                      : 'bg-[#2b1724] border border-[#4a1d2e] text-[#f87171]'
                  }`}>
                    {tx.type === 'income' ? <TrendingUp size={18} /> : <ShoppingCart size={18} />}
                  </div>
                  <span className="text-xs font-medium text-slate-200">{tx.title} ({tx.category})</span>
                </div>
                
                <div className={`px-3 py-1.5 rounded-xl border ${
                  tx.type === 'income'
                    ? 'bg-[#0e352b] border-[#145242] text-[#34d399]'
                    : 'bg-[#3b1825] border-[#5c2032] text-[#f87171]'
                }`}>
                  <span className="text-xs font-bold" dir="ltr">
                    {tx.type === 'income' ? '+' : ''}{tx.amount?.toLocaleString('fa-IR')} تومان
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}