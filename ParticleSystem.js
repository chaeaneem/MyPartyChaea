// 데이터 토큰 묶음. 거미줄 위에서 태어나 거미에게 모인다
class ParticleSystem {
  constructor(maxParticles = 700) {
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