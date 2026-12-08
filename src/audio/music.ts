/**
 * 纯 Web Audio 合成的循环 BGM（零外部音频文件）。
 * lo-fi 风格的 Am7 - Fmaj7 - Cmaj7 - G 四小节循环：铺底 pad + 拨弦琶音 + 贝斯 + 轻打点。
 */
import { audioContext } from "./sfx";

type Chord = { bass: number; notes: number[] };

const A2 = 110,
  F2 = 87.31,
  C3 = 130.81,
  G2 = 98;

const PROGRESSION: Chord[] = [
  { bass: A2, notes: [220, 261.63, 329.63, 392] }, // Am7
  { bass: F2, notes: [174.61, 220, 261.63, 329.63] }, // Fmaj7
  { bass: C3, notes: [261.63, 329.63, 392, 493.88] }, // Cmaj7
  { bass: G2, notes: [196, 246.94, 293.66, 349.23] }, // G
];

const BPM = 74;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

class Bgm {
  enabled = typeof localStorage === "undefined" ? true : localStorage.getItem("pp-bgm") !== "0";
  volume = 0.5;
  private timer: number | null = null;
  private master: GainNode | null = null;
  private nextTime = 0;
  private bar = 0;
  playing = false;

  toggle() {
    if (this.playing) this.stop();
    else this.start();
    this.enabled = this.playing;
    try {
      localStorage.setItem("pp-bgm", this.playing ? "1" : "0");
    } catch {
      /* 忽略隐私模式写失败 */
    }
    return this.playing;
  }

  start() {
    if (this.playing) return;
    const ctx = audioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2600;
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.5 * this.volume, ctx.currentTime + 1.6);
    master.connect(filter).connect(ctx.destination);
    this.master = master;
    this.nextTime = ctx.currentTime + 0.15;
    this.bar = 0;
    this.playing = true;
    this.timer = window.setInterval(() => this.tick(), 100);
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  private onVisibility = () => {
    if (!this.playing) return;
    const ctx = audioContext();
    if (!ctx) return;
    if (document.hidden) {
      // 后台标签页计时器会被节流，直接淡出并停调度，回来再续
      if (this.timer !== null) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      if (this.master) {
        const t = ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setValueAtTime(this.master.gain.value, t);
        this.master.gain.linearRampToValueAtTime(0, t + 0.4);
      }
    } else if (this.master) {
      const t = ctx.currentTime;
      this.nextTime = t + 0.15;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(0, t);
      this.master.gain.linearRampToValueAtTime(0.5 * this.volume, t + 0.8);
      if (this.timer === null) this.timer = window.setInterval(() => this.tick(), 100);
    }
  };

  stop() {
    document.removeEventListener("visibilitychange", this.onVisibility);
    const ctx0 = audioContext();
    if (ctx0 && this.master) {
      const t = ctx0.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(0, t + 0.4);
    }
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    const ctx = audioContext();
    const master = this.master;
    if (ctx && master) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + 0.6);
      window.setTimeout(() => master.disconnect(), 900);
    }
    this.master = null;
    this.playing = false;
  }

  /** 前瞻调度：一直铺满未来 0.6 秒 */
  private tick() {
    const ctx = audioContext();
    if (!ctx || !this.master) return;
    while (this.nextTime < ctx.currentTime + 0.6) {
      this.scheduleBar(ctx, this.nextTime, this.bar);
      this.nextTime += BAR;
      this.bar = (this.bar + 1) % PROGRESSION.length;
    }
  }

  private scheduleBar(ctx: AudioContext, t0: number, index: number) {
    const chord = PROGRESSION[index];
    // 铺底 pad：每个和弦音两路轻微失谐
    chord.notes.forEach((f, i) => {
      for (const detune of [-6, 6]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.detune.value = detune;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.05 / (i + 1.6), t0 + BAR * 0.35);
        g.gain.linearRampToValueAtTime(0.0001, t0 + BAR * 1.02);
        osc.connect(g).connect(this.master!);
        osc.start(t0);
        osc.stop(t0 + BAR * 1.05);
      }
    });

    // 贝斯：1、3 拍
    for (const beat of [0, 2]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = chord.bass;
      const t = t0 + beat * BEAT;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.13, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + BEAT * 0.9);
      osc.connect(g).connect(this.master!);
      osc.start(t);
      osc.stop(t + BEAT);
    }

    // 拨弦琶音：八分音符，音序上行再下行
    const seq = [0, 1, 2, 3, 2, 1, 2, 3];
    seq.forEach((step, i) => {
      const f = chord.notes[step] * 2;
      const t = t0 + (i * BEAT) / 2;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(g).connect(this.master!);
      osc.start(t);
      osc.stop(t + 0.3);
    });

    // 轻打点：每拍一下 hi-hat 噪声
    for (let beat = 0; beat < 4; beat++) {
      const t = t0 + beat * BEAT;
      const len = Math.floor(ctx.sampleRate * 0.05);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 6000;
      const g = ctx.createGain();
      g.gain.value = beat % 2 === 0 ? 0.05 : 0.028;
      src.connect(hp).connect(g).connect(this.master!);
      src.start(t);
    }
  }
}

export const bgm = new Bgm();

/** 浏览器要求用户手势后才能出声：全局只挂一次 */
export function armBgmOnFirstGesture() {
  if (typeof window === "undefined") return;
  const kick = () => {
    window.removeEventListener("pointerdown", kick);
    if (bgm.enabled && !bgm.playing) bgm.start();
  };
  window.addEventListener("pointerdown", kick, { once: true });
}
