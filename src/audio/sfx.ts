/** 纯 Web Audio 合成音效（无任何外部音频文件） */

type Kind =
  | "click"
  | "deal"
  | "play"
  | "discard"
  | "chip"
  | "joker"
  | "score"
  | "win"
  | "lose"
  | "buy"
  | "sell"
  | "destroy"
  | "start"
  | "fail";

let sharedCtx: AudioContext | null = null;

/** 全局共用一个 AudioContext（音效与 BGM 都走它） */
export function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return null;
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") void sharedCtx.resume();
  return sharedCtx;
}

class Sfx {
  enabled = true;
  volume = 0.35;

  private ac(): AudioContext | null {
    return audioContext();
  }

  private tone(
    freq: number,
    dur: number,
    opts: { type?: OscillatorType; gain?: number; slide?: number; delay?: number } = {},
  ) {
    const ctx = this.ac();
    if (!ctx) return;
    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type ?? "square";
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * opts.slide), t0 + dur);
    const peak = (opts.gain ?? 0.3) * this.volume;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, gain = 0.2, delay = 0) {
    const ctx = this.ac();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = gain * this.volume;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 800;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t0);
  }

  play(kind: Kind) {
    if (!this.enabled) return;
    try {
      switch (kind) {
        case "click":
          this.tone(620, 0.05, { type: "triangle", gain: 0.18 });
          break;
        case "deal":
          this.noise(0.09, 0.18);
          this.tone(320, 0.06, { type: "triangle", gain: 0.12 });
          break;
        case "play":
          this.noise(0.07, 0.22);
          this.tone(220, 0.09, { type: "sawtooth", gain: 0.14, slide: 0.6 });
          break;
        case "discard":
          this.noise(0.12, 0.14);
          this.tone(180, 0.1, { type: "sine", gain: 0.1, slide: 1.4 });
          break;
        case "chip":
          this.tone(880, 0.045, { type: "square", gain: 0.11 });
          this.tone(1320, 0.03, { type: "square", gain: 0.05, delay: 0.02 });
          break;
        case "joker":
          this.tone(660, 0.08, { type: "triangle", gain: 0.16 });
          this.tone(990, 0.08, { type: "triangle", gain: 0.12, delay: 0.05 });
          break;
        case "score":
          [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, { type: "square", gain: 0.14, delay: i * 0.05 }));
          break;
        case "win":
          [523, 659, 784, 1046, 1318].forEach((f, i) =>
            this.tone(f, 0.16, { type: "triangle", gain: 0.16, delay: i * 0.07 }),
          );
          break;
        case "lose":
          [440, 370, 294, 220].forEach((f, i) => this.tone(f, 0.2, { type: "sawtooth", gain: 0.14, delay: i * 0.1 }));
          break;
        case "fail":
          this.tone(180, 0.16, { type: "sawtooth", gain: 0.1, slide: 0.5 });
          break;
        case "buy":
          this.tone(1046, 0.07, { type: "square", gain: 0.14 });
          this.tone(1568, 0.1, { type: "square", gain: 0.1, delay: 0.06 });
          break;
        case "sell":
          this.tone(1318, 0.06, { type: "triangle", gain: 0.12 });
          this.tone(880, 0.09, { type: "triangle", gain: 0.1, delay: 0.05 });
          break;
        case "destroy":
          this.noise(0.2, 0.24);
          this.tone(90, 0.18, { type: "sawtooth", gain: 0.16, slide: 0.4 });
          break;
        case "start":
          [392, 523, 659].forEach((f, i) => this.tone(f, 0.14, { type: "triangle", gain: 0.14, delay: i * 0.06 }));
          break;
      }
    } catch {
      /* 忽略音频错误 */
    }
  }
}

export const sfx = new Sfx();
