/**
 * Original generative ambient bed, synthesised with the Web Audio API.
 * No samples, no third-party music: a low drone, a slow detuned string-like pad
 * with drifting filters, and a faint airy noise floor through a long reverb.
 * Deliberately has no melody. Never starts on its own: call start() from a click.
 */
export interface Ambient {
  readonly playing: boolean;
  start(): Promise<void>;
  stop(): void;
  setHidden(hidden: boolean): void;
  dispose(): void;
}

export function createAmbient(): Ambient {
  let ctx: AudioContext | undefined;
  let master: GainNode | undefined;
  let sources: AudioScheduledSourceNode[] = [];
  let playing = false;
  let suspendTimer = 0;

  function impulse(c: AudioContext, seconds: number): AudioBuffer {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  function lfo(c: AudioContext, rate: number, depth: number, target: AudioParam) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = rate;
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
    sources.push(o);
  }

  function build(c: AudioContext) {
    master = c.createGain();
    master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    master.connect(comp).connect(c.destination);

    const dry = c.createGain();
    dry.gain.value = 0.8;
    dry.connect(master);
    const reverb = c.createConvolver();
    reverb.buffer = impulse(c, 6);
    const wet = c.createGain();
    wet.gain.value = 0.45;
    reverb.connect(wet).connect(master);
    const bus = c.createGain();
    bus.connect(dry);
    bus.connect(reverb);

    // Low drone
    [55, 82.41, 110, 164.81, 220].forEach((f, i) => {
      const o = c.createOscillator();
      o.type = i === 0 ? "sine" : "triangle";
      o.frequency.value = f;
      o.detune.value = (i - 1) * 4;
      const g = c.createGain();
      g.gain.value = [0.3, 0.22, 0.26, 0.14, 0.09][i]; // upper partials stay audible on small speakers
      o.connect(g).connect(bus);
      o.start();
      sources.push(o);
    });

    // Slow pad: open fifths/octaves, soft saw through a drifting low-pass
    const padFilter = c.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 800;
    padFilter.Q.value = 0.6;
    lfo(c, 0.045, 380, padFilter.frequency);
    padFilter.connect(bus);
    [110, 164.81, 220, 329.63].forEach((f, i) => {
      [-6, 6].forEach((det) => {
        const o = c.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.detune.value = det;
        const g = c.createGain();
        g.gain.value = 0.05;
        lfo(c, 0.06 + i * 0.017, 0.03, g.gain); // slow swells, each voice out of phase
        o.connect(g).connect(padFilter);
        o.start();
        sources.push(o);
      });
    });

    // Airy noise floor
    const nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const nd = nbuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const noise = c.createBufferSource();
    noise.buffer = nbuf;
    noise.loop = true;
    const nf = c.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = 700;
    nf.Q.value = 0.4;
    lfo(c, 0.03, 300, nf.frequency);
    const ng = c.createGain();
    ng.gain.value = 0.03;
    noise.connect(nf).connect(ng).connect(bus);
    noise.start();
    sources.push(noise);
  }

  return {
    get playing() {
      return playing;
    },
    async start() {
      window.clearTimeout(suspendTimer);
      if (!ctx) {
        ctx = new AudioContext();
        build(ctx);
      }
      await ctx.resume();
      const t = ctx.currentTime;
      master!.gain.cancelScheduledValues(t);
      master!.gain.setTargetAtTime(1.0, t, 1.6); // gentle fade-in
      playing = true;
    },
    stop() {
      if (!ctx || !master) return;
      playing = false;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0, t, 0.5); // fade-out
      const c = ctx;
      suspendTimer = window.setTimeout(() => {
        if (!playing) void c.suspend();
      }, 2500);
    },
    setHidden(hidden: boolean) {
      if (!ctx || !playing) return;
      void (hidden ? ctx.suspend() : ctx.resume());
    },
    dispose() {
      window.clearTimeout(suspendTimer);
      sources.forEach((s) => {
        try {
          s.stop();
        } catch {
          /* already stopped */
        }
      });
      sources = [];
      void ctx?.close();
      ctx = undefined;
      playing = false;
    },
  };
}
