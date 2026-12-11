import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, BadgeCheck, BookHeart, Check, ChevronRight, Gift, Heart, Home,
  Languages, LockKeyhole, Pause, Play, RotateCcw, Settings, ShieldCheck,
  ShoppingBasket, Sparkles, Star, Volume2, VolumeX,
} from 'lucide-react';
import { games, getGame } from './data/games';
import { completeMission, initialData, loadSavedData, recordGameSession, resetSavedData, saveData } from './services/ProgressManager';
import { VoiceManager } from './services/VoiceManager';
import type { AppSettings, GameId, Language, Mission, SavedData } from './types';

type Screen = 'home' | 'game' | 'rewards' | 'parent';
type Feedback = 'correct' | 'try-again' | null;
const noahImages = {
  happy: `${import.meta.env.BASE_URL}images/noah/noah-happy.svg`,
  excited: `${import.meta.env.BASE_URL}images/noah/noah-excited.svg`,
  thinking: `${import.meta.env.BASE_URL}images/noah/noah-thinking.svg`,
  celebrating: `${import.meta.env.BASE_URL}images/noah/noah-celebrating.svg`,
};

const words = {
  bm: {
    tagline: 'Dunia kecil penuh keseronokan, ilmu & pengembaraan',
    hello: 'Hai, Noah!',
    choose: 'Ke mana kita nak pergi hari ini?',
    stars: 'Bintang',
    stickers: 'Pelekat',
    play: 'Jom main!',
    map: 'Peta pengembaraan',
    home: 'Rumah',
    repeat: 'Dengar lagi',
    next: 'Teruskan',
    mapButton: 'Kembali ke peta',
    great: 'Yeay! Betul! Pandainya Noah!',
    gentle: 'Tak apa, Noah. Cuba lagi ya!',
    allDone: 'Hebatnya Noah!',
    doneDesc: 'Kawan baharu dan satu bintang menanti!',
    rewardRoom: 'Bilik ganjaran',
    parent: 'Untuk ibu bapa',
    parentTitle: 'Sudut Ibu Bapa',
    parentGate: 'Jawab soalan ini untuk masuk',
    sessions: 'Sesi bermain',
    activities: 'Aktiviti selesai',
    progress: 'Kemajuan pembelajaran',
    recently: 'Baru dimainkan',
    settings: 'Tetapan',
    language: 'Bahasa',
    volume: 'Suara guru',
    music: 'Muzik',
    effects: 'Kesan bunyi',
    narration: 'Suara arahan',
    reminder: 'Peringatan rehat',
    minutes: 'minit',
    reset: 'Padam semua kemajuan',
    resetConfirm: 'Padam semua bintang dan kemajuan dari peranti ini?',
    resetDone: 'Kemajuan telah dipadam.',
    locked: 'Tekan dan tahan untuk ibu bapa',
    empty: 'Mari bermain untuk kumpul ganjaran!',
    break: 'Masa untuk berehat sekejap bersama keluarga!',
    instruction: 'Dengar dan pilih jawapan yang betul.',
    round: 'Aktiviti',
    back: 'Kembali',
  },
  en: {
    tagline: 'A little world full of fun, learning & adventure',
    hello: 'Hello, Noah!',
    choose: 'Where shall we go today?',
    stars: 'Stars',
    stickers: 'Stickers',
    play: 'Let’s play!',
    map: 'Adventure map',
    home: 'Home',
    repeat: 'Listen again',
    next: 'Keep going',
    mapButton: 'Back to the map',
    great: 'Yay! That’s right! Clever Noah!',
    gentle: 'That’s okay, Noah. Let’s try again!',
    allDone: 'You did it, Noah!',
    doneDesc: 'A new friend and a star are waiting!',
    rewardRoom: 'Reward room',
    parent: 'For grown-ups',
    parentTitle: 'Grown-up Corner',
    parentGate: 'Solve this to come inside',
    sessions: 'Play sessions',
    activities: 'Activities completed',
    progress: 'Learning progress',
    recently: 'Played recently',
    settings: 'Settings',
    language: 'Language',
    volume: 'Teacher voice',
    music: 'Music',
    effects: 'Sound effects',
    narration: 'Spoken directions',
    reminder: 'Break reminder',
    minutes: 'minutes',
    reset: 'Clear all progress',
    resetConfirm: 'Clear all stars and progress from this device?',
    resetDone: 'Progress has been cleared.',
    locked: 'Press and hold for grown-ups',
    empty: 'Let’s play and collect some rewards!',
    break: 'Time for a little break with your family!',
    instruction: 'Listen and choose the right answer.',
    round: 'Activity',
    back: 'Go back',
  },
} as const;

const promptKey: Record<string, string> = {
  animals: 'find',
  market: 'find',
  carwash: 'find',
  doctor: 'check',
  ocean: 'find',
};

function localText(item: { bm: string; en: string }, language: Language) {
  return item[language];
}

function Noah({ mood = 'happy', className = '' }: { mood?: keyof typeof noahImages; className?: string }) {
  return <img className={`noah-avatar ${className}`} src={noahImages[mood]} alt="" />;
}

function App() {
  const [data, setData] = useState<SavedData>(() => loadSavedData());
  const [screen, setScreen] = useState<Screen>('home');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [missionIndex, setMissionIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [completedGame, setCompletedGame] = useState(false);
  const [washStep, setWashStep] = useState(0);
  const [cartItems, setCartItems] = useState<string[]>([]);
  const [gate, setGate] = useState<{ a: number; b: number } | null>(null);
  const [gateAnswer, setGateAnswer] = useState('');
  const [notice, setNotice] = useState('');
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const breakTimer = useRef<number | null>(null);
  const t = words[data.settings.language];
  const game = activeGame ? getGame(activeGame) : undefined;
  const mission = game?.missions[missionIndex];

  useEffect(() => {
    saveData(data);
    VoiceManager.setVolume(data.settings.voiceVolume);
  }, [data]);

  useEffect(() => {
    const minutes = data.settings.sessionReminderMinutes;
    if (minutes > 0 && screen === 'game') {
      breakTimer.current = window.setTimeout(() => {
        setNotice(words[data.settings.language].break);
        if (data.settings.narrationEnabled) {
          void VoiceManager.play('break-reminder', data.settings.language);
        }
      }, minutes * 60_000);
    }
    return () => {
      if (breakTimer.current) window.clearTimeout(breakTimer.current);
    };
  }, [data.settings.sessionReminderMinutes, data.settings.language, data.settings.narrationEnabled, screen]);

  useEffect(() => () => {
    VoiceManager.stop();
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  }, []);

  const speakMission = useCallback((selectedGame: GameId, selectedMission: Mission) => {
    if (!data.settings.narrationEnabled) return;
    const id = selectedMission.id;
    let key = `${promptKey[selectedGame]}-${id}`;
    if (selectedGame === 'carwash' && id === 'car') key = 'wash-car';
    if (selectedGame === 'doctor' && id === 'thermometer') key = 'check-teddy';
    if (selectedGame === 'doctor' && id === 'hands') key = 'wash-hands';
    if (selectedGame === 'doctor' && id === 'toothbrush') key = 'brush-teeth';
    void VoiceManager.play(key, data.settings.language, selectedGame);
  }, [data.settings.language, data.settings.narrationEnabled]);

  const startGame = (id: GameId) => {
    setData(recordGameSession(id));
    setActiveGame(id);
    setMissionIndex(0);
    setFeedback(null);
    setCompletedGame(false);
    setWashStep(0);
    setCartItems([]);
    setScreen('game');
    const selected = getGame(id)?.missions[0];
    if (selected) window.setTimeout(() => speakMission(id, selected), 250);
  };

  const chooseAnswer = (answer: string) => {
    if (!mission || !game || feedback) return;
    if (answer === mission.target) {
      setFeedback('correct');
      setData(completeMission(mission.id, game.id));
      if (game.id === 'market') {
        const found = mission.choices.find((item) => item.id === answer);
        if (found) setCartItems((items) => [...items, found.icon]);
      }
      if (data.settings.narrationEnabled) {
        void VoiceManager.play('correct', data.settings.language).then(() =>
          new Promise((resolve) => window.setTimeout(resolve, 900)),
        ).then(() => {
          if (data.settings.narrationEnabled) return VoiceManager.play('praise-noah', data.settings.language);
          return undefined;
        });
      }
    } else {
      setFeedback('try-again');
      if (data.settings.narrationEnabled) {
        void VoiceManager.play('try-again', data.settings.language);
      }
    }
  };

  const performWashStep = (step: number) => {
    if (!mission || !game || feedback) return;
    if (step !== washStep) {
      if (data.settings.narrationEnabled) void VoiceManager.play('try-again', data.settings.language);
      return;
    }
    const next = washStep + 1;
    setWashStep(next);
    if (next === 3) {
      setFeedback('correct');
      setData(completeMission(mission.id, game.id));
      if (data.settings.narrationEnabled) {
        void VoiceManager.play('correct', data.settings.language).then(() =>
          new Promise((resolve) => window.setTimeout(resolve, 900)),
        ).then(() => VoiceManager.play('praise-noah', data.settings.language));
      }
    } else if (game.id === 'carwash' && data.settings.narrationEnabled) {
      void VoiceManager.play(next === 1 ? 'spray-water' : 'wipe-car', data.settings.language, game.id);
    }
  };

  const continueGame = () => {
    if (!feedback) return;
    if (feedback === 'try-again') {
      setFeedback(null);
      return;
    }
    const next = missionIndex + 1;
    if (game && next >= game.missions.length) {
      setCompletedGame(true);
      return;
    }
    setMissionIndex(next);
    setFeedback(null);
    const nextMission = game?.missions[next];
    if (game && nextMission) window.setTimeout(() => speakMission(game.id, nextMission), 350);
  };

  const goHome = () => {
    VoiceManager.stop();
    setScreen('home');
    setActiveGame(null);
    setFeedback(null);
    setCompletedGame(false);
  };

  const beginParentGate = () => {
    setHolding(true);
    holdTimer.current = window.setTimeout(() => {
      setHolding(false);
      setGate({ a: Math.floor(Math.random() * 4) + 2, b: Math.floor(Math.random() * 5) + 1 });
      setGateAnswer('');
    }, 1100);
  };

  const endParentGate = () => {
    setHolding(false);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
  };

  const openParentSettings = () => {
    if (!gate) return;
    if (Number(gateAnswer) === gate.a + gate.b) {
      setGate(null);
      setScreen('parent');
    } else {
      setNotice(data.settings.language === 'bm' ? 'Cuba kira sekali lagi.' : 'Let’s try that sum again.');
      setGate({ a: Math.floor(Math.random() * 4) + 2, b: Math.floor(Math.random() * 5) + 1 });
    }
  };

  const changeLanguage = (language: Language) => {
    VoiceManager.stop();
    updateSettings({ language });
  };

  const resetProgress = () => {
    if (!window.confirm(t.resetConfirm)) return;
    resetSavedData();
    const fresh = {
      ...initialData,
      settings: data.settings,
      progress: { ...initialData.progress, sessionStartedAt: Date.now() },
    };
    setData(fresh);
    setNotice(t.resetDone);
  };

  const closeNotice = () => setNotice('');

  return (
    <div className={`app-shell ${screen === 'game' ? `scene-${game?.scene ?? 'farm'}` : ''}`}>
      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label={t.home}>
          <span className="brand-mark">🌈</span>
          <span className="brand-name">Noah’s Happy Adventure</span>
        </button>
        <div className="top-actions">
          <div className="star-pill" aria-label={`${data.progress.stars} ${t.stars}`}>
            <Star size={20} fill="currentColor" />
            <span>{data.progress.stars}</span>
          </div>
          <button className="round-button" onClick={() => setScreen('rewards')} aria-label={t.rewardRoom}>
            <Gift size={21} />
          </button>
        </div>
      </header>

      <main>
        {screen === 'home' && (
          <section className="home-page">
            <div className="hero-card">
              <div className="hero-copy">
                <span className="eyebrow"><Sparkles size={16} /> {t.tagline}</span>
                <h1>{t.hello}</h1>
                <p>{t.choose}</p>
                <div className="hero-stats">
                  <span><Star size={18} fill="currentColor" /> {data.progress.stars} {t.stars}</span>
                  <span><Heart size={18} fill="currentColor" /> {data.progress.stickers.length} {t.stickers}</span>
                </div>
              </div>
              <div className="hero-character">
                <div className="rainbow-orbit" />
                <Noah className="hero-noah" mood="excited" />
                <span className="floating-bubble bubble-one">✨</span>
                <span className="floating-bubble bubble-two">☁️</span>
              </div>
            </div>
            <div className="map-heading">
              <div><span className="eyebrow">{t.map}</span><h2>{t.choose}</h2></div>
              <span className="map-path">✦　·　✿　·　★</span>
            </div>
            <div className="world-map">
              {games.map((item, index) => (
                <button
                  key={item.id}
                  className={`location-card location-${item.color} location-${index + 1}`}
                  onClick={() => startGame(item.id)}
                >
                  <span className="location-scene">{item.icon}</span>
                  <span className="location-title">{localText(item.name, data.settings.language)}</span>
                  <span className="location-desc">{localText(item.description, data.settings.language)}</span>
                  <span className="location-start"><Play size={16} fill="currentColor" /> {t.play}</span>
                  <span className="location-progress">
                    <Star size={14} fill="currentColor" />
                    {item.missions.filter((entry) => data.progress.completedMissions.includes(`${item.id}:${entry.id}`)).length}/{item.missions.length}
                  </span>
                </button>
              ))}
              <span className="map-deco deco-cloud">☁️</span>
              <span className="map-deco deco-flower">🌼</span>
              <span className="map-deco deco-rainbow">🌈</span>
            </div>
            <div className="home-bottom">
              <button className="secondary-button" onClick={() => setScreen('rewards')}><Gift size={20} /> {t.rewardRoom}</button>
              <button
                className={`parent-button ${holding ? 'is-holding' : ''}`}
                onPointerDown={beginParentGate}
                onPointerUp={endParentGate}
                onPointerLeave={endParentGate}
                onClick={(event) => {
                  if (event.detail === 0) {
                    setGate({ a: Math.floor(Math.random() * 4) + 2, b: Math.floor(Math.random() * 5) + 1 });
                    setGateAnswer('');
                  }
                }}
                onContextMenu={(event) => event.preventDefault()}
              ><LockKeyhole size={17} /> {t.parent}</button>
            </div>
          </section>
        )}

        {screen === 'game' && game && mission && (
          <section className="game-screen">
            <div className="game-toolbar">
              <button className="back-button" onClick={goHome}><ArrowLeft size={20} /> {t.map}</button>
              <div className="game-name"><span>{game.icon}</span>{localText(game.name, data.settings.language)}</div>
              <span className="round-counter">{t.round} {missionIndex + 1}/{game.missions.length}</span>
            </div>
            {!completedGame ? (
              <>
                <div className="game-prompt-card">
                  <div className="game-mascot"><Noah mood="thinking" className="prompt-noah" /><span className="mascot-badge">{game.icon}</span></div>
                  <div className="prompt-text"><span className="eyebrow">{t.instruction}</span><h1>{localText(mission.prompt, data.settings.language)}</h1></div>
                  {game.id === 'market' && (
                    <div className="trolley" aria-label={`${cartItems.length} ${data.settings.language === 'bm' ? 'barang dalam troli' : 'items in trolley'}`}>
                      <ShoppingBasket size={22} />
                      <span>{cartItems.length ? cartItems.join(' ') : '🧺'}</span>
                    </div>
                  )}
                  <button className="listen-button" onClick={() => speakMission(game.id, mission)} aria-label={t.repeat}>
                    <Volume2 size={21} /><span>{t.repeat}</span>
                  </button>
                </div>
                <div className={`answer-area ${feedback ? 'has-feedback' : ''}`}>
                  {game.id === 'carwash' && mission.id === 'car' ? (
                    <div className="wash-activity">
                      <div className={`wash-car ${washStep > 0 ? 'soapy' : ''} ${washStep > 1 ? 'rinsed' : ''} ${washStep > 2 ? 'clean' : ''}`}>
                        <span>{washStep > 2 ? '✨' : washStep > 1 ? '💦' : washStep > 0 ? '🫧' : '🚗'}</span>
                        <small>{washStep > 2 ? (data.settings.language === 'bm' ? 'Bersih!' : 'Sparkly!') : (data.settings.language === 'bm' ? 'Kereta Noah' : 'Noah’s car')}</small>
                      </div>
                      <div className="wash-actions">
                        {[
                          { icon: '🧼', bm: 'Sabun', en: 'Soap' },
                          { icon: '🚿', bm: 'Air', en: 'Water' },
                          { icon: '🧽', bm: 'Lap', en: 'Wipe' },
                        ].map((action, index) => (
                          <button
                            key={action.en}
                            className={`wash-action ${washStep > index ? 'wash-action-done' : ''} ${washStep === index ? 'wash-action-next' : ''}`}
                            onClick={() => performWashStep(index)}
                            disabled={feedback === 'correct' || washStep > index}
                          >
                            <span>{action.icon}</span>
                            <b>{data.settings.language === 'bm' ? action.bm : action.en}</b>
                            {washStep > index && <Check size={18} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : <div className="choice-grid">
                    {mission.choices.map((item) => {
                      const chosen = feedback === 'correct' && item.id === mission.target;
                      return (
                        <button
                          key={item.id}
                          className={`choice-card ${chosen ? 'choice-correct' : ''}`}
                          onClick={() => chooseAnswer(item.id)}
                          disabled={feedback === 'correct'}
                        >
                          <span className="choice-icon">{item.icon}</span>
                          <span className="choice-label">{localText(item.label, data.settings.language)}</span>
                          {chosen && <span className="choice-check"><Check size={18} /></span>}
                        </button>
                      );
                    })}
                  </div>}
                  {feedback && (
                    <div className={`feedback-card feedback-${feedback}`} role="status">
                      <Noah mood={feedback === 'correct' ? 'celebrating' : 'thinking'} />
                      <div>
                        <h2>{feedback === 'correct' ? t.great : t.gentle}</h2>
                        {feedback === 'correct' && <p>{localText(mission.explanation, data.settings.language)}</p>}
                      </div>
                      <button className="primary-button feedback-next" onClick={continueGame}>
                        {feedback === 'correct' ? t.next : t.repeat} <ChevronRight size={20} />
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="completion-card">
                <Noah mood="celebrating" className="completion-noah" />
                <span className="completion-sparkles">✨ ⭐ ✨</span>
                <h1>{t.allDone}</h1>
                <p>{t.doneDesc}</p>
                <div className="completion-star">⭐</div>
                <button className="primary-button" onClick={goHome}><Home size={20} /> {t.mapButton}</button>
              </div>
            )}
          </section>
        )}

        {screen === 'rewards' && (
          <section className="simple-page">
            <div className="page-heading">
              <button className="back-button" onClick={goHome}><ArrowLeft size={20} /> {t.back}</button>
              <h1><Gift size={30} /> {t.rewardRoom}</h1>
              <p><Star size={18} fill="currentColor" /> {data.progress.stars} {t.stars}</p>
            </div>
            {data.progress.stickers.length ? (
              <div className="sticker-shelf">
                {data.progress.stickers.map((id) => {
                  const item = getGame(id);
                  return item && <div className="sticker" key={id}><span>{item.icon}</span><b>{localText(item.name, data.settings.language)}</b><BadgeCheck size={22} /></div>;
                })}
              </div>
            ) : (
              <div className="empty-rewards"><span>🎁</span><h2>{t.empty}</h2><button className="primary-button" onClick={goHome}>{t.play} <ChevronRight size={20} /></button></div>
            )}
          </section>
        )}

        {screen === 'parent' && (
          <section className="parent-page">
            <div className="page-heading">
              <button className="back-button" onClick={goHome}><ArrowLeft size={20} /> {t.back}</button>
              <h1><ShieldCheck size={29} /> {t.parentTitle}</h1>
              <p>{data.settings.language === 'bm' ? 'Tetapan dan kemajuan Noah disimpan pada peranti ini sahaja.' : 'Noah’s settings and progress are stored on this device only.'}</p>
            </div>
            <div className="dashboard-stats">
              <div><span>🎮</span><b>{data.progress.sessions}</b><small>{t.sessions}</small></div>
              <div><span>✅</span><b>{data.progress.completedActivities}</b><small>{t.activities}</small></div>
              <div><span>⭐</span><b>{data.progress.stars}</b><small>{t.stars}</small></div>
            </div>
            <div className="parent-grid">
              <article className="settings-card">
                <h2><Settings size={22} /> {t.settings}</h2>
                <label className="setting-row"><span><Languages size={18} /> {t.language}</span><select value={data.settings.language} onChange={(event) => changeLanguage(event.target.value as Language)}><option value="bm">Bahasa Melayu</option><option value="en">English</option></select></label>
                <RangeSetting label={t.volume} value={data.settings.voiceVolume} onChange={(value) => updateSettings({ voiceVolume: value })} />
                <RangeSetting label={t.music} value={data.settings.musicVolume} onChange={(value) => updateSettings({ musicVolume: value })} />
                <RangeSetting label={t.effects} value={data.settings.effectsVolume} onChange={(value) => updateSettings({ effectsVolume: value })} />
                <label className="setting-row"><span>{data.settings.narrationEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}{t.narration}</span><input type="checkbox" checked={data.settings.narrationEnabled} onChange={(event) => updateSettings({ narrationEnabled: event.target.checked })} /></label>
                <label className="setting-row"><span><Pause size={18} /> {t.reminder}</span><select value={data.settings.sessionReminderMinutes} onChange={(event) => updateSettings({ sessionReminderMinutes: Number(event.target.value) })}><option value={0}>{data.settings.language === 'bm' ? 'Mati' : 'Off'}</option><option value={15}>15 {t.minutes}</option><option value={20}>20 {t.minutes}</option><option value={30}>30 {t.minutes}</option></select></label>
              </article>
              <article className="settings-card progress-card">
                <h2><BookHeart size={22} /> {t.progress}</h2>
                <div className="progress-list">
                  {games.map((item) => {
                    const count = item.missions.filter((entry) => data.progress.completedMissions.includes(`${item.id}:${entry.id}`)).length;
                    return <div className="progress-row" key={item.id}><span>{item.icon} {localText(item.name, data.settings.language)}</span><b>{count}/{item.missions.length}</b><div className="progress-track"><span style={{ width: `${(count / item.missions.length) * 100}%` }} /></div></div>;
                  })}
                </div>
                <h3>{t.recently}</h3>
                <div className="recent-list">{data.progress.recentGames.length ? data.progress.recentGames.map((id) => { const item = getGame(id); return item && <span key={id}>{item.icon} {localText(item.name, data.settings.language)}</span>; }) : <span>—</span>}</div>
                <button className="reset-button" onClick={resetProgress}><RotateCcw size={17} /> {t.reset}</button>
              </article>
            </div>
          </section>
        )}
      </main>

      <footer className="footer-note"><span>☀️</span> A little world full of fun, learning & adventure <span>🌷</span></footer>

      {gate && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setGate(null); }}>
          <div className="gate-modal" role="dialog" aria-modal="true" aria-labelledby="gate-title">
            <span className="gate-icon"><LockKeyhole size={28} /></span>
            <h2 id="gate-title">{t.parentGate}</h2>
            <p className="math-question">{gate.a} + {gate.b} = ?</p>
            <form onSubmit={(event) => { event.preventDefault(); openParentSettings(); }}>
              <input autoFocus type="number" inputMode="numeric" value={gateAnswer} onChange={(event) => setGateAnswer(event.target.value)} aria-label={t.parentGate} />
              <button className="primary-button" type="submit">{data.settings.language === 'bm' ? 'Masuk' : 'Enter'} <ChevronRight size={19} /></button>
            </form>
            <button className="text-button" onClick={() => setGate(null)}>{t.back}</button>
          </div>
        </div>
      )}

      {notice && (
        <div className="notice-backdrop" role="alertdialog" aria-modal="true">
          <div className="notice-card"><span>🌼</span><p>{notice}</p><button className="primary-button" onClick={closeNotice}>{data.settings.language === 'bm' ? 'Baik!' : 'Okay!'}</button></div>
        </div>
      )}
    </div>
  );
}

function RangeSetting({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="range-setting">
      <span>{label}</span>
      <input type="range" min="0" max="1" step="0.05" value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <span className="range-value">{Math.round(value * 100)}%</span>
    </label>
  );
}

export default App;
