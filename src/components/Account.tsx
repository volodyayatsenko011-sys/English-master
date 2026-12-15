import { useState } from 'react';
import { useCloud, signIn, signUp, signOut, sendRecovery, setNewPassword, sync } from '../lib/cloud';
import { Card, Btn, Pill } from './ui';
import { cx, fmtDate } from '../lib/util';

const input = 'min-h-12 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5';

export function AccountCard() {
  const c = useCloud();
  const [mode, setMode] = useState<'in' | 'up' | 'forgot'>('in');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  if (!c.enabled) return null;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setNote(null);
    try { await fn(); } catch (e) { setNote({ ok: false, text: e instanceof Error ? e.message : 'Щось пішло не так.' }); }
    finally { setBusy(false); }
  };

  // ---- Новий пароль після листа відновлення ----
  if (c.recovery && c.user) {
    return (
      <Card>
        <h2 className="text-xl font-bold">Новий пароль</h2>
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">Придумай новий пароль для {c.user.email || 'свого акаунта'}.</p>
        <form onSubmit={e => { e.preventDefault(); run(async () => { await setNewPassword(pass); setPass(''); setNote({ ok: true, text: 'Пароль змінено.' }); }); }} className="space-y-3">
          <input className={input} type="password" autoComplete="new-password" minLength={6} required value={pass} onChange={e => setPass(e.target.value)} placeholder="Новий пароль (від 6 символів)" aria-label="Новий пароль" />
          <Btn type="submit" disabled={busy || pass.length < 6}>Зберегти пароль</Btn>
        </form>
        {note && <Note {...note} />}
      </Card>
    );
  }

  // ---- Користувач увійшов ----
  if (c.user) {
    const tone = c.status === 'ok' ? 'green' : c.status === 'error' ? 'rose' : c.status === 'offline' ? 'amber' : 'slate';
    const label = { idle: 'Очікує', syncing: 'Синхронізація…', ok: 'Синхронізовано', error: 'Помилка', offline: 'Немає інтернету' }[c.status];
    return (
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-bold">Акаунт</h2>
            <p className="truncate text-slate-600 dark:text-slate-300">{c.user.email}</p>
          </div>
          <Pill tone={tone}>{label}</Pill>
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Прогрес автоматично зберігається в хмарі й однаковий на всіх пристроях, де ти увійшов.
          {c.lastSync && <> Остання синхронізація: {fmtDate(c.lastSync)}.</>}
        </p>
        {c.message && <Note ok={c.status !== 'error'} text={c.message} />}
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn kind="soft" disabled={c.status === 'syncing'} onClick={() => sync()}>Синхронізувати зараз</Btn>
          <Btn kind="ghost" onClick={() => signOut()}>Вийти</Btn>
        </div>
      </Card>
    );
  }

  // ---- Вхід / реєстрація ----
  return (
    <Card className="border-violet-300 dark:border-violet-400/30">
      <h2 className="text-xl font-bold">{mode === 'up' ? 'Створити акаунт' : mode === 'forgot' ? 'Відновити пароль' : 'Увійти в акаунт'}</h2>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
        {mode === 'forgot' ? 'Надішлемо на email посилання для зміни пароля.' : 'Щоб прогрес не губився і був однаковий на телефоні й комп\'ютері. Те, що ти вже пройшов на цьому пристрої, збережеться.'}
      </p>
      {mode !== 'forgot' && (
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-white/5" role="tablist">
          {([['in', 'Вхід'], ['up', 'Реєстрація']] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setNote(null); }}
              className={cx('min-h-10 rounded-xl text-sm font-bold', mode === k ? 'bg-white shadow dark:bg-violet-600' : 'text-slate-500')}>{l}</button>
          ))}
        </div>
      )}
      <form className="space-y-3" onSubmit={e => {
        e.preventDefault();
        if (mode === 'in') run(() => signIn(email, pass));
        else if (mode === 'up') run(async () => {
          const now = await signUp(email, pass);
          if (!now) setNote({ ok: true, text: `Ми надіслали лист на ${email}. Відкрий його і натисни посилання — після цього ти автоматично увійдеш.` });
        });
        else run(async () => { await sendRecovery(email); setNote({ ok: true, text: 'Лист надіслано. Відкрий посилання з нього на цьому пристрої.' }); });
      }}>
        <input className={input} type="email" inputMode="email" autoComplete="email" autoCapitalize="off" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" aria-label="Email" />
        {mode !== 'forgot' && (
          <input className={input} type="password" autoComplete={mode === 'up' ? 'new-password' : 'current-password'} minLength={6} required value={pass} onChange={e => setPass(e.target.value)} placeholder={mode === 'up' ? 'Пароль (від 6 символів)' : 'Пароль'} aria-label="Пароль" />
        )}
        <Btn type="submit" className="w-full" disabled={busy || !email || (mode !== 'forgot' && pass.length < 6)}>
          {busy ? 'Зачекай…' : mode === 'in' ? 'Увійти' : mode === 'up' ? 'Створити акаунт' : 'Надіслати лист'}
        </Btn>
      </form>
      {note && <Note {...note} />}
      {c.message && !note && <Note ok text={c.message} />}
      <button className="mt-3 min-h-10 text-sm font-semibold text-violet-700 dark:text-cyan-300" onClick={() => { setMode(mode === 'forgot' ? 'in' : 'forgot'); setNote(null); }}>
        {mode === 'forgot' ? '← Повернутися до входу' : 'Забув пароль?'}
      </button>
    </Card>
  );
}

function Note({ ok, text }: { ok: boolean; text: string }) {
  return <p className={cx('mt-3 rounded-xl p-3 text-sm', ok ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100' : 'bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100')}>{text}</p>;
}

/** Невелике нагадування на головній для тих, хто не увійшов. */
export function SaveProgressBanner() {
  const c = useCloud();
  if (!c.enabled || c.user) return null;
  return (
    <a href="/progress" className="flex items-center justify-between gap-3 rounded-3xl border border-violet-200 bg-white p-4 hover:border-violet-400 dark:border-white/10 dark:bg-[#171717]">
      <span><b>Збережи прогрес в акаунті</b><span className="block text-sm text-slate-500 dark:text-slate-400">Щоб він не губився і був однаковий на всіх пристроях.</span></span>
      <span className="shrink-0 font-bold text-violet-700 dark:text-cyan-300">Увійти →</span>
    </a>
  );
}
