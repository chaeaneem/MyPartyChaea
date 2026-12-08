let systems = [];
let gravity;

function setup() {
  createCanvas(640, 420);
  gravity = createVector(0, 0.08);
  systems.push(new ParticleSystem(width / 2, 110));
}

function draw() {
  background(20, 24, 30, 65);

  // 마우스 클릭 시 커서 위치에서 밀어내는 반발력 생성
  let repeller = null;
  if (mouseIsPressed) {
    repeller = createVector(mouseX, mouseY);
  }

  for (let sys of systems) {
    sys.applyForce(gravity);
    if (repeller) {
      sys.applyRepeller(repeller, 140, 1.4);
    }
    sys.update();
    sys.display();
  }

  if (repeller) {
    noFill();
    stroke(255, 110, 110, 150);
    strokeWeight(1.5);
    circle(repeller.x, repeller.y, 40);
  }

  fill(200);
  noStroke();
  textSize(12);
  text("마우스 누르기: 반발력(밀어내기) | 더블클릭: 새 시스템 추가", 14, height - 14);
}

function doubleClicked() {
  systems.push(new ParticleSystem(mouseX, mouseY));
}

class Particle {
  constructor(x, y, mass = 1) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(0.5, 2));
    this.acc = createVector(0, 0);
    this.mass = mass;
    this.lifespan = 255;
  }

  applyForce(force) {
    // F = m * a -> a = F / m
    let f = p5.Vector.div(force, this.mass);
    this.acc.add(f);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(7);
    this.pos.add(this.vel);
    this.acc.mult(0); // 매 프레임 가속도 초기화
    this.lifespan -= 1.5;
  }

  display() {
    noStroke();
    fill(130, 215, 255, max(this.lifespan, 0));
    let r = sqrt(this.mass) * 8;
    circle(this.pos.x, this.pos.y, r);
  }

  isDead() {
    return this.lifespan <= 0;
  }
}

class ParticleSystem {
  constructor(x, y) {
    this.origin = createVector(x, y);
    this.particles = [];
  }

  applyForce(force) {
    for (let p of this.particles) {
      p.applyForce(force);
    }
  }

  applyRepeller(repellerPos, radius, strength) {
    for (let p of this.particles) {
      let dir = p5.Vector.sub(p.pos, repellerPos);
      let d = dir.mag();
      if (d > 1 && d < radius) {
        dir.normalize();
        let forceMag = strength * (1 - d / radius);
        dir.mult(forceMag);
        p.applyForce(dir);
      }
    }
  }

  update() {
    if (this.particles.length < 70 && frameCount % 2 === 0) {
      this.particles.push(new Particle(this.origin.x, this.origin.y, random(0.7, 2.2)));
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }

  display() {
    for (let p of this.particles) {
      p.display();
    }
  }
}