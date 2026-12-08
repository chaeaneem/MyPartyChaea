class Particle {
  constructor(position, mass = 1) {
    this.position = position.copy();
    this.position.x += random(-15, 15);
    this.velocity = createVector(random(-0.4, 0.4), random(0, 0.6));
    this.acceleration = createVector(0, 0);
    this.mass = mass;
    this.size = map(mass, 0.6, 2.0, 3, 6);
    this.settled = false;
  }

  applyForce(force) {
    if (this.settled) {
      if (force.mag() > 0.12) {
        this.settled = false;
        this.acceleration.add(p5.Vector.div(force, this.mass));
      }
      return;
    }
    this.acceleration.add(p5.Vector.div(force, this.mass));
  }

  run() {
    this.update();
    this.display();
  }

  update() {
    if (this.settled) return;

    this.acceleration.add(createVector(random(-0.015, 0.015), random(-0.01, 0.01)));
    this.velocity.add(this.acceleration);
    this.velocity.mult(0.96);
    this.velocity.limit(3);
    this.position.add(this.velocity);
    this.acceleration.mult(0);

    if (this.position.x < 0) this.position.x = width;
    if (this.position.x > width) this.position.x = 0;

    let floorY = height - 24 - this.size * 0.5;
    if (this.position.y >= floorY) {
      this.position.y = floorY;
      this.velocity.set(0, 0);
      this.settled = true;
    }
  }

  display() {
    noStroke();
    fill(this.settled ? color(200, 195, 185, 220) : color(235, 230, 220, 175));
    ellipse(this.position.x, this.position.y, this.size, this.size);
  }

  isDead() {
    return false;
  }
}