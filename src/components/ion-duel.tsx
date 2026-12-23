import { useEffect, useReducer, useRef, useState } from "react";
import { FlaskConical, Home, Pause, Play, RotateCcw, Swords, Volume2, VolumeX } from "lucide-react";
import { REACTIONS, type Rxn } from "@/data/reactions";

type Pace = "steady" | "fast";
type Phase = "title" | "fight" | "paused" | "flash" | "end";
type Side = "you" | "them";

type LogItem = {
  title: string;
  molecular: string;
  ionic: string;
  ok: boolean;
};

type Flash = { side: Side; dmg: number; line: string };

type State = {
  phase: Phase;
  pace: Pace;
  matchId: number;
  deck: Rxn[];
  index: number;
  youHp: number;
  oppHp: number;
  combo: number;
  bestCombo: number;
  hits: number;
  taken: number;
  misses: number;
  wrongs: string[];
  options: string[];
  thinkSec: number;
  flash: Flash | null;
  log: LogItem[];
  shake: Side | null;
  result: Side | "draw" | null;
};

type Action =
  | { type: "pace"; pace: Pace }
  | { type: "start" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "home" }
  | { type: "pick"; text: string }
  | { type: "opp" }
  | { type: "advance" }
  | { type: "clear-shake" };

const SELF_HIT = 8;

function shuffle<T>(list: T[]): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = next[i];
    next[i] = next[j]!;
    next[j] = swap!;
  }
  return next;
}

function thinkSeconds(pace: Pace, index: number) {
  const floor = pace === "fast" ? 3.2 : 5.2;
  const spread = pace === "fast" ? 1.6 : 2.4;
  const ramp = Math.min(index, 8) * 0.1;
  return Math.max(2.8, floor + Math.random() * spread - ramp);
}

function playerDamage(charge: number, combo: number, clean: boolean) {
  const speed = 1 - Math.min(1, Math.max(0, charge));
  const base = 14 + Math.round(16 * speed);
  const mult = clean ? 1 + Math.min(combo, 5) * 0.12 : 1;
  return Math.max(12, Math.round(base * mult));
}

function opponentDamage() {
  return 16 + Math.floor(Math.random() * 8);
}

function freshRound(deck: Rxn[], index: number, pace: Pace) {
  const rx = deck[index]!;
  return {
    index,
    wrongs: [] as string[],
    options: shuffle([rx.ionic, ...rx.traps]),
    thinkSec: thinkSeconds(pace, index),
    flash: null as Flash | null,
    shake: null as Side | null,
  };
}

function initial(): State {
  return {
    phase: "title",
    pace: "steady",
    matchId: 0,
    deck: REACTIONS,
    index: 0,
    youHp: 100,
    oppHp: 100,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    taken: 0,
    misses: 0,
    wrongs: [],
    options: [],
    thinkSec: 4,
    flash: null,
    log: [],
    shake: null,
    result: null,
  };
}

function reduce(state: State, action: Action, charge: number): State {
  if (action.type === "pace") {
    if (state.phase !== "title") return state;
    return { ...state, pace: action.pace };
  }
  if (action.type === "clear-shake") return { ...state, shake: null };
  if (action.type === "start") {
    const deck = shuffle(REACTIONS);
    return {
      ...initial(),
      phase: "fight",
      pace: state.pace,
      matchId: state.matchId + 1,
      deck,
      ...freshRound(deck, 0, state.pace),
    };
  }
  if (action.type === "pause") {
    return state.phase === "fight" ? { ...state, phase: "paused" } : state;
  }
  if (action.type === "resume") {
    return state.phase === "paused" ? { ...state, phase: "fight" } : state;
  }
  if (action.type === "home") {
    return { ...initial(), pace: state.pace, matchId: state.matchId };
  }
  if (action.type === "pick") {
    if (state.phase !== "fight") return state;
    const rx = state.deck[state.index];
    if (!rx || state.wrongs.includes(action.text)) return state;
    if (action.text !== rx.ionic) {
      const youHp = Math.max(0, state.youHp - SELF_HIT);
      const done = youHp <= 0;
      return {
        ...state,
        youHp,
        misses: state.misses + 1,
        combo: 0,
        wrongs: [...state.wrongs, action.text],
        shake: "you",
        phase: done ? "flash" : "fight",
        result: done ? "them" : state.result,
        flash: done ? { side: "you", dmg: SELF_HIT, line: "写错，血量见底" } : state.flash,
        log: done
          ? [...state.log, { title: rx.title, molecular: rx.molecular, ionic: rx.ionic, ok: false }]
          : state.log,
      };
    }
    const clean = state.wrongs.length === 0;
    const dmg = playerDamage(charge, state.combo, clean);
    const combo = state.combo + 1;
    const oppHp = Math.max(0, state.oppHp - dmg);
    return {
      ...state,
      oppHp,
      combo,
      bestCombo: Math.max(state.bestCombo, combo),
      hits: state.hits + 1,
      phase: "flash",
      shake: "them",
      flash: { side: "them", dmg, line: clean && combo > 1 ? `${combo} 连击` : "抢先写对" },
      result: oppHp <= 0 ? "you" : state.result,
      log: [...state.log, { title: rx.title, molecular: rx.molecular, ionic: rx.ionic, ok: true }],
    };
  }
  if (action.type === "opp") {
    if (state.phase !== "fight") return state;
    const rx = state.deck[state.index];
    if (!rx) return state;
    const dmg = opponentDamage();
    const youHp = Math.max(0, state.youHp - dmg);
    return {
      ...state,
      youHp,
      combo: 0,
      taken: state.taken + 1,
      phase: "flash",
      shake: "you",
      flash: { side: "you", dmg, line: "对手先写完" },
      result: youHp <= 0 ? "them" : state.result,
      log: [...state.log, { title: rx.title, molecular: rx.molecular, ionic: rx.ionic, ok: false }],
    };
  }
  if (action.type === "advance") {
    if (state.phase !== "flash") return state;
    const finished =
      state.youHp <= 0 || state.oppHp <= 0 || state.index + 1 >= state.deck.length;
    if (finished) {
      const result =
        state.youHp === state.oppHp ? "draw" : state.youHp > state.oppHp ? "you" : "them";
      return { ...state, phase: "end", result, shake: null, flash: state.flash };
    }
    return {
      ...state,
      phase: "fight",
      ...freshRound(state.deck, state.index + 1, state.pace),
    };
  }
  return state;
}

let audioCtx: AudioContext | null = null;

function tone(freq: number, dur: number, type: OscillatorType, gain = 0.04) {
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") void audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.value = gain;
  amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

function unlockAudio() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") void audioCtx.resume();
}

export function IonDuel() {
  const chargeRef = useRef(0);
  const [charge, setCharge] = useState(0);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const [record, setRecord] = useState({ wins: 0, bestCombo: 0 });
  const savedMatch = useRef(0);

  const [state, dispatch] = useReducer(
    (s: State, a: Action) => reduce(s, a, chargeRef.current),
    undefined,
    initial,
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ion-duel-v1");
      if (!raw) return;
      const parsed = JSON.parse(raw) as { wins?: unknown; bestCombo?: unknown; muted?: unknown };
      const safeCount = (value: unknown) =>
        typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
      setRecord({ wins: safeCount(parsed.wins), bestCombo: safeCount(parsed.bestCombo) });
      if (typeof parsed.muted === "boolean") {
        mutedRef.current = parsed.muted;
        setMuted(parsed.muted);
      }
    } catch {
      /* ignore broken storage */
    }
  }, []);

  useEffect(() => {
    chargeRef.current = 0;
    setCharge(0);
  }, [state.index, state.matchId]);

  useEffect(() => {
    if (state.phase !== "fight") return;
    let frame = 0;
    let last = performance.now();
    let value = chargeRef.current;
    let sent = false;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      value = Math.min(1, value + dt / state.thinkSec);
      chargeRef.current = value;
      setCharge(value);
      if (value >= 1 && !sent) {
        sent = true;
        dispatch({ type: "opp" });
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [state.phase, state.index, state.thinkSec, state.matchId]);

  useEffect(() => {
    if (state.phase !== "flash") return;
    const timer = window.setTimeout(() => dispatch({ type: "advance" }), 1280);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.index, state.matchId, state.youHp, state.oppHp]);

  useEffect(() => {
    if (!state.shake) return;
    const timer = window.setTimeout(() => dispatch({ type: "clear-shake" }), 320);
    return () => window.clearTimeout(timer);
  }, [state.shake, state.misses, state.hits, state.taken]);

  useEffect(() => {
    if (state.phase !== "end" || savedMatch.current === state.matchId) return;
    savedMatch.current = state.matchId;
    setRecord((prev) => {
      const next = {
        wins: prev.wins + (state.result === "you" ? 1 : 0),
        bestCombo: Math.max(prev.bestCombo, state.bestCombo),
      };
      try {
        localStorage.setItem("ion-duel-v1", JSON.stringify({ ...next, muted: mutedRef.current }));
      } catch {
        /* 游戏仍可在禁用本地存储的浏览器中运行 */
      }
      return next;
    });
  }, [state.phase, state.matchId, state.result, state.bestCombo]);

  useEffect(() => {
    if (mutedRef.current || state.misses === 0 || state.phase !== "fight") return;
    tone(150, 0.12, "sawtooth", 0.035);
  }, [state.misses, state.phase]);

  useEffect(() => {
    if (mutedRef.current || !state.flash) return;
    if (state.flash.side === "them") tone(520, 0.12, "triangle", 0.05);
    else tone(180, 0.16, "sawtooth", 0.04);
  }, [state.flash, state.hits, state.taken, state.youHp]);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) dispatch({ type: "pause" });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat) return;
      if (state.phase === "title" && event.code === "Space") {
        event.preventDefault();
        begin();
        return;
      }
      if (state.phase === "end" && event.code === "Space") {
        event.preventDefault();
        begin();
        return;
      }
      if (state.phase === "paused") {
        if (event.key === "Escape" || event.key.toLowerCase() === "p" || event.code === "Space") {
          event.preventDefault();
          dispatch({ type: "resume" });
        }
        return;
      }
      if (state.phase !== "fight") return;
      if (event.key === "Escape" || event.key.toLowerCase() === "p") {
        event.preventDefault();
        dispatch({ type: "pause" });
        return;
      }
      const n = Number(event.key);
      if (n >= 1 && n <= 4) {
        const text = state.options[n - 1];
        if (text) dispatch({ type: "pick", text });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.options]);

  const rx = state.deck[state.index];
  const missed = state.log.filter((item) => !item.ok);

  function begin() {
    unlockAudio();
    if (!mutedRef.current) tone(660, 0.08, "square", 0.03);
    dispatch({ type: "start" });
  }

  function toggleMute() {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    try {
      localStorage.setItem(
        "ion-duel-v1",
        JSON.stringify({ ...record, muted: mutedRef.current }),
      );
    } catch {
      /* 静音仍在当前页面生效 */
    }
    if (!mutedRef.current) {
      unlockAudio();
      tone(440, 0.06, "square", 0.03);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-4 px-4 py-5 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="size-5 text-acid" aria-hidden />
          <p className="text-lg font-semibold tracking-tight">离子对决</p>
        </div>
        <div className="flex items-center gap-2">
          {state.phase === "fight" || state.phase === "paused" ? (
            <button
              type="button"
              onClick={() => dispatch({ type: state.phase === "fight" ? "pause" : "resume" })}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-fg transition-colors hover:border-acid"
              aria-label={state.phase === "fight" ? "暂停对决" : "继续对决"}
            >
              {state.phase === "fight" ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-fg transition-colors hover:border-acid"
            aria-label={muted ? "打开声音" : "关闭声音"}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      </header>

      {state.phase === "title" ? (
        <Title
          pace={state.pace}
          wins={record.wins}
          bestCombo={record.bestCombo}
          onPace={(pace) => dispatch({ type: "pace", pace })}
          onStart={begin}
        />
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3">
            <Bench
              name="你"
              hp={state.youHp}
              tone="you"
              shake={state.shake === "you"}
              note={state.combo > 1 ? `${state.combo} 连击` : "抢先写对就攻击"}
              float={state.flash?.side === "you" ? `-${state.flash.dmg}` : null}
            />
            <Bench
              name="对手"
              hp={state.oppHp}
              tone="them"
              shake={state.shake === "them"}
              note={state.phase === "fight" ? "正在写" : "停笔"}
              charge={state.phase === "fight" ? charge : 0}
              float={state.flash?.side === "them" ? `-${state.flash.dmg}` : null}
            />
          </section>

          {state.phase === "paused" ? (
            <Paused
              onResume={() => dispatch({ type: "resume" })}
              onAgain={begin}
              onHome={() => dispatch({ type: "home" })}
            />
          ) : state.phase === "end" || !rx ? (
            <Result
              result={state.result}
              hits={state.hits}
              taken={state.taken}
              misses={state.misses}
              missed={missed}
              onAgain={begin}
            />
          ) : (
            <section className="flex flex-col gap-3">
              <article className="rounded-2xl border border-line bg-surface px-4 py-4">
                <div className="flex items-center justify-between gap-3 text-sm text-muted">
                  <span>
                    {rx.kind} · {state.index + 1}/{state.deck.length}
                  </span>
                  <span className="hidden sm:inline">键盘 1–4</span>
                </div>
                <h1 className="mt-2 text-xl font-semibold">{rx.title}</h1>
                <p className="mt-2 text-base leading-relaxed text-fg">{rx.molecular}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  选出离子方程式。强酸、强碱、可溶盐拆开；沉淀、气体、水、弱酸、氧化物不拆。
                </p>
              </article>

              {state.flash ? (
                <p
                  aria-live="polite"
                  className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    state.flash.side === "them" ? "bg-acid text-acid-ink" : "bg-hit text-hit-ink"
                  }`}
                >
                  {state.flash.line}。{rx.ionic}
                  <span className="mt-1 block opacity-80">{rx.tip}</span>
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {state.options.map((option, i) => {
                  const wrong = state.wrongs.includes(option);
                  const right = state.phase === "flash" && option === rx.ionic;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={state.phase !== "fight" || wrong}
                      onClick={() => dispatch({ type: "pick", text: option })}
                      className={`min-h-14 rounded-xl border px-3 py-3 text-left text-base leading-snug disabled:cursor-default ${
                        right
                          ? "border-acid bg-acid text-acid-ink"
                          : wrong
                            ? "border-hit bg-slip text-muted"
                            : "border-line bg-slip text-fg hover:border-acid"
                      }`}
                    >
                      <span className="mr-2 text-sm opacity-70">{i + 1}</span>
                      {option}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function Paused({
  onResume,
  onAgain,
  onHome,
}: {
  onResume: () => void;
  onAgain: () => void;
  onHome: () => void;
}) {
  return (
    <section className="flex flex-1 flex-col justify-center py-8" aria-live="polite">
      <article className="rounded-2xl border border-line bg-surface px-5 py-6 text-center">
        <Pause className="mx-auto size-7 text-acid" aria-hidden />
        <h1 className="mt-3 text-3xl font-semibold">对决已暂停</h1>
        <p className="mt-2 text-base text-muted">对手的答题进度也停住了，准备好再继续。</p>
        <div className="mt-6 grid gap-2">
          <button
            type="button"
            onClick={onResume}
            autoFocus
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-acid px-5 text-base font-semibold text-acid-ink transition-transform hover:-translate-y-0.5"
          >
            <Play className="size-4" aria-hidden />
            继续对决
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAgain}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-slip px-3 text-sm text-fg transition-colors hover:border-acid"
            >
              <RotateCcw className="size-4" aria-hidden />
              重新开局
            </button>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-slip px-3 text-sm text-fg transition-colors hover:border-acid"
            >
              <Home className="size-4" aria-hidden />
              返回首页
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}

function Title({
  pace,
  wins,
  bestCombo,
  onPace,
  onStart,
}: {
  pace: Pace;
  wins: number;
  bestCombo: number;
  onPace: (pace: Pace) => void;
  onStart: () => void;
}) {
  return (
    <section className="flex flex-1 flex-col justify-center gap-5 py-6">
      <div className="flex flex-col gap-3">
        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted">
          <Swords className="size-4 text-acid" aria-hidden />
          21 条，置换 8 · 复分解 13
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">跟对手抢写离子方程式</h1>
        <p className="max-w-xl text-base leading-relaxed text-muted">
          屏幕给出化学方程式，你和对手同时改写成离子方程式。你先选对，就扣对手的血；对手先写完，就扣你的血。写错会反噬自己。
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <PaceButton active={pace === "steady"} onClick={() => onPace("steady")} label="对手手速 · 普通" />
        <PaceButton active={pace === "fast"} onClick={() => onPace("fast")} label="对手手速 · 很快" />
      </div>
      <button
        type="button"
        onClick={onStart}
        className="inline-flex h-12 items-center justify-center rounded-xl bg-acid px-5 text-base font-semibold text-acid-ink"
      >
        开始对决
      </button>
      <p className="text-sm text-muted">
        本机胜场 {wins} · 最高连击 {bestCombo}
      </p>
      <p className="text-sm text-muted">空格开始 · 数字键 1–4 作答 · P / Esc 暂停</p>
    </section>
  );
}

function PaceButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-12 rounded-xl border px-3 text-sm ${
        active ? "border-acid bg-acid text-acid-ink" : "border-line bg-surface text-fg"
      }`}
    >
      {label}
    </button>
  );
}

function Bench({
  name,
  hp,
  tone,
  shake,
  note,
  charge,
  float,
}: {
  name: string;
  hp: number;
  tone: Side;
  shake: boolean;
  note: string;
  charge?: number;
  float: string | null;
}) {
  const bar = tone === "you" ? "bg-acid" : "bg-hit";
  return (
    <article
      className={`relative rounded-2xl border border-line bg-surface px-3 py-3 ${
        shake ? (tone === "you" ? "shake-you" : "shake-them") : ""
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">{name}</h2>
        <p className="text-sm tabular-nums">
          {float ? (
            <span className={`mr-2 font-semibold ${tone === "you" ? "text-hit" : "text-acid"}`}>{float}</span>
          ) : null}
          <span className="text-muted">{hp}</span>
        </p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label={`${name}血量`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={hp}
      >
        <div className={`hp-fill h-full ${bar}`} style={{ width: `${hp}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">{note}</p>
      {typeof charge === "number" ? (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-hit" style={{ width: `${Math.round(charge * 100)}%` }} />
        </div>
      ) : null}
    </article>
  );
}

function Result({
  result,
  hits,
  taken,
  misses,
  missed,
  onAgain,
}: {
  result: Side | "draw" | null;
  hits: number;
  taken: number;
  misses: number;
  missed: LogItem[];
  onAgain: () => void;
}) {
  const headline = result === "you" ? "你赢了" : result === "them" ? "对手赢了" : "血量相同";
  return (
    <section className="flex flex-col gap-4">
      <article className="rounded-2xl border border-line bg-surface px-4 py-5">
        <h1 className="text-3xl font-semibold">{headline}</h1>
        <p className="mt-2 text-base text-muted">
          抢中 {hits} · 被抢 {taken} · 写错 {misses}
        </p>
        <button
          type="button"
          onClick={onAgain}
          className="mt-4 inline-flex h-12 items-center gap-2 rounded-xl bg-acid px-5 text-base font-semibold text-acid-ink"
        >
          <RotateCcw className="size-4" aria-hidden />
          再来一局
        </button>
      </article>
      {missed.length > 0 ? (
        <article className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">这局没抢到的</h2>
          <ul className="flex flex-col gap-2">
            {missed.map((item) => (
              <li key={`${item.title}-${item.ionic}`} className="rounded-xl border border-line bg-slip px-3 py-3">
                <p className="text-sm text-muted">{item.title}</p>
                <p className="mt-1 text-sm">{item.molecular}</p>
                <p className="mt-1 text-base text-acid">{item.ionic}</p>
              </li>
            ))}
          </ul>
        </article>
      ) : (
        <p className="text-sm text-muted">这局每一条都是你先写对的。</p>
      )}
    </section>
  );
}
