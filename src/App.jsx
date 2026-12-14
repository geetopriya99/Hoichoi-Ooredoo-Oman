import { useMemo } from 'react';
import { useSheet } from './lib/api';
import { computeStats, computeWeeks } from './lib/stats';
import Nav, { Lockup } from './components/Nav';
import Hero from './components/Hero';
import Accesses from './components/Accesses';
import Weekly from './components/Weekly';
import Titles from './components/Titles';
import { Flyers } from './components/HubSections';

export default function App() {
  const access = useSheet('access');
  const titles = useSheet('titles');
  const hub = useSheet('hub');
  const creatives = useSheet('creatives');

  const stats = useMemo(() => (access.data ? computeStats(access.data.days) : null), [access.data]);
  const weeks = useMemo(() => (access.data ? computeWeeks(access.data.days, hub.data?.bulk) : []), [access.data, hub.data]);
  const refresh = () => { access.reload(true); titles.reload(true); hub.reload(true); creatives.reload(true); };
  const error = access.error || titles.error;

  return (
    <>
      <Nav syncedAt={access.data?.fetchedAt} onRefresh={refresh} loading={access.loading || titles.loading} />
      {error && <div className="mx-auto mt-4 max-w-7xl px-5 md:px-10"><div className="rounded-md border border-red/20 bg-[#fdecee] px-4 py-3 text-sm text-red">Couldn't reach Google Sheets: {error}</div></div>}
      <main>
        <Hero stats={stats} loading={access.loading} />
        <Accesses data={access.data} stats={stats} />
        {weeks.length > 0 && <Weekly weeks={weeks} connected={hub.data?.connected} />}
        <Titles data={titles.data} />
        <Flyers data={creatives.data} />
      </main>
      <footer className="mt-10 border-t border-hair">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-10 md:flex-row md:items-center md:px-10">
          <Lockup />
          <div className="font-mono text-[10px] uppercase tracking-[.14em] text-[#999]">hoichoi × Ooredoo Oman · Confidential · Data refreshes from source every 5 minutes</div>
        </div>
      </footer>
    </>
  );
}
