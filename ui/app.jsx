// ===========================================================================
// DEAD4RAT UI - app shell: boot, unified suite topbar, dock, scene bar, help, SANDER
// ===========================================================================

const TABS = [
    ['gen', 'Gen', GenPanel],
    ['fx', 'FX', FxPanel],
    ['audio', 'Audio', AudioPanel],
    ['media', 'Media', MediaPanel],
    ['out', 'Out', OutputPanel],
];

const SHORTCUTS = [
    ['Space', 'Pause / resume live visual'],
    ['1 - 8', 'Fire scene (morph)'],
    ['Shift + 1 - 8', 'Save / overwrite scene with current look'],
    ['R', 'Random look'],
    ['A', 'Autopilot on / off'],
    ['G / Shift + G', 'Next / previous generator'],
    ['H', 'Hide / show all controls'],
    ['D', 'Hide / show the side panel'],
    ['F', 'Fullscreen'],
    ['S / P', 'Snapshot PNG'],
    ['V', 'Record video'],
    ['Alt + 1 / 2 / 3', 'Switch suite app (001 / 002 / 003)'],
    ['?', 'This help'],
    ['Esc', 'Close overlays / restore UI'],
];

function Boot({ onStart }) {
    const deck = useDeck();
    const [cam, setCam] = React.useState(true);
    const [mic, setMic] = React.useState(true);
    const [busy, setBusy] = React.useState(false);
    const [about, setAbout] = React.useState(false);
    const go = async (opts) => { setBusy(true); await onStart(opts); };
    return (
        <div className="d4r-gate">
            <div className="d4r-gate-card" role="dialog" aria-labelledby="boot-title">
                <div className="d4r-gate-meta">
                    <span>[ DEAD4RAT.SPACE ]</span>
                    <span>[ SYS READY ]</span>
                </div>
                <div className="d4r-gate-hero">
                    <div className="d4r-gate-head">
                        <div className="d4r-gate-num">001</div>
                        <h1 id="boot-title" className="d4r-gate-name">Terminal Decay</h1>
                    </div>
                    <p className="d4r-gate-lead">
                        <span className="d4r-lead-dot" aria-hidden="true" />
                        A live, audio-reactive visual synth that feeds camera, mic and shader decay into one browser instrument.
                    </p>
                </div>
                <div className="d4r-gate-specs">
                    <div>ENGINE: WEBGL + AUDIO FFT<br />INPUT: CAMERA / MIC / DEMO<br />SCENES: 001 - 008 MORPH</div>
                    <div>PRIVACY: EVERYTHING RUNS LOCALLY IN YOUR BROWSER. NOTHING IS UPLOADED.</div>
                </div>
                <div className="d4r-gate-body">
                    {deck.sharedLook && <p className="notice">A shared look is waiting - it loads when you start.</p>}
                    <div className="boot-options">
                        <Switch on={cam} onChange={setCam} label="Camera" />
                        <Switch on={mic} onChange={setMic} label="Microphone" />
                    </div>
                    <div className="d4r-gate-actions">
                        <button type="button" className="d4r-gate-primary" disabled={busy} onClick={() => go({ camera: cam, mic })}>
                            {busy ? 'Starting...' : 'Start instrument'}
                        </button>
                        <button type="button" className="d4r-gate-link" disabled={busy} onClick={() => go({ demo: true })}>
                            Demo mode (no camera/mic)
                        </button>
                    </div>
                    <button type="button" className="link-btn" aria-expanded={about} onClick={() => setAbout(!about)}>
                        {about ? '- ' : '+ '}Author & licence
                    </button>
                    {about && (
                        <div className="about">
                            <div className="kv"><span>Author</span><b>Mark Do</b></div>
                            <div className="kv"><span>Contact</span><a href="mailto:dtcmark@gmail.com">dtcmark@gmail.com</a></div>
                            <p className="hint">Personal use - free for personal, study and non-commercial work.</p>
                            <p className="hint">Commercial use - ask first: <a href="mailto:dtcmark@gmail.com?subject=Commercial%20use%20request">request a licence</a>.</p>
                            <p className="hint">© 2026 Mark Do - provided as is, no warranty.</p>
                        </div>
                    )}
                </div>
                <div className="d4r-gate-foot">
                    <span>H HIDE + D PANEL + V REC + S SNAP</span>
                    <span>? SHORTCUTS</span>
                </div>
            </div>
        </div>
    );
}

function Hud({ started, dockOpen, setDockOpen, setHidden, setHelp, setSander, openTab }) {
    const deck = useDeck();
    const fpsRef = React.useRef(null);
    const lvlRef = React.useRef(null);
    const recRef = React.useRef(null);
    const lvlLast = React.useRef(-1);
    useFrame((d) => {
        const v = d.audio.running ? Math.round(Math.max(d.audio.level.BASS, d.audio.level.MID) * 50) / 50 : 0;
        if (v === lvlLast.current || !lvlRef.current) return;
        lvlLast.current = v;
        lvlRef.current.style.transform = `scaleX(${v})`;
    }, 3);
    useFrame((d) => {
        if (fpsRef.current) {
            fpsRef.current.textContent = `[ ${d.fps} FPS · ${Math.round(d.renderScale * 100)}% ]`;
            fpsRef.current.dataset.health = d.fps >= 50 ? 'good' : d.fps >= 28 ? 'ok' : 'bad';
        }
        if (recRef.current && d.recording) {
            const s = Math.floor((performance.now() - d._recStart) / 1000);
            recRef.current.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        }
    }, 15);
    const a = deck.audio;
    return (
        <header className="d4r-topbar d4r-topbar--fixed" role="banner">
            <nav className="d4r-switcher" aria-label="Dead4Rat Suite">
                <a className="d4r-brand" href="/"><span className="d4r-brand-mark"><i /></span>Dead4Rat</a>
                <a className="d4r-app-tab" href="/" aria-current="page"><span className="d4r-app-idx">001</span><span className="d4r-app-name">Terminal Decay</span></a>
                <a className="d4r-app-tab" href="/theeye/"><span className="d4r-app-idx">002</span><span className="d4r-app-name">The Eye</span></a>
                <a className="d4r-app-tab" href="/dollyzoom/"><span className="d4r-app-idx">003</span><span className="d4r-app-name">Dollyzoom</span></a>
            </nav>

            <div className="d4r-telemetry" role="status" aria-live="off">
                {started ? (
                    <React.Fragment>
                        <span ref={fpsRef} className="d4r-telemetry-chip" title={`Frames per second · render resolution (quality: ${deck.view.quality})`} />
                        <span className="d4r-sep-plus" aria-hidden="true">+</span>
                        <button type="button" className={cx('d4r-telemetry-chip', deck.camera.on && 'is-live')} onClick={() => deck.toggleCamera()} title="Camera on/off">
                            CAM {deck.camera.on ? 'ON' : 'OFF'}
                        </button>
                        <span className="d4r-sep-plus" aria-hidden="true">+</span>
                        <button type="button" className={cx('d4r-telemetry-chip', a.running && 'is-live')} title="Audio input - open the Audio tab" onClick={() => openTab('audio')}>
                            {a.kind === 'off' ? 'AUDIO OFF' : a.kind === 'mic' ? 'MIC' : 'FILE'}
                            <span className="hud-level"><span ref={lvlRef} /></span>
                        </button>
                        {deck.demo && <span className="d4r-telemetry-chip">[ DEMO ]</span>}
                        {deck.paused && <span className="d4r-telemetry-chip is-live">[ PAUSED ]</span>}
                    </React.Fragment>
                ) : (
                    <span className="d4r-telemetry-chip">[ 001 · AUDIO-REACTIVE VISUAL SYNTH ]</span>
                )}
            </div>

            <div className="d4r-actions">
                {started && (
                    <React.Fragment>
                        <button type="button" className="d4r-top-btn d4r-top-opt" onClick={() => deck.randomize()} title="Random look (R)">Rnd</button>
                        <button type="button" className="d4r-top-btn d4r-top-opt" onClick={() => setSander(true)} title="Open Sander - Chladni sand patterns">Sander</button>
                        <button type="button" className="d4r-top-btn is-rec-btn" data-recording={deck.recording ? 'true' : 'false'} onClick={() => deck.toggleRecord()} title="Record video (V)">
                            <i className="d4r-rec-dot" />
                            <span ref={recRef}>{deck.recording ? '0:00' : 'Rec'}</span>
                        </button>
                        <button type="button" className="d4r-top-btn d4r-top-snap" onClick={() => deck.snapshot()} title="Snapshot PNG (S)">Snap</button>
                        <button type="button" className="d4r-top-btn" aria-pressed={dockOpen} onClick={() => setDockOpen(!dockOpen)} title="Side panel (D)">Panel</button>
                        <button type="button" className="d4r-top-btn" onClick={() => setHidden(true)} title="Hide all controls (H)">Hide</button>
                        <button type="button" className="d4r-top-btn d4r-top-btn--icon d4r-top-opt" onClick={() => setHelp(true)} title="Shortcuts (?)" aria-label="Shortcuts">?</button>
                    </React.Fragment>
                )}
            </div>
        </header>
    );
}

function Dock({ tab, setTab }) {
    const Panel = (TABS.find(t => t[0] === tab) || TABS[0])[2];
    const onKey = (e) => {
        const i = Math.max(0, TABS.findIndex(t => `tab-${t[0]}` === e.target.id));
        const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : null;
        if (j === null) return;
        e.preventDefault(); e.stopPropagation();
        const next = TABS[(j + TABS.length) % TABS.length][0];
        setTab(next);
        const el = document.getElementById(`tab-${next}`);
        el && el.focus();
    };
    return (
        <aside className="dock" aria-label="Controls">
            <nav className="tabs" role="tablist" aria-label="Control panels" onKeyDown={onKey}>
                {TABS.map(([id, label]) => (
                    <button type="button" key={id} id={`tab-${id}`} role="tab" aria-selected={tab === id} aria-controls="dock-panel"
                        tabIndex={tab === id ? 0 : -1} className={cx('tab', tab === id && 'on')} onClick={() => setTab(id)}>{label}</button>
                ))}
            </nav>
            <div className="dock-scroll" id="dock-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}><Panel /></div>
        </aside>
    );
}

function SceneBar() {
    const deck = useDeck();
    const slots = deck.scenes.slots;
    const [editing, setEditing] = React.useState(-1);
    const [menu, setMenu] = React.useState(-1);
    const cancelRename = React.useRef(false);
    const morphS = deck.morphMs / 1000;
    return (
        <footer className="scenebar" aria-label="Scenes">
            {slots[menu] ? (
                <div className="slot-bar" role="group" aria-label={`Scene ${menu + 1} options`}
                    onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(-1); }}
                    onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setMenu(-1); } }}>
                    <span className="slot-bar-name"><b>{String(menu + 1).padStart(3, '0')}</b> {slots[menu].name}</span>
                    <button type="button" className="btn btn-sm" autoFocus onClick={() => { setEditing(menu); setMenu(-1); }}>Rename</button>
                    <button type="button" className="btn btn-sm" title="Overwrite with the current look" onClick={() => { deck.storeScene(menu); setMenu(-1); }}>Overwrite</button>
                    <button type="button" className="btn btn-sm danger" title="Clear (can be undone)" onClick={() => { deck.clearScene(menu); setMenu(-1); }}>Clear</button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setMenu(-1)} aria-label="Back to scenes">Back</button>
                </div>
            ) : (
            <div className="scene-slots">
                {slots.map((s, i) => {
                    const idx = String(i + 1).padStart(3, '0');
                    return (
                        <div key={i} className={cx('slot', s ? 'full' : 'empty', deck.activeScene === i && 'on')}>
                            {s ? (
                                editing === i ? (
                                    <input className="slot-rename" autoFocus defaultValue={s.name} maxLength={18} aria-label={`Name for scene ${idx}`}
                                        onFocus={() => { cancelRename.current = false; }}
                                        onBlur={(e) => { if (!cancelRename.current) deck.renameScene(i, e.target.value || s.name); setEditing(-1); }}
                                        onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') cancelRename.current = true; if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); }} />
                                ) : (
                                    <button type="button" className="slot-main" onClick={(e) => e.shiftKey ? deck.storeScene(i) : deck.fireScene(i)}
                                        title={`Scene ${idx}: ${s.name} - click to morph, Shift+click to overwrite`}>
                                        <span className="slot-n">{idx}</span><span className="slot-name">{s.name}</span>
                                    </button>
                                )
                            ) : (
                                <button type="button" className="slot-main" onClick={() => deck.storeScene(i)} title={`Save the current look into scene ${idx}`}>
                                    <span className="slot-n">{idx}</span><span className="slot-name">+ Save</span>
                                </button>
                            )}
                            {s && editing !== i && (
                                <button type="button" className="slot-more" aria-label={`Scene ${idx} options`} aria-haspopup="true"
                                    title="Rename, overwrite or clear" onClick={() => setMenu(i)}>⋯</button>
                            )}
                        </div>
                    );
                })}
            </div>
            )}
            <div className="scene-tools">
                <label className="morph" title="How long scenes take to blend into each other">
                    <span>Morph</span>
                    <input type="range" className="slider" min="0" max="5000" step="100" value={deck.morphMs}
                        style={{ '--pct': `${deck.morphMs / 50}%` }} onChange={(e) => deck.setMorphMs(+e.target.value)} />
                    <b>{morphS === 0 ? 'CUT' : `${morphS.toFixed(1)}s`}</b>
                </label>
                <Btn small on={deck.auto.on} onClick={() => deck.setAuto(!deck.auto.on)} title="Autopilot: move through saved scenes on its own (A)">Auto</Btn>
                <select className="select sm" value={deck.auto.every} onChange={(e) => deck.setAutoEvery(+e.target.value)} aria-label="Autopilot interval">
                    {[4, 8, 16, 32, 64].map(s => <option key={s} value={s}>{s}s</option>)}
                </select>
                <Btn small onClick={() => deck.shareLink()} title="Copy a link that opens this exact look">Share</Btn>
            </div>
        </footer>
    );
}

function Help({ onClose }) {
    const close = React.useRef(null);
    React.useEffect(() => { const prev = document.activeElement; close.current && close.current.focus(); return () => prev && prev.focus && prev.focus(); }, []);
    return (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={onClose}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <h2 id="help-title">Shortcuts</h2>
                <dl className="keys">
                    {SHORTCUTS.map(([k, v]) => <React.Fragment key={k}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></React.Fragment>)}
                </dl>
                <p className="hint">Scenes: the bar at the bottom holds 8 saved looks (001 - 008). Click an empty slot to save, a full one to morph, Shift+click to overwrite. Auto steps through them.</p>
                <button type="button" ref={close} className="btn btn-primary" onClick={onClose}>Close</button>
            </div>
        </div>
    );
}

function Toast() {
    const deck = useDeck();
    const [shown, setShown] = React.useState(null);
    React.useEffect(() => {
        if (!deck.toast) return;
        setShown(deck.toast);
        const id = setTimeout(() => setShown(null), deck.toast.action ? 6000 : deck.toast.kind === 'warn' ? 4500 : 2500);
        return () => clearTimeout(id);
    }, [deck.toast && deck.toast.id]);
    if (!shown) return null;
    return (
        <div className={cx('toast', shown.kind)} role="status" aria-live="polite">
            {shown.msg}
            {shown.action && <button type="button" className="toast-act" onClick={() => { shown.action.run(); setShown(null); }}>{shown.action.label}</button>}
        </div>
    );
}

function Sander() {
    return (
        <div className="sander">
            <iframe src="sander.html" title="Sander - Chladni sand patterns" allow="microphone; camera" />
        </div>
    );
}

function App() {
    const deck = useDeck();
    const [started, setStarted] = React.useState(false);
    const [hidden, setHidden] = React.useState(false);
    const [dockOpen, setDockOpen] = React.useState(() => window.innerWidth >= 768);
    const [tab, setTab] = React.useState(() => {
        try {
            const saved = localStorage.getItem('d4r_tab');
            return TABS.some(t => t[0] === saved) ? saved : 'fx';
        } catch (e) { return 'fx'; }
    });
    const [help, setHelp] = React.useState(false);
    const [sander, setSander] = React.useState(false);

    React.useEffect(() => { try { localStorage.setItem('d4r_tab', tab); } catch (e) {} }, [tab]);

    // Fit the picture into the part of the screen the controls don't cover.
    React.useEffect(() => {
        const apply = () => {
            if (!started || hidden) { deck.setInsets({}); return; }
            const phone = window.innerWidth < 768;
            deck.setInsets({
                top: 40,
                bottom: 58 + (phone && dockOpen ? Math.round(window.innerHeight * 0.46) : 0),
                right: !phone && dockOpen ? 340 : 0,
            });
        };
        apply();
        window.addEventListener('resize', apply);
        return () => window.removeEventListener('resize', apply);
    }, [started, hidden, dockOpen]);
    React.useEffect(() => { deck.setPaused(sander); }, [sander]);

    // Shared FAULT layer (ui-kit/fault): a FAULT button in the top bar, off until the user turns it on.
    // Deck calls fault.capture() right after render and before recording pushes the frame.
    React.useEffect(() => {
        if (!started || !window.D4RFault) return undefined;
        const fault = window.D4RFault.mount({ source: '#stage', actions: '.d4r-actions', before: '.is-rec-btn' });
        deck.setFaultHandle(fault);
        return () => { deck.setFaultHandle(null); fault.destroy(); };
    }, [started, deck]);

    // Shared auto-idle watcher: fades bottom scene bar and cursor after 4s stillness when dock is closed.
    React.useEffect(() => {
        if (!window.D4RIdle) return undefined;
        const watcher = window.D4RIdle.createIdleWatcher({
            delayMs: 4000,
            enabled: started && !hidden && !dockOpen && !help && !sander,
            keep: ['.d4r-topbar', '.scenebar', '.dock'],
            onChange: (isIdle) => document.body.classList.toggle('is-idle', isIdle),
        });
        return () => { watcher.destroy(); document.body.classList.remove('is-idle'); };
    }, [started, hidden, dockOpen, help, sander]);

    // Hidden mode: fade the cursor out when idle.
    React.useEffect(() => {
        if (!hidden) { document.body.classList.remove('idle'); return; }
        if (window.D4RIdle) {
            const w = window.D4RIdle.createIdleWatcher({
                delayMs: 2000,
                enabled: true,
                keep: ['.d4r-unhide'],
                onChange: (isIdle) => document.body.classList.toggle('idle', isIdle),
            });
            return () => { w.destroy(); document.body.classList.remove('idle'); };
        }
        let id;
        const wake = () => { document.body.classList.remove('idle'); clearTimeout(id); id = setTimeout(() => document.body.classList.add('idle'), 2000); };
        wake();
        window.addEventListener('pointermove', wake);
        return () => { clearTimeout(id); window.removeEventListener('pointermove', wake); document.body.classList.remove('idle'); };
    }, [hidden]);

    React.useEffect(() => {
        const onMsg = (e) => { if (e.origin === location.origin && e.data && (e.data.type === 'CHLADNI_CLOSE' || e.data.type === 'SANDER_CLOSE')) setSander(false); };
        window.addEventListener('message', onMsg);
        return () => window.removeEventListener('message', onMsg);
    }, []);

    React.useEffect(() => {
        const onKey = (e) => {
            const tag = (e.target.tagName || '').toLowerCase();
            if (e.altKey && !e.ctrlKey && !e.metaKey) {
                if (e.code === 'Digit1') { location.href = '/'; return; }
                if (e.code === 'Digit2') { location.href = '/theeye/'; return; }
                if (e.code === 'Digit3') { location.href = '/dollyzoom/'; return; }
            }
            if (e.key === 'Escape') { setHelp(false); setSander(false); setHidden(false); return; }
            if (!started || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
            if (help && e.key !== '?' && e.key !== '/') return;
            if (tag === 'input' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
            if (tag === 'textarea' || tag === 'select') return;
            if (e.code === 'Space') { e.preventDefault(); if (!sander) deck.setPaused(!deck.paused); return; }
            const digit = e.code && e.code.startsWith('Digit') ? parseInt(e.code.slice(5), 10) : NaN;
            if (digit >= 1 && digit <= 8) { e.preventDefault(); if (e.shiftKey) deck.storeScene(digit - 1); else deck.fireScene(digit - 1); return; }
            switch (e.key.toLowerCase()) {
                case 'r': deck.randomize(); break;
                case 'a': deck.setAuto(!deck.auto.on); break;
                case 'g': deck.stepGen(e.shiftKey ? -1 : 1); break;
                case 'h': setHidden(h => !h); break;
                case 'd': setDockOpen(o => !o); break;
                case 'f': deck.toggleFullscreen(); break;
                case 's': case 'p': deck.snapshot(); break;
                case 'v': deck.toggleRecord(); break;
                case '?': case '/': setHelp(h => !h); break;
                default: return;
            }
            e.preventDefault();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [started, deck, help, sander]);

    const start = async (opts) => { await deck.start(opts); setStarted(true); };

    return (
        <React.Fragment>
            {!hidden && (
                <Hud started={started} dockOpen={dockOpen} setDockOpen={setDockOpen} setHidden={setHidden} setHelp={setHelp} setSander={setSander} openTab={(t) => { setTab(t); setDockOpen(true); }} />
            )}
            {!started && <Boot onStart={start} />}
            {started && !hidden && (
                <React.Fragment>
                    {dockOpen && <Dock tab={tab} setTab={setTab} />}
                    <SceneBar />
                </React.Fragment>
            )}
            {started && hidden && (
                <button type="button" className="d4r-unhide" onClick={() => setHidden(false)} title="Show controls (H or Esc)">[ 001 · ESC ]</button>
            )}
            {help && <Help onClose={() => setHelp(false)} />}
            {sander && <Sander />}
            <Toast />
        </React.Fragment>
    );
}

function mount() {
    const canvas = document.getElementById('stage');
    const video = document.getElementById('camera');
    const deck = new D4R.Deck(canvas, video);
    window.__deck = deck;
    if (!deck.renderer.ok) {
        document.getElementById('root').innerHTML = '<div class="d4r-gate"><div class="d4r-gate-card"><div class="d4r-gate-hero"><div class="d4r-gate-num">001</div><p class="d4r-gate-lead">WebGL is disabled in this browser, so visuals cannot run. Try a recent Chrome, Edge, Firefox or Safari.</p></div></div></div>';
        return;
    }
    ReactDOM.createRoot(document.getElementById('root')).render(
        <DeckContext.Provider value={deck}><App /></DeckContext.Provider>
    );
}

mount();
