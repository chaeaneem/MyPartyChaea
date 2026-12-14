// 자기 거미줄을 자유롭게 다니던 거미가 그 거미줄에 포획되고,
// 발버둥쳐 빠져나와도 다시 포획된다.
class Spider {
  constructor(x, y) {
    this.body = new WebNode(x, y, 4);
    this.state = "walking"; // walking(자유) ⇄ caught(포획)
    this.struggleLevel = 0; // 발버둥 정도 0~1
    this.escapeMeter = 0; // 탈출 게이지 0~1
    this.cooldown = 0; // 탈출 직후 잠깐은 잡히지 않음
    this.wrapped = 0; // 몸에 감긴 토큰 수
    this.idleFrames = 0;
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
    this.escapeMeter = 0;
    web.attach(this.body);
  }

  // 실을 끊고 빠져나옴
  release(web) {
    web.detach(this.body);
    this.state = "walking";
    this.wrapped = 0;
    this.escapeMeter = 0;
    this.cooldown = 180;
    this.body.velocity = p5.Vector.random2D().mult(4);
  }

  struggle() {
    if (this.state !== "caught") return;
    let f = p5.Vector.random2D().mult(random(2, 6) * (0.15 + this.freedom()));
    this.body.applyForce(f);
    this.struggleLevel = min(1, this.struggleLevel + 0.05);
    // 덜 감겼을수록 빨리 탈출
    this.escapeMeter = min(1, this.escapeMeter + 0.006 + 0.01 * this.freedom());
    this.idleFrames = 0;
  }

  update(web, target) {
    this.struggleLevel *= 0.97;
    this.idleFrames++;
    this.stepped = false;
    if (this.cooldown > 0) this.cooldown--;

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
      if (this.idleFrames > 1) this.escapeMeter = max(0, this.escapeMeter - 0.0015); // 가만히 있으면 게이지가 줄어듦
    }
  }

  // watched: 감시 정도 → 몸이 데이터 색으로 물듦
  display(watched = 0) {
    let p = this.position;
    let free = this.freedom();
    let g = constrain(watched * 1.8, 0, 1);
    let col = [lerp(225, 120, g), lerp(215, 235, g), lerp(200, 180, g)];

    push();
    translate(p.x, p.y);
    rotate(this.heading + HALF_PI);
    scale(1.3);

    // 발버둥칠 때 글리치(색수차)
    if (this.struggleLevel > 0.15) {
      let j = this.struggleLevel * 4;
      this.drawShape([255, 60, 90], 120 * this.struggleLevel, free, random(-j, j), 0);
      this.drawShape([60, 200, 255], 120 * this.struggleLevel, free, random(-j, j), 0);
    }
    this.drawShape(col, 235, free, 0, 0);
    pop();
  }

  drawShape(col, alpha, free, dx, dy) {
    push();
    translate(dx, dy);

    // 다리 8개: 관절이 점(노드)으로 표시된 와이어프레임
    let legLen = 24 * (0.35 + 0.65 * free);
    strokeWeight(1);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        let base = map(j, 0, 3, -1.05, 0.95);
        let walk = sin(this.walkCycle + j * HALF_PI + (side > 0 ? PI : 0)) * 0.3;
        let thrash = sin(frameCount * 0.6 + j * 1.7 + side) * (0.08 + this.struggleLevel * 0.6);
        let ang = base + (walk + thrash) * free;
        let dir = createVector(cos(ang) * side, sin(ang));
        let j1 = p5.Vector.mult(dir, legLen * 0.3).add(0, -legLen * 0.12);
        let j2 = p5.Vector.mult(dir, legLen * 0.65).add(0, -legLen * 0.32);
        let foot = p5.Vector.mult(dir, legLen).add(0, legLen * 0.12);
        stroke(col[0], col[1], col[2], alpha);
        noFill();
        beginShape();
        vertex(0, 1);
        vertex(j1.x, j1.y);
        vertex(j2.x, j2.y);
        vertex(foot.x, foot.y);
        endShape();
        noStroke();
        fill(col[0], col[1], col[2], alpha);
        circle(j1.x, j1.y, 2.2);
        circle(j2.x, j2.y, 2.2);
      }
    }

    // 머리가슴 + 배 (윤곽선)
    stroke(col[0], col[1], col[2], alpha);
    strokeWeight(1.2);
    fill(10, 12, 14, alpha);
    ellipse(0, 10, 15, 19); // 배
    ellipse(0, -2, 9, 9); // 머리가슴

    // 배 안에서 깜빡이는 코드
    noStroke();
    fill(col[0], col[1], col[2], alpha * 0.9);
    textSize(5);
    let bits = "01";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        let b = bits[(r * 3 + c + floor(frameCount / 6)) % 2];
        text(b, -2.5 + c * 5, 5 + r * 5);
      }
    }

    // 눈: 데이터 색으로 빛나는 점
    fill(110, 255, 180, alpha);
    circle(-1.6, -4, 1.8);
    circle(1.6, -4, 1.8);
    pop();
  }
}