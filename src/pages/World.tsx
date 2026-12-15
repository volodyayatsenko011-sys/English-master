import { useEffect, useState } from 'react';
import { useCloud } from '../lib/cloud';
import { ranked, rankedError, winRate, TITLES, type Board, type BoardRow } from '../lib/ranked';
import { GoldPage, GoldCard, GoldBtn, TierEmblem, TierName } from '../components/RankBadge';
import { cx } from '../lib/util';

type Tab = 'top10' | 'top100' | 'all';
const PAGE = 100;

export function World() {
  const c = useCloud();
  const [board, setBoard] = useState<Board | null>(null);
  const [tab, setTab] = useState<Tab>('top10');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [err, setErr] = useState('');

  const load = () => {
    const limit = tab === 'top10' && !search ? 10 : PAGE;
    const offset = tab === 'all' && !search ? page * PAGE : 0;
    ranked.board(search, limit, offset).then(b => { setBoard(b); setErr(''); }).catch(e => setErr(rankedError(e)));
  };
  useEffect(() => { if (c.user) load(); }, [c.user?.id, tab, page, search]);
  // Рейтинг оновлюється автоматично
  useEffect(() => { if (!c.user) return; const t = setInterval(load, 30000); return () => clearInterval(t); }, [c.user?.id, tab, page, search]);

  if (!c.user) {
    return (
      <GoldPage>
        <Head />
        <GoldCard className="mx-auto mt-6 max-w-xl text-center" glow>
          <p className="text-xl font-extrabold text-[#F5D77A]">Увійди, щоб бачити світовий рейтинг</p>
          <a href="/progress"><GoldBtn className="mt-4">Увійти</GoldBtn></a>
        </GoldCard>
      </GoldPage>
    );
  }

  const top3 = board?.rows.filter(r => r.position <= 3 && !search) ?? [];
  const myPos = board?.me?.position ?? null;

  return (
    <GoldPage>
      <Head />
      {err && <p className="mt-4 rounded-2xl border border-red-400/40 bg-red-500/10 p-3 text-red-200">{err}</p>}

      {/* Три ексклюзивні титули */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[2, 1, 3].map(pos => {
          const r = top3.find(x => x.position === pos) ?? (board && !search ? null : undefined);
          const t = TITLES[pos - 1];
          return (
            <div key={pos} className={cx('rk-shine rounded-3xl border p-5 text-center', pos === 1 ? 'order-first border-[#F5D77A] bg-gradient-to-b from-[#3a2d08] to-[#080808] shadow-[0_0_50px_-10px_rgba(212,175,55,.7)] md:order-none md:-mt-3' : pos === 2 ? 'border-[#E5E7EB]/50 bg-gradient-to-b from-[#2a2a2a] to-[#080808]' : 'border-[#D99A5B]/50 bg-gradient-to-b from-[#2e1d10] to-[#080808]')}>
              <div className="flex justify-center"><TierEmblem tier={8} title={pos} size={pos === 1 ? 92 : 72} /></div>
              <p className="mt-2 text-xs font-black tracking-[.2em]" style={{ color: t.color }}>#{pos} · {t.name}</p>
              {r ? <>
                <p className="mt-1 truncate text-2xl font-black">{r.name}</p>
                <p className="text-lg font-extrabold tabular-nums text-[#F5D77A]">{r.elo} ELO</p>
                <p className="text-xs text-white/55">{r.games} матчів · {winRate(r)}% перемог</p>
              </> : <p className="mt-2 text-white/50">{board ? 'Титул вільний' : '…'}</p>}
            </div>
          );
        })}
      </div>

      {/* Моя позиція */}
      <GoldCard className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#D4AF37]">ТВОЯ ПОЗИЦІЯ</p>
          <p className="text-2xl font-black">{myPos ? `#${myPos} зі ${board?.total}` : 'Ще не в рейтингу'}</p>
          {!myPos && <p className="text-sm text-white/60">Зіграй щонайменше 5 рейтингових матчів, щоб потрапити у світовий рейтинг.</p>}
        </div>
        <a href="/ranked"><GoldBtn>Грати Ranked</GoldBtn></a>
      </GoldCard>

      {/* Таблиця */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {([['top10', 'TOP 10'], ['top100', 'TOP 100'], ['all', 'Повний рейтинг']] as [Tab, string][]).map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); setPage(0); }} className={cx('min-h-11 rounded-full px-4 text-sm font-black', tab === k ? 'bg-[#D4AF37] text-black' : 'border border-[#D4AF37]/30 text-white/80')}>{l}</button>
        ))}
        <form className="flex w-full gap-2 sm:ml-auto sm:w-auto" onSubmit={e => { e.preventDefault(); setSearch(q.trim()); }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Пошук гравця…" aria-label="Пошук гравця" className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#D4AF37]/30 bg-[#171717] px-3 text-base text-white" />
          <GoldBtn type="submit" kind="dark">Знайти</GoldBtn>
          {search && <GoldBtn kind="ghost" onClick={() => { setQ(''); setSearch(''); }}>✕</GoldBtn>}
        </form>
      </div>

      <GoldCard className="mt-4 !p-0 overflow-hidden">
        <div className="grid grid-cols-[3rem_minmax(0,1fr)_5rem] gap-2 border-b border-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] sm:grid-cols-[3.5rem_minmax(0,1fr)_9rem_5rem_5rem_5rem]">
          <span>#</span><span>Гравець</span><span className="hidden sm:block">Ранг</span><span className="text-right">ELO</span><span className="hidden text-right sm:block">Матчі</span><span className="hidden text-right sm:block">Перемоги</span>
        </div>
        {!board ? <p className="p-5 text-white/60">Завантаження…</p> : board.rows.length === 0 ? <p className="p-5 text-white/60">{search ? 'Нікого не знайдено.' : 'Рейтинг поки порожній — стань першим!'}</p> : (
          <ol>{board.rows.map(r => <Row key={r.user_id} r={r} me={r.user_id === c.user!.id} />)}</ol>
        )}
      </GoldCard>
      {tab === 'all' && !search && board && board.total > PAGE && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <GoldBtn kind="dark" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Попередні</GoldBtn>
          <span className="text-sm text-white/60">{page * PAGE + 1}–{Math.min(board.total, (page + 1) * PAGE)} з {board.total}</span>
          <GoldBtn kind="dark" disabled={(page + 1) * PAGE >= board.total} onClick={() => setPage(p => p + 1)}>Наступні →</GoldBtn>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <GoldCard>
          <h2 className="mb-3 text-lg font-extrabold">Історія WORLD CHAMPION</h2>
          {!board?.champions.length ? <p className="text-white/60">Чемпіона ще немає. Перший гравець з 5+ матчами на вершині рейтингу отримає корону.</p> : (
            <ul className="space-y-2">{board.champions.map((ch, i) => (
              <li key={i} className={cx('flex items-center gap-3 rounded-2xl p-2', !ch.until && 'bg-[#D4AF37]/10 ring-1 ring-[#D4AF37]/50')}>
                <TierEmblem tier={8} title={1} size={36} />
                <div className="min-w-0 flex-1"><p className="truncate font-bold">{ch.name} {!ch.until && <span className="text-xs text-[#F5D77A]">· чинний чемпіон</span>}</p>
                  <p className="text-xs text-white/55">{new Date(ch.since).toLocaleDateString('uk-UA')} — {ch.until ? new Date(ch.until).toLocaleDateString('uk-UA') : 'зараз'}{ch.season ? ` · ${ch.season}` : ''}</p></div>
                <span className="text-sm font-bold text-[#F5D77A]">{ch.elo}</span>
              </li>
            ))}</ul>
          )}
        </GoldCard>
        <GoldCard>
          <h2 className="mb-3 text-lg font-extrabold">Архів сезонів</h2>
          {!board?.seasons.length ? <p className="text-white/60">—</p> : (
            <ul className="space-y-3">{board.seasons.map(se => (
              <li key={se.id} className="rounded-2xl bg-[#080808] p-3">
                <div className="flex justify-between"><b>{se.name}</b><span className="text-xs text-white/55">{new Date(se.starts_at).toLocaleDateString('uk-UA')} — {new Date(se.ends_at).toLocaleDateString('uk-UA')}{se.closed ? '' : ' · триває'}</span></div>
                {se.podium?.length ? <ol className="mt-2 space-y-1 text-sm">{se.podium.map(pd => (
                  <li key={pd.position} className="flex justify-between"><span><span style={{ color: TITLES[pd.position - 1]?.color }}>#{pd.position} {pd.title}</span> · {pd.name}</span><span className="text-[#F5D77A]">{pd.elo}</span></li>
                ))}</ol> : <p className="mt-1 text-sm text-white/50">{se.closed ? 'Без учасників' : 'Переможці визначаться наприкінці сезону'}</p>}
              </li>
            ))}</ul>
          )}
        </GoldCard>
      </div>
      <p className="mt-6 text-center text-xs text-white/45">У світовому рейтингу лише реальні гравці з 5+ рейтинговими матчами. AI-боти ніколи не потрапляють у рейтинг. ELO рахується на сервері.</p>
    </GoldPage>
  );
}

function Head() {
  return (
    <div className="text-center">
      <p className="text-sm font-bold tracking-[.25em] text-[#D4AF37]">ENGLISH MASTER</p>
      <h1 className="mt-1 text-4xl font-black sm:text-5xl"><span className="bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] bg-clip-text text-transparent">WORLD RANKING</span></h1>
      <p className="mt-2 text-white/70">Найсильніші гравці світу за рейтингом ELO</p>
    </div>
  );
}

function Row({ r, me }: { r: BoardRow; me: boolean }) {
  const title = r.position <= 3 ? r.position : null;
  return (
    <li className={cx('grid grid-cols-[3rem_minmax(0,1fr)_5rem] items-center gap-2 border-b border-white/5 px-4 py-2.5 last:border-0 sm:grid-cols-[3.5rem_minmax(0,1fr)_9rem_5rem_5rem_5rem]', me && 'bg-[#D4AF37]/12 ring-1 ring-inset ring-[#D4AF37]/60')}>
      <span className={cx('text-lg font-black tabular-nums', title ? 'text-[#F5D77A]' : 'text-white/60')}>{r.position}</span>
      <span className="flex min-w-0 items-center gap-2">
        <TierEmblem tier={r.tier} title={title} size={30} />
        <span className="min-w-0"><span className="block truncate font-bold">{r.name}{me && <span className="text-[#F5D77A]"> (ти)</span>}</span>
          <span className="block text-[11px] sm:hidden"><TierName tier={r.tier} title={title} /> · {r.games} м · {winRate(r)}%</span></span>
      </span>
      <span className="hidden text-xs sm:block"><TierName tier={r.tier} title={title} /></span>
      <span className="text-right font-black tabular-nums text-[#F5D77A]">{r.elo}</span>
      <span className="hidden text-right tabular-nums text-white/70 sm:block">{r.games}</span>
      <span className="hidden text-right tabular-nums text-white/70 sm:block">{winRate(r)}%</span>
    </li>
  );
}
