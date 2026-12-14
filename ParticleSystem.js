// 데이터 토큰 묶음. 거미줄 위에서 태어나 거미에게 모인다
class ParticleSystem {
  constructor(maxParticles = 550) {
    this.particles = [];
    this.maxParticles = maxParticles;
  }

  addParticle(position, glyph) {
    if (this.particles.length < this.maxParticles) {
      this.particles.push(new Particle(position, glyph));
    }
  }

  applyForce(force) {
    for (let p of this.particles) p.applyForce(force);
  }

  clearParticles() {
    this.particles = [];
  }

  // 거미가 탈출할 때: 감겨 있던 고치가 사방으로 흩어짐
  releaseAll() {
    for (let p of this.particles) {
      if (p.stuck) {
        p.stuck = false;
        p.released = true;
        p.velocity = p.offset.copy().setMag(random(2, 5));
      }
    }
  }

  run(spider) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      if (spider && spider.state === "caught") p.attract(spider);
      p.update(spider);
      p.display();
      if (p.isDead()) this.particles.splice(i, 1);
    }
  }
}