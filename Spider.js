// 거미줄을 '짜던' 존재가 데이터 거미줄에 '걸린' 존재가 된다
class Spider {
  constructor(x, y) {
    this.body = new WebNode(x, y, 4);
    this.state = "falling"; // falling → caught → (gone)
    this.struggleLevel = 0; // 발버둥 정도 0~1
    this.wrapped = 0;       // 몸에 감긴 토큰 수
    this.idleFrames = 0;    // 가만히 있은 시간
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

  struggle() {
    if (this.state !== "caught") return;
    let f = p5.Vector.random2D().mult(random(2, 6) * (0.15 + this.freedom()));
    this.body.applyForce(f);
    this.struggleLevel = min(1, this.struggleLevel + 0.05);
    this.idleFrames = 0;
  }

  update(web) {
    this.struggleLevel *= 0.97;
    this.idleFrames++;

    if (this.state === "falling") {
      this.body.applyForce(createVector(0, 0.12 * this.body.mass)); // 중력
      this.body.update(0.99);
      this.body.velocity.limit(6);
      if (web.distanceToThread(this.position) < 7) {
        this.state = "caught";
        // 떨어지던 운동량을 주변 마디에 전달 → 출렁임
        for (let n of web.nearestNodes(this.position, 6, 60, this.body)) {
          n.velocity.add(p5.Vector.mult(this.body.velocity, 0.8));
        }
        web.attach(this.body);
      } else if (this.position.y > height + 40) {
        this.state = "gone";
      }
    } else if (this.state === "caught") {
      this.body.applyForce(createVector(0, 0.05 * this.body.mass)); // 몸통은 web.update()에서 움직임
    }
  }

  display() {
    if (this.state === "gone") return;
    let p = this.position;
    let free = this.freedom();
    push();
    translate(p.x, p.y);

    // 다리 8개: 발버둥칠수록 휘젓고, 감길수록 오그라듦
    stroke(225, 215, 200, 230);
    strokeWeight(1.4);
    noFill();
    let legLen = 22 * (0.35 + 0.65 * free);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        let base = map(j, 0, 3, -1.0, 0.9);
        let wiggle = sin(frameCount * 0.6 + j * 1.7 + side) * (0.08 + this.struggleLevel * 0.6) * free;
        let ang = base + wiggle;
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
    ellipse(0, -3, 8, 8);  // 머리가슴
    fill(200, 60, 60);
    ellipse(0, 8, 3, 5);   // 등 무늬
    pop();
  }
}