// 데이터/서버 느낌의 소리 (p5.sound)
// hum: 서버실 웅웅거림 — 감시가 커질수록 커지고, 두 음이 어긋나 불안하게 맥놀이
// whine: 아주 높은 전자음 — 감시가 심해질 때 귀에 거슬리게
// tick: 걸을 때 타자 소리 / blip: 데이터가 감길 때 삐빅 / glitch: 발버둥 칠 때 지직거림
class DataSound {
  constructor() {
    this.started = false;
    this.muted = false;
    this.lastBlip = 0;

    this.hum = new p5.Oscillator(82, "sine");
    this.hum2 = new p5.Oscillator(86.5, "sine");
    this.whine = new p5.Oscillator(3100, "sine");
    this.tick = new p5.Oscillator(700, "square");
    this.blip = new p5.Oscillator(1760, "square");
    this.glitch = new p5.Oscillator(200, "square");

    this.all = [this.hum, this.hum2, this.whine, this.tick, this.blip, this.glitch];
    for (let s of this.all) s.amp(0.0001, 0);
  }

  // 브라우저는 사용자가 클릭/키를 눌러야 소리를 허용함
  start() {
    if (this.started) return;
    userStartAudio();
    for (let s of this.all) s.start();
    this.started = true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) for (let s of this.all) s.amp(0.0001, 0.1);
  }

  // 상태에 따라 배경음 볼륨 조절 (4프레임마다)
  update(watched) {
    if (!this.started || this.muted || frameCount % 4 !== 0) return;
    this.hum.amp(0.04 + watched * 0.12, 0.2);
    this.hum2.amp(0.0001 + watched * 0.1, 0.2);
    this.whine.amp(0.0001 + watched * watched * 0.012, 0.2);
  }

  ping(osc, freq, vol, ms) {
    if (!this.started || this.muted) return;
    osc.freq(freq);
    osc.amp(vol, 0.005);
    setTimeout(() => osc.amp(0.0001, 0.03), ms);
  }

  typeTick() {
    this.ping(this.tick, random(500, 900), 0.03, 15);
  }

  dataBlip() {
    if (frameCount - this.lastBlip < 3) return;
    this.lastBlip = frameCount;
    this.ping(this.blip, random([1320, 1568, 1760, 2093, 2637]), 0.04, 25);
  }

  // 발버둥: 낮은 디지털 지직거림
  struggle(level) {
    if (level < 0.15 || frameCount % 3 !== 0) return;
    this.ping(this.glitch, random(60, 320), 0.02 + level * 0.04, 20);
  }

  // 포획되는 순간: 높은 음이 뚝 떨어짐
  capture() {
    this.sweep(1400, 160);
  }

  // 탈출하는 순간: 낮은 음이 솟구침
  escape() {
    this.sweep(160, 1600);
  }

  sweep(from, to) {
    if (!this.started || this.muted) return;
    this.tick.freq(from);
    this.tick.freq(to, 0.6);
    this.tick.amp(0.08, 0.01);
    setTimeout(() => this.tick.amp(0.0001, 0.2), 600);
  }
}