import React, { useState } from 'react';
import {
  Users,
  LogOut,
  Copy,
  Check,
  ShieldCheck,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { ExpressiveButton, ExpressiveShapeBadge } from './m3/ExpressiveUI';

export default function Profile({
  userEmail,
  handleLogout,
  familyCode,
  members = [],
  handleAddMember,
  handleDeleteMember,
  handleJoinFamily,
}) {
  const [copied, setCopied] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberIncome, setMemberIncome] = useState('');

  const copyCode = () => {
    navigator.clipboard.writeText(familyCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submitMember = (e) => {
    e.preventDefault();
    if (!memberName) return;
    handleAddMember(memberName, Number(memberIncome || 0));
    setMemberName('');
    setMemberIncome('');
  };

  const submitJoin = (e) => {
    e.preventDefault();
    if (!joinCodeInput) return;
    handleJoinFamily(joinCodeInput);
    setJoinCodeInput('');
  };

  return (
    <div className="space-y-5 pb-12 text-right">
      {/* ۱. کارت حساب کاربری */}
      <section className="m3-hero-surface p-5 rounded-[30px] border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]">
        <div className="flex justify-between items-center gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ExpressiveShapeBadge shape="scallop" tone="primary" size={52}>
              <span className="text-lg font-black">
                {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
              </span>
            </ExpressiveShapeBadge>
            <div className="min-w-0">
              <h3 className="font-extrabold text-m3-on-surface text-sm truncate" dir="ltr">
                {userEmail}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-m3-secondary mt-1">
                <ShieldCheck size={13} /> حساب فعال (رئیس خانواده)
              </span>
            </div>
          </div>

          <ExpressiveButton
            variant="error"
            size="xs"
            onClick={handleLogout}
            className="shrink-0"
          >
            <LogOut size={13} />
            <span>خروج</span>
          </ExpressiveButton>
        </div>
      </section>

      {/* ۲. سیستم همگام‌سازی خانواده */}
      <section className="bg-m3-surface-container p-5 rounded-[30px] border border-m3-outline-variant/30 space-y-4">
        <div className="flex items-center gap-3">
          <ExpressiveShapeBadge shape="clover" tone="primary" size={42}>
            <Users size={19} />
          </ExpressiveShapeBadge>
          <div>
            <h4 className="font-extrabold text-sm text-m3-on-surface">
              کد اختصاصی خانواده شما
            </h4>
            <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
              این کد را برای اعضای خانواده ارسال کنید تا متصل شوند.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-m3-surface-low p-3 rounded-[22px]">
          <span
            className="font-mono text-lg font-black tracking-widest text-m3-primary flex-1 text-center"
            dir="ltr"
          >
            {familyCode || 'FAM-10293'}
          </span>
          <ExpressiveButton
            variant={copied ? 'secondary' : 'tonal'}
            size="xs"
            onClick={copyCode}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'کپی شد' : 'کپی کد'}</span>
          </ExpressiveButton>
        </div>

        <div className="pt-3 border-t border-m3-outline-variant/40">
          <form onSubmit={submitJoin} className="flex gap-2">
            <input
              type="text"
              placeholder="کد خانواده دیگر (مثلاً FAM-8821)"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              className="m3-field px-3.5 py-2.5 text-xs flex-1 text-center font-mono"
              dir="ltr"
            />
            <ExpressiveButton type="submit" variant="surface" size="sm">
              پیوند
            </ExpressiveButton>
          </form>
        </div>
      </section>

      {/* ۳. مدیریت اعضای خانواده */}
      <section className="bg-m3-surface-container p-5 rounded-[30px] border border-m3-outline-variant/30 space-y-4">
        <div className="flex items-center gap-3">
          <ExpressiveShapeBadge shape="arch" tone="secondary" size={42}>
            <UserPlus size={19} />
          </ExpressiveShapeBadge>
          <div>
            <h4 className="font-extrabold text-sm text-m3-on-surface">
              اعضای خانواده و درآمدها
            </h4>
            <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
              ثبت اعضا و برآورد درآمد ماهانه خانواده
            </p>
          </div>
        </div>

        <form onSubmit={submitMember} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="نام عضو (مثلاً همسر، فرزند)"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              className="m3-field px-3.5 py-3 text-xs"
              required
            />
            <input
              type="number"
              placeholder="درآمد ماهانه (اختیاری)"
              value={memberIncome}
              onChange={(e) => setMemberIncome(e.target.value)}
              className="m3-field px-3.5 py-3 text-xs text-left m3-num font-bold"
              dir="ltr"
            />
          </div>
          <ExpressiveButton
            type="submit"
            variant="secondaryFilled"
            size="sm"
            className="w-full"
          >
            <UserPlus size={15} />
            <span>افزودن عضو جدید</span>
          </ExpressiveButton>
        </form>

        {members.length > 0 && (
          <div className="m3-list-group pt-1">
            {members.map((m) => (
              <div
                key={m.id}
                className="m3-list-item bg-m3-surface-high px-4 py-3 flex justify-between items-center text-xs"
              >
                <div>
                  <span className="font-extrabold text-m3-on-surface block">
                    {m.name}
                  </span>
                  <span className="text-m3-on-surface-variant block text-[11px] mt-0.5 m3-num">
                    درآمد:{' '}
                    {m.income
                      ? `${Number(m.income).toLocaleString('fa-IR')} تومان`
                      : 'بدون درآمد ثبت‌شده'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMember(m.id)}
                  aria-label="حذف عضو"
                  className="w-8 h-8 rounded-full bg-m3-surface-container hover:bg-m3-error-container text-m3-on-surface-variant hover:text-m3-on-error-container flex items-center justify-center transition cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}