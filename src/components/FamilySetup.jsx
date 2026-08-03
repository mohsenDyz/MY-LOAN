import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Users, PlusCircle, LogIn, Copy, CheckCircle2, ArrowRight } from 'lucide-react';

export default function FamilySetup({ onFamilyConnected }) {
  const [mode, setMode] = useState('choose'); // 'choose' | 'create' | 'join'
  const [familyName, setFamilyName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [createdFamily, setCreatedFamily] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // تولید کد ۶ رقمی یکتا
  const generateInviteCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  // ۱. ایجاد خانواده جدید در Supabase
  const handleCreateFamily = async (e) => {
    e.preventDefault();
    if (!familyName.trim() || !memberName.trim()) {
      setErrorMsg('لطفاً تمامی فیلدها را پر کنید.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const inviteCode = generateInviteCode();

      // ساخت رکورد خانواده
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .insert([{ name: familyName.trim(), invite_code: inviteCode }])
        .select()
        .single();

      if (familyError) throw familyError;

      // اضافه کردن کاربر به عنوان عضو/مدیر خانواده
      const { data: memberData, error: memberError } = await supabase
        .from('family_members')
        .insert([{ family_id: familyData.id, user_name: memberName.trim() }])
        .select()
        .single();

      if (memberError) throw memberError;

      // ثبت دسته‌بندی‌های پیش‌فرض برای این خانواده جدید
      const defaultCats = [
        { family_id: familyData.id, name: 'خوراکی و سوپرمارکت', type: 'expense' },
        { family_id: familyData.id, name: 'اجاره و مسکن', type: 'expense' },
        { family_id: familyData.id, name: 'حمل و نقل', type: 'expense' },
        { family_id: familyData.id, name: 'حقوق و درآمد', type: 'income' },
      ];
      await supabase.from('categories').insert(defaultCats);

      const sessionInfo = {
        familyId: familyData.id,
        familyName: familyData.name,
        inviteCode: familyData.invite_code,
        memberId: memberData.id,
        memberName: memberData.user_name,
      };

      localStorage.setItem('alive_family_session', JSON.stringify(sessionInfo));
      setCreatedFamily(sessionInfo);
    } catch (err) {
      setErrorMsg('خطا در ساخت خانواده: ' + (err.message || 'مشکلی پیش آمد'));
    } finally {
      setLoading(false);
    }
  };

  // ۲. پیوستن به خانواده موجود با کد دعوت
  const handleJoinFamily = async (e) => {
    e.preventDefault();
    if (!inviteCodeInput.trim() || !memberName.trim()) {
      setErrorMsg('لطفاً نام خود و کد دعوت را وارد کنید.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const code = inviteCodeInput.trim().toUpperCase();

      // پیدا کردن خانواده با کد دعوت
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .select('*')
        .eq('invite_code', code)
        .single();

      if (familyError || !familyData) {
        throw new Error('خانواده‌ای با این کد دعوت یافت نشد.');
      }

      // ثبت کاربر جدید در این خانواده
      const { data: memberData, error: memberError } = await supabase
        .from('family_members')
        .insert([{ family_id: familyData.id, user_name: memberName.trim() }])
        .select()
        .single();

      if (memberError) throw memberError;

      const sessionInfo = {
        familyId: familyData.id,
        familyName: familyData.name,
        inviteCode: familyData.invite_code,
        memberId: memberData.id,
        memberName: memberData.user_name,
      };

      localStorage.setItem('alive_family_session', JSON.stringify(sessionInfo));
      onFamilyConnected(sessionInfo);
    } catch (err) {
      setErrorMsg(err.message || 'خطا در اتصال به خانواده');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    if (createdFamily?.inviteCode) {
      navigator.clipboard.writeText(createdFamily.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-3xl space-y-4 max-w-md mx-auto text-white">
      
      {/* هدر */}
      <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
        <div className="flex items-center gap-2">
          <Users className="text-blue-400" size={20} />
          <h3 className="text-sm font-bold">اتصال اعضای خانواده</h3>
        </div>
        {mode !== 'choose' && !createdFamily && (
          <button 
            onClick={() => { setMode('choose'); setErrorMsg(''); }}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
          >
            <span>بازگشت</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs">
          {errorMsg}
        </div>
      )}

      {/* حالت انتخاب اولیه */}
      {mode === 'choose' && (
        <div className="space-y-3 pt-2">
          <p className="text-xs text-slate-400 text-center leading-relaxed">
            برای اشتراک‌گذاری دخل و خرج و هماهنگی مالی با اعضای خانواده، یکی از گزینه‌ها را انتخاب کنید:
          </p>

          <button
            onClick={() => setMode('create')}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3.5 px-4 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <PlusCircle size={16} />
            <span>ایجاد گروه خانواده جدید</span>
          </button>

          <button
            onClick={() => setMode('join')}
            className="w-full bg-[#182032] hover:bg-[#232f48] border border-[#232f48] py-3.5 px-4 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 text-slate-200"
          >
            <LogIn size={16} className="text-emerald-400" />
            <span>پیوستن به خانواده با کد دعوت</span>
          </button>
        </div>
      )}

      {/* فرم ایجاد خانواده */}
      {mode === 'create' && !createdFamily && (
        <form onSubmit={handleCreateFamily} className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">نام شما در خانواده</label>
            <input 
              type="text" 
              placeholder="مثلاً: علی (پدر)، مریم..." 
              value={memberName}
              onChange={e => setMemberName(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">نام گروه خانواده</label>
            <input 
              type="text" 
              placeholder="مثلاً: خانواده احمدی" 
              value={familyName}
              onChange={e => setFamilyName(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white outline-none"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl text-xs font-bold transition mt-2 disabled:opacity-50"
          >
            {loading ? 'در حال ثبت...' : 'ساخت خانواده و دریافت کد دعوت'}
          </button>
        </form>
      )}

      {/* نمایش کد دعوت ساخته شده */}
      {createdFamily && (
        <div className="text-center space-y-4 py-2">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle2 size={24} />
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">گروه «{createdFamily.familyName}» ساخته شد!</h4>
            <p className="text-xs text-slate-400 mt-1">این کد دعوت را ارسال کنید تا سایر اعضا ملحق شوند:</p>
          </div>

          <div className="bg-[#182032] border border-dashed border-blue-500/40 p-4 rounded-2xl flex items-center justify-between">
            <span className="text-xl font-mono font-bold text-blue-400 tracking-widest">{createdFamily.inviteCode}</span>
            <button 
              onClick={copyCode}
              className="flex items-center gap-1 text-xs bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 px-3 py-1.5 rounded-xl border border-blue-500/30 transition"
            >
              <Copy size={14} />
              <span>{copied ? 'کپی شد' : 'کپی'}</span>
            </button>
          </div>

          <button 
            onClick={() => onFamilyConnected(createdFamily)}
            className="w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl text-xs font-bold transition text-white"
          >
            ورود به داشبورد خانواده
          </button>
        </div>
      )}

      {/* فرم پیوستن با کد دعوت */}
      {mode === 'join' && (
        <form onSubmit={handleJoinFamily} className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">نام شما</label>
            <input 
              type="text" 
              placeholder="مثلاً: سارا، رضا..." 
              value={memberName}
              onChange={e => setMemberName(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">کد دعوت ۶ رقمی خانواده</label>
            <input 
              type="text" 
              placeholder="مثلاً: X7Y8Z9" 
              value={inviteCodeInput}
              onChange={e => setInviteCodeInput(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white uppercase font-mono tracking-widest text-center outline-none"
              maxLength={6}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl text-xs font-bold transition mt-2 disabled:opacity-50"
          >
            {loading ? 'در حال اتصال...' : 'اتصال به خانواده'}
          </button>
        </form>
      )}

    </div>
  );
}