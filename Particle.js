// 데이터 토큰. 거미에게 끌려가 나선으로 돌다가, 닿으면 몸에 감김(고치)
class Particle {
  constructor(position, glyph) {
    this.position = position.copy();
    this.velocity = p5.Vector.random2D().mult(random(0.3, 1.5));
    this.acceleration = createVector(0, 0);
    this.mass = random(0.6, 1.4);
    this.glyph = glyph;
    this.size = random(8, 12);
    this.spin = random() < 0.5 ? -1 : 1; // 감기는 방향
    this.stuck = false;
    this.released = false; // 고치에서 풀려난 토큰
    this.offset = null;
    this.lifespan = 255;
  }

  applyForce(force) {
    if (this.stuck) return;
    this.acceleration.add(p5.Vector.div(force, this.mass));
  }

  // 끌어당김(중심 방향) + 접선 방향 힘 = 나선을 그리며 감김
  attract(spider) {
    if (this.stuck || this.released) return;
    let dir = p5.Vector.sub(spider.position, this.position);
    let d = constrain(dir.mag(), 10, 200);
    let pull = dir.copy().setMag(constrain(500 / (d * d), 0.04, 0.5));
    let swirl = createVector(-dir.y, dir.x).setMag(0.1 * this.spin);
    this.applyForce(pull.add(swirl));

    if (d < spider.wrapRadius() + 2) {
      this.stuck = true;
      let r = spider.wrapRadius();
      this.offset = p5.Vector.sub(this.position, spider.position).setMag(random(r * 0.45, r));
      spider.wrapped++;
    }
  }

  update(spider) {
    if (this.stuck) {
      this.offset.rotate(0.004 * this.spin);
      this.position = p5.Vector.add(spider.position, this.offset);

      // [개념 스위치] 가만히 있으면 고치가 조금씩 풀림
      if (LOOSEN_WHEN_STILL && spider.idleFrames > 120 && random() < 0.003) {
        this.stuck = false;
        this.released = true;
        this.velocity = this.offset.copy().setMag(random(0.5, 1.5));
        spider.wrapped--;
      }
      return;
    }
    this.velocity.add(this.acceleration);
    this.velocity.mult(0.97);
    this.velocity.limit(4);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
    if (this.released) this.lifespan -= 2.5;
  }

  display() {
    noStroke();
    if (this.stuck) fill(190, 255, 215, 235);
    else fill(110, 230, 170, this.released ? this.lifespan * 0.6 : 170);
    textSize(this.size);
    text(this.glyph, this.position.x, this.position.y);
  }

  isDead() {
    if (this.lifespan < 0) return true;
    if (this.stuck) return false;
    let p = this.position;
    return p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50;
  }
}