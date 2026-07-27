import React from 'react';

export default function Navbar({ activeTab, setActiveTab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg max-w-md mx-auto z-50">
      <div className="flex justify-around items-center h-14 dir-rtl">
        {/* دکمه داشبورد */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center text-xs font-bold transition ${
            activeTab === 'dashboard' ? 'text-indigo-600' : 'text-gray-400'
          }`}
        >
          <span className="text-base">📊</span>
          <span>اقساط من</span>
        </button>

        {/* دکمه افزودن وام */}
        <button
          onClick={() => setActiveTab('add')}
          className={`flex flex-col items-center text-xs font-bold transition ${
            activeTab === 'add' ? 'text-indigo-600' : 'text-gray-400'
          }`}
        >
          <span className="text-base">➕</span>
          <span>افزودن وام</span>
        </button>
      </div>
    </nav>
  );
}