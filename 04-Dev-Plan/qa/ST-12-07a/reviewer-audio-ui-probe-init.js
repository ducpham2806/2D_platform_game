(() => {
  const Native = window.AudioContext,
    createSource = BaseAudioContext.prototype.createBufferSource,
    createGain = BaseAudioContext.prototype.createGain,
    connect = AudioNode.prototype.connect,
    setTarget = AudioParam.prototype.setTargetAtTime;
  const contexts = [],
    sources = [],
    gains = [],
    targets = [],
    events = [];
  let id = 0;
  window.AudioContext = class extends Native {
    constructor(...args) {
      super(...args);
      contexts.push(this);
    }
  };
  BaseAudioContext.prototype.createGain = function (...args) {
    const node = createGain.apply(this, args);
    gains.push({ id: ++id, node, master: false });
    return node;
  };
  AudioNode.prototype.connect = function (destination, ...args) {
    if (destination === this.context.destination) {
      const gain = gains.find((g) => g.node === this);
      if (gain) gain.master = true;
    }
    return connect.call(this, destination, ...args);
  };
  AudioParam.prototype.setTargetAtTime = function (value, when, constant) {
    const gain = gains.find((g) => g.node.gain === this);
    if (gain)
      targets.push({ id: gain.id, master: gain.master, value, when, constant });
    return setTarget.call(this, value, when, constant);
  };
  BaseAudioContext.prototype.createBufferSource = function (...args) {
    const node = createSource.apply(this, args),
      entry = {
        id: ++id,
        started: false,
        active: false,
        stops: 0,
        ended: false,
        duration: null,
        loop: false,
      };
    sources.push(entry);
    const start = node.start.bind(node),
      stop = node.stop.bind(node);
    node.start = function (...args) {
      entry.started = true;
      entry.active = true;
      entry.duration = node.buffer?.duration;
      entry.loop = node.loop;
      entry.startAt = this.context.currentTime;
      entry.wallStart = performance.now();
      const result = start(...args);
      if (window.__closeOnNextLongPreview && entry.duration > 0.2) {
        window.__closeOnNextLongPreview = false;
        void window.__reviewLongPreviewStarted?.({ ...entry });
      }
      return result;
    };
    node.stop = function (...args) {
      entry.stops++;
      entry.wallStop = performance.now();
      if (args[0] === undefined || args[0] <= this.context.currentTime)
        entry.active = false;
      return stop(...args);
    };
    node.addEventListener("ended", () => {
      entry.ended = true;
      entry.active = false;
      entry.wallEnd = performance.now();
    });
    return node;
  };
  for (const type of ["cancel", "close"])
    document.addEventListener(
      type,
      (event) => {
        if (event.target?.id === "audio-dialog")
          events.push({
            type,
            wallTime: performance.now(),
            sources: sources.map((s) => ({ ...s })),
          });
      },
      true,
    );
  window.__uiAudioProbe = {
    stats: () => ({
      events: [...events],
      contexts: contexts.map((c) => ({ state: c.state, time: c.currentTime })),
      sources: sources.map((s) => ({ ...s })),
      masterGains: gains
        .filter((g) => g.master)
        .map((g) => ({ id: g.id, value: g.node.gain.value })),
      targets: [...targets],
    }),
  };
})();
