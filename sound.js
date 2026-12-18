// 在“开始”按钮的点击事件中调用 playFinishSound.prepare()，倒计时结束时调用 playFinishSound()。
(function () {
  'use strict';

  let context;

  async function prepare() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;

    let timeout;
    try {
      if (!context || context.state === 'closed') context = new AudioContext();
      if (context.state !== 'running' && context.resume) {
        // 未获得播放权限时，resume() 可能一直等待。避免下次点击时补播过期提示。
        await Promise.race([
          context.resume(),
          new Promise(resolve => { timeout = setTimeout(resolve, 1000); })
        ]);
      }
      return context.state === 'running';
    } catch {
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  function tone(frequency, start, duration, volume) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.gain.linearRampToValueAtTime(0, start + duration + 0.01);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.01);
  }

  // 返回 Promise<boolean>，表示是否成功安排播放。
  async function playFinishSound() {
    if (!(await prepare())) return false;
    try {
      const start = context.currentTime + 0.015;
      // G5 → C6，每个音叠加轻短的高频泛音。
      tone(783.99, start, 0.54, 0.19);
      tone(1567.98, start, 0.16, 0.035);
      tone(1046.5, start + 0.18, 0.85, 0.17);
      tone(2093, start + 0.18, 0.22, 0.03);
      return true;
    } catch {
      return false;
    }
  }

  playFinishSound.prepare = prepare;
  window.playFinishSound = playFinishSound;
})();
