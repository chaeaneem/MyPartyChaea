// 두 마디를 잇는 거미줄 한 가닥 = 훅의 법칙(F = -k·x) 스프링.
// 실은 선이 아니라 '실을 따라 흐르는 코드'로 그려진다.
// data: 0이면 흐릿하게(보이지 않는 거미줄), 1이면 밝고 빠르게(감시·기록된 실).
class Spring {
  constructor(a, b, k = 0.18, restScale = 0.92, code = CODE, data = 0) {
    this.a = a;
    this.b = b;
    this.k = k;
    let d = p5.Vector.dist(a.position, b.position);
    this.rest = d * restScale; // 1보다 작게 → 팽팽한 실
    this.lastStretch = d - this.rest;
    this.energy = 0; // 진동 정도 (0~1) → 밝기
    this.data = data; // 얼마나 데이터가 되었는지 (0~1)
    this.code = code;
    this.offset = floor(random(code.length));
    this.flow = random() < 0.5 ? -1 : 1; // 코드가 흐르는 방향
    this.phase = random(10); // 흐름 위치
  }

  update() {
    let f = p5.Vector.sub(this.b.position, this.a.position);
    let d = f.mag();
    if (d === 0) return;
    let stretch = d - this.rest;
    f.setMag(this.k * stretch);
    this.a.applyForce(f);
    this.b.applyForce(f.mult(-1));

    // 늘어난 길이가 '변하는 만큼' = 진동 → 에너지
    let shake = abs(stretch - this.lastStretch);
    this.energy = max(this.energy * 0.94, constrain(shake * 0.6, 0, 1));
    this.lastStretch = stretch;

    // 데이터가 될수록, 흔들릴수록 코드가 조금 빨리 흐름 (최대 속도 제한 → 포획 때도 너무 빨라지지 않게)
    this.phase += min(0.03 + this.data * 0.05 + this.energy * 0.12, 0.09);
  }

  display() {
    let a = this.a.position;
    let b = this.b.position;
    let d = p5.Vector.dist(a, b);
    let n = floor(d / 11);
    if (n < 1) return;

    noStroke();
    fill(110, 230, 170, 50 + this.data * 150 + this.energy * 150); // 처음부터 살짝 더 잘 보이게

    // 글자들이 실을 따라 미끄러지듯 이동 (글자도 함께 따라감)
    let base = floor(this.phase);
    let frac = this.phase - base;
    let len = this.code.length;
    for (let i = 0; i < n; i++) {
      let u = (i + frac) / n;
      if (this.flow < 0) u = 1 - u;
      let idx = (((this.offset + i - base) % len) + len) % len;
      text(this.code[idx], lerp(a.x, b.x, u), lerp(a.y, b.y, u));
    }
  }
}