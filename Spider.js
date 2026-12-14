// 자기 거미줄을 자유롭게 다니던 거미가, 그 거미줄에 포획된다
class Spider {
  constructor(x, y) {
    this.body = new WebNode(x, y, 4);
    this.state = "walking"; // walking(자유) → caught(포획)
    this.struggleLevel = 0; // 발버둥 정도 0~1
    this.wrapped = 0; // 몸에 감긴 토큰 수
    this.idleFrames = 0; // 가만히 있은 시간
    this.heading = -HALF_PI; // 바라보는 방향
    this.walkCycle = 0; // 다리 움직임 위상
    this.stepDist = 0;
    this.stepped = false; // 이번 프레임에 한 걸음 디뎠는지 (소리용)
  }

  get position() {
    return this.body.position;
  }

  // 감길수록 힘이 빠짐: 1(자유) → 0(완전 포획)
  freedom() {
    return constrain(1 - this.wrapped / MAX_WRAP, 0, 1);
  }

  wrapRadius() {
    return 9 + sqrt(this.wrapped) * 1.3;
  }

  capture(web) {
    this.state = "caught";
    this.body.velocity.mult(0);
    web.attach(this.body);
  }

  struggle() {
    if (this.state !== "caught") return;
    let f = p5.Vector.random2D().mult(random(2, 6) * (0.15 + this.freedom()));
    this.body.applyForce(f);
    this.struggleLevel = min(1, this.struggleLevel + 0.05);
    this.idleFrames = 0;
  }

  update(web, target) {
    this.struggleLevel *= 0.97;
    this.idleFrames++;
    this.stepped = false;

    if (this.state === "walking") {
      // 목표를 향해 걷는다 (steering: 원하는 속도 - 현재 속도)
      let desired = p5.Vector.sub(target, this.position);
      let d = desired.mag();
      desired.setMag(d < 60 ? map(d, 0, 60, 0, 2.4) : 2.4);
      let steer = p5.Vector.sub(desired, this.body.velocity).limit(0.2);
      this.body.applyForce(steer.mult(this.body.mass));

      // 실 위에 머물도록 가장 가까운 실 쪽으로 당김
      let c = web.closestPoint(this.position);
      let toThread = p5.Vector.sub(c.point, this.position).mult(0.05).limit(0.25);
      this.body.applyForce(toThread.mult(this.body.mass));

      this.body.update(0.92);

      let v = this.body.velocity.mag();
      if (v > 0.3) {
        let h = this.body.velocity.heading();
        this.heading += atan2(sin(h - this.heading), cos(h - this.heading)) * 0.2;
      }
      this.walkCycle += v * 0.25;
      this.stepDist += v;
      if (this.stepDist > 16) {
        this.stepDist = 0;
        this.stepped = true;
      }

      web.infect(this.position, 34, 0.006 * v + 0.001); // 지나간 자리가 기록됨
      web.press(this.position, 30, 0.08);
    } else if (this.state === "caught") {
      this.body.applyForce(createVector(0, 0.05 * this.body.mass)); // 몸통은 web.update()에서 움직임
    }
  }

  display() {
    let p = this.position;
    let free = this.freedom();
    push();
    translate(p.x, p.y);
    rotate(this.heading + HALF_PI);

    // 다리 8개: 걸을 땐 번갈아, 발버둥칠 땐 크게 휘젓고, 감길수록 오그라듦
    stroke(225, 215, 200, 230);
    strokeWeight(1.4);
    noFill();
    let legLen = 22 * (0.35 + 0.65 * free);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        let base = map(j, 0, 3, -1.0, 0.9);
        let walk = sin(this.walkCycle + j * HALF_PI + (side > 0 ? PI : 0)) * 0.3;
        let thrash = sin(frameCount * 0.6 + j * 1.7 + side) * (0.08 + this.struggleLevel * 0.6);
        let ang = base + (walk + thrash) * free;
        let dir = createVector(cos(ang) * side, sin(ang));
        let knee = p5.Vector.mult(dir, legLen * 0.55).add(0, -legLen * 0.35);
        let foot = p5.Vector.mult(dir, legLen).add(0, legLen * 0.15);
        line(0, 0, knee.x, knee.y);
        line(knee.x, knee.y, foot.x, foot.y);
      }
    }

    // 몸통: 유기적인 색 ↔ 차가운 데이터 색 대비
    noStroke();
    fill(225, 215, 200);
    ellipse(0, 7, 13, 16); // 배
    ellipse(0, -3, 8, 8); // 머리가슴
    fill(200, 60, 60);
    ellipse(0, 8, 3, 5); // 등 무늬
    pop();
  }
}