// 두 마디를 잇는 거미줄 한 가닥 = 훅의 법칙(F = -k·x) 스프링.
// 실 자체는 선이 아니라 '코드 글자'로 그려진다.
class Spring {
  constructor(a, b, k = 0.18, restScale = 0.92, code = CODE) {
    this.a = a;
    this.b = b;
    this.k = k;
    let d = p5.Vector.dist(a.position, b.position);
    this.rest = d * restScale; // 1보다 작게 → 팽팽한 실
    this.lastStretch = d - this.rest;
    this.energy = 0; // 진동 정도 (0~1) → 밝기
    this.code = code;
    this.offset = floor(random(code.length));
    this.flow = random() < 0.5 ? -1 : 1; // 데이터가 흐르는 방향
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
  }

  display() {
    let a = this.a.position;
    let b = this.b.position;
    let d = p5.Vector.dist(a, b);

    stroke(90, 210, 160, 18 + this.energy * 80);
    strokeWeight(1);
    line(a.x, a.y, b.x, b.y);

    // 실을 따라 글자 배치. 진동할수록 밝고 빠르게 흐름
    let n = floor(d / 10);
    if (n < 1) return;
    noStroke();
    fill(110, 230, 170, 55 + this.energy * 200);
    let shift = floor(frameCount * (0.08 + this.energy * 0.8)) * this.flow;
    let len = this.code.length;
    for (let i = 0; i < n; i++) {
      let t = (i + 0.5) / n;
      let idx = (((this.offset + i + shift) % len) + len) % len;
      text(this.code[idx], lerp(a.x, b.x, t), lerp(a.y, b.y, t));
    }
  }
}