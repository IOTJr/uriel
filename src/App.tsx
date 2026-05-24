import { useEffect, useMemo, useState } from 'react';

declare global {
  interface Window {
    electronAPI: {
      overlayToggle: () => Promise<{ visible: boolean }>;
      listProfiles: () => Promise<Array<{ id: string; name: string; engine: string; proxyUrl?: string; vpnConfigPath?: string; launchUrl?: string; notes?: string; mediaFilePath?: string }>>;
      createProfile: (input: { name: string; engine: 'chromium' | 'firefox'; proxyUrl?: string; vpnConfigPath?: string; launchUrl?: string; notes?: string; mediaFilePath?: string }) => Promise<any>;
      launchProfile: (id: string) => Promise<{ ok: boolean; command?: string }>;
      queryMemory: (query: string) => Promise<Array<{ id: string; text: string; score: number }>>;
      getAppLabel: () => Promise<string>;
      setAppLabel: (label: string) => Promise<string>;
    };
  }
}

const initialForm = { name: '', engine: 'chromium' as const, proxyUrl: '', vpnConfigPath: '', launchUrl: '', notes: '', mediaFilePath: '' };

export default function App() {
  const [profiles, setProfiles] = useState<Array<any>>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Array<{ id: string; text: string; score: number }>>([]);
  const [form, setForm] = useState(initialForm);
  const [appLabel, setAppLabel] = useState('URIEL ai');
  const isOverlay = typeof window !== 'undefined' && window.location.hash === '#overlay';

  useEffect(() => {
    window.electronAPI?.listProfiles?.().then(setProfiles).catch(() => undefined);
    window.electronAPI?.getAppLabel?.().then(setAppLabel).catch(() => undefined);
  }, []);

  const summary = useMemo(() => `${profiles.length} local profiles`, [profiles.length]);

  const createProfile = async () => {
    if (!form.name.trim()) return;
    await window.electronAPI.createProfile({
      ...form,
      proxyUrl: form.proxyUrl || undefined,
      vpnConfigPath: form.vpnConfigPath || undefined,
      launchUrl: form.launchUrl || undefined,
      notes: form.notes || undefined,
      mediaFilePath: form.mediaFilePath || undefined,
    });
    setForm(initialForm);
    setProfiles(await window.electronAPI.listProfiles());
  };

  const searchMemory = async () => {
    setResults(await window.electronAPI.queryMemory(query));
  };

  const saveLabel = async () => {
    const nextLabel = await window.electronAPI.setAppLabel(appLabel.trim() || 'URIEL ai');
    setAppLabel(nextLabel);
  };

  return (
    <div className={isOverlay ? 'min-h-screen bg-transparent text-slate-100' : 'min-h-screen bg-ink-950 text-slate-100'}>
      {isOverlay ? (
        <div className="m-4 rounded-3xl border border-white/10 bg-slate-950/80 p-4 shadow-glow backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-aurora-400">Overlay</p>
              <h1 className="text-2xl font-semibold text-white">{appLabel}</h1>
              <p className="text-sm text-slate-400">Quick actions and local context.</p>
            </div>
            <button className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm" onClick={() => window.electronAPI.overlayToggle()}>
              Hide
            </button>
          </div>
          <div className="mt-4 grid gap-3">
            <button className="rounded-2xl bg-aurora-500 px-4 py-3 text-left text-sm font-medium text-black" onClick={() => window.electronAPI.queryMemory('meeting notes').then(setResults)}>
              Search meeting notes
            </button>
            <button className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm" onClick={async () => setProfiles(await window.electronAPI.listProfiles())}>
              Refresh profiles
            </button>
          </div>
          <div className="mt-4 grid gap-2">
            {results.slice(0, 3).map((result) => (
              <article key={result.id} className="rounded-2xl border border-white/10 bg-black/30 p-3 text-xs text-slate-300">
                {result.text}
              </article>
            ))}
          </div>
        </div>
      ) : (
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-6 lg:p-10">
        <header className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-aurora-400">Privacy-first workspace</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">{appLabel}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                Profile isolation, local memory, AI hooks, and a translucent overlay tuned for fast keyboard-driven workflows.
              </p>
            </div>
            <div className="flex gap-3">
              <button className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm" onClick={() => window.electronAPI.overlayToggle()}>
                Toggle overlay
              </button>
              <button className="rounded-full bg-aurora-500 px-4 py-2 text-sm font-medium text-black" onClick={createProfile}>
                Create profile
              </button>
            </div>
          </div>
        </header>

        <main className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Browser profiles</h2>
                <p className="text-sm text-slate-400">{summary}</p>
              </div>
            </div>
            <div className="mb-4 grid gap-2 md:grid-cols-[1fr_auto]">
              <input value={appLabel} onChange={(event) => setAppLabel(event.target.value)} placeholder="Workspace label" className="rounded-full border border-white/10 bg-slate-950/70 px-4 py-2 text-sm outline-none" />
              <button className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm" onClick={saveLabel}>Save label</button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {profiles.map((profile) => (
                <article key={profile.id} className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-white">{profile.name}</h3>
                      <p className="text-xs uppercase tracking-widest text-slate-400">{profile.engine}</p>
                    </div>
                    <button className="text-xs text-aurora-400" onClick={async () => setProfiles(await window.electronAPI.listProfiles())}>
                      Refresh
                    </button>
                  </div>
                  <pre className="mt-3 overflow-auto text-xs text-slate-300">{profile.launchUrl || 'No launch URL set'}</pre>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Create profile</h2>
            <div className="mt-4 grid gap-3">
              {[
                ['name', 'Profile name'],
                ['proxyUrl', 'Proxy URL'],
                ['vpnConfigPath', 'WireGuard config path'],
                ['launchUrl', 'Launch URL'],
                ['mediaFilePath', 'Custom media file'],
              ].map(([key, label]) => (
                <input
                  key={key}
                  value={(form as any)[key]}
                  onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                  placeholder={label}
                  className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                />
              ))}
              <textarea
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                placeholder="Notes"
                rows={4}
                className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
              />
              <select
                value={form.engine}
                onChange={(event) => setForm((current) => ({ ...current, engine: event.target.value as 'chromium' | 'firefox' }))}
                className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none"
              >
                <option value="chromium">Chromium</option>
                <option value="firefox">Firefox</option>
              </select>
            </div>
          </section>
        </main>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Local memory search</h2>
              <p className="text-sm text-slate-400">Query the SQLite-backed session memory store.</p>
            </div>
            <div className="flex gap-2">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search memory" className="rounded-full border border-white/10 bg-slate-950/70 px-4 py-2 text-sm outline-none" />
              <button className="rounded-full bg-aurora-500 px-4 py-2 text-sm font-medium text-black" onClick={searchMemory}>Search</button>
            </div>
          </div>
          <div className="mt-4 grid gap-3">
            {results.map((result) => (
              <article key={result.id} className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{result.id}</span>
                  <span>Score {result.score.toFixed(2)}</span>
                </div>
                {result.text}
              </article>
            ))}
          </div>
        </section>
      </div>
      )}
    </div>
  );
}
