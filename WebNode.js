// 거미줄의 교차점(마디). 힘을 받아 움직이는 하나의 질점.
class WebNode {
  constructor(x, y, mass = 1, pinned = false) {
    this.position = createVector(x, y);
    this.velocity = createVector(0, 0);
    this.acceleration = createVector(0, 0);
    this.mass = mass;
    this.pinned = pinned; // 바깥 고정점은 움직이지 않음
  }

  applyForce(force) {
    if (this.pinned) return;
    this.acceleration.add(p5.Vector.div(force, this.mass));
  }

  update(damping = 0.92) {
    if (this.pinned) {
      this.acceleration.mult(0);
      return;
    }
    this.velocity.add(this.acceleration);
    this.velocity.mult(damping);
    this.velocity.limit(12);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
  }
}