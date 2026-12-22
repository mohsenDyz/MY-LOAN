import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import {
  Users,
  PlusCircle,
  LogIn,
  Copy,
  CheckCircle2,
  ArrowRight,
  Check,
} from 'lucide-react';
import { ExpressiveButton, ExpressiveShapeBadge } from './m3/ExpressiveUI';

export default function FamilySetup({ onFamilyConnected }) {
  const [mode, setMode] = useState('choose');
  const [familyName, setFamilyName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [createdFamily, setCreatedFamily] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const generateInviteCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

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

      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .insert([{ name: familyName.trim(), invite_code: inviteCode }])
        .select()
        .single();

      if (familyError) throw familyError;

      const { data: memberData, error: memberError } = await supabase
        .from('family_members')
        .insert([{ family_id: familyData.id, user_name: memberName.trim() }])
        .select()
        .single();

      if (memberError) throw memberError;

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

      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .select('*')
        .eq('invite_code', code)
        .single();

      if (familyError || !familyData) {
        throw new Error('خانواده‌ای با این کد دعوت یافت نشد.');
      }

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
    <div className="bg-m3-surface-container border border-m3-outline-variant/30 p-5 rounded-[30px] space-y-4 text-right">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-m3-outline-variant/40">
        <div className="flex items-center gap-3">
          <ExpressiveShapeBadge shape="clover" tone="primary" size={40}>
            <Users size={18} />
          </ExpressiveShapeBadge>
          <div>
            <h3 className="text-sm font-extrabold text-m3-on-surface">
              اتصال اعضای خانواده
            </h3>
            <p className="text-[11px] text-m3-on-surface-variant">
              همگام‌سازی دخل و خرج گروهی
            </p>
          </div>
        </div>

        {mode !== 'choose' && !createdFamily && (
          <ExpressiveButton
            variant="surface"
            size="xs"
            onClick={() => {
              setMode('choose');
              setErrorMsg('');
            }}
          >
            <span>بازگشت</span>
            <ArrowRight size={13} />
          </ExpressiveButton>
        )}
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-m3-error-container text-m3-on-error-container rounded-[20px] text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {mode === 'choose' && (
        <div className="space-y-3 pt-1">
          <p className="text-xs text-m3-on-surface-variant text-center leading-relaxed">
            برای اشتراک‌گذاری دخل و خرج و هماهنگی مالی با اعضای خانواده، یکی از گزینه‌ها را انتخاب کنید:
          </p>

          <ExpressiveButton
            variant="filled"
            size="md"
            onClick={() => setMode('create')}
            className="w-full"
          >
            <PlusCircle size={17} />
            <span>ایجاد گروه خانواده جدید</span>
          </ExpressiveButton>

          <ExpressiveButton
            variant="secondary"
            size="md"
            onClick={() => setMode('join')}
            className="w-full"
          >
            <LogIn size={17} />
            <span>پیوستن به خانواده با کد دعوت</span>
          </ExpressiveButton>
        </div>
      )}

      {mode === 'create' && !createdFamily && (
        <form onSubmit={handleCreateFamily} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              نام شما در خانواده
            </label>
            <input
              type="text"
              placeholder="مثلاً: علی (پدر)، مریم..."
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              className="m3-field w-full p-3.5 text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              نام گروه خانواده
            </label>
            <input
              type="text"
              placeholder="مثلاً: خانواده احمدی"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              className="m3-field w-full p-3.5 text-xs"
              required
            />
          </div>

          <ExpressiveButton
            type="submit"
            variant="filled"
            size="md"
            disabled={loading}
            className="w-full mt-1"
          >
            {loading ? 'در حال ثبت...' : 'ساخت خانواده و دریافت کد دعوت'}
          </ExpressiveButton>
        </form>
      )}

      {createdFamily && (
        <div className="text-center space-y-4 py-2">
          <ExpressiveShapeBadge
            shape="scallop"
            tone="secondary"
            size={56}
            className="mx-auto"
          >
            <CheckCircle2 size={26} />
          </ExpressiveShapeBadge>

          <div>
            <h4 className="text-sm font-extrabold text-m3-on-surface">
              گروه «{createdFamily.familyName}» ساخته شد!
            </h4>
            <p className="text-xs text-m3-on-surface-variant mt-1">
              این کد دعوت را ارسال کنید تا سایر اعضا ملحق شوند:
            </p>
          </div>

          <div className="bg-m3-surface-low p-4 rounded-[22px] flex items-center justify-between gap-2">
            <span
              className="text-xl font-mono font-black text-m3-primary tracking-widest flex-1 text-center"
              dir="ltr"
            >
              {createdFamily.inviteCode}
            </span>
            <ExpressiveButton
              variant={copied ? 'secondary' : 'tonal'}
              size="xs"
              onClick={copyCode}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'کپی شد' : 'کپی'}</span>
            </ExpressiveButton>
          </div>

          <ExpressiveButton
            variant="secondaryFilled"
            size="md"
            onClick={() => onFamilyConnected(createdFamily)}
            className="w-full"
          >
            ورود به داشبورد خانواده
          </ExpressiveButton>
        </div>
      )}

      {mode === 'join' && (
        <form onSubmit={handleJoinFamily} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              نام شما
            </label>
            <input
              type="text"
              placeholder="مثلاً: سارا، رضا..."
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              className="m3-field w-full p-3.5 text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              کد دعوت ۶ رقمی خانواده
            </label>
            <input
              type="text"
              placeholder="مثلاً: X7Y8Z9"
              value={inviteCodeInput}
              onChange={(e) => setInviteCodeInput(e.target.value)}
              className="m3-field w-full p-3.5 text-sm uppercase font-mono font-black tracking-widest text-center"
              dir="ltr"
              maxLength={6}
              required
            />
          </div>

          <ExpressiveButton
            type="submit"
            variant="secondaryFilled"
            size="md"
            disabled={loading}
            className="w-full mt-1"
          >
            {loading ? 'در حال اتصال...' : 'اتصال به خانواده'}
          </ExpressiveButton>
        </form>
      )}
    </div>
  );
}