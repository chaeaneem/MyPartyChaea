class ParticleSystem {
  constructor(position, maxParticles = 350) {
    this.origin = position.copy();
    this.particles = [];
    this.maxParticles = maxParticles;
  }

  addParticle(count = 2) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length < this.maxParticles) {
        this.particles.push(new Particle(this.origin, random(0.6, 2.0)));
      }
    }
  }

  applyForce(force) {
    for (let p of this.particles) {
      p.applyForce(force);
    }
  }

  clearParticles() {
    this.particles = [];
  }

  run() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.run();
      if (p.isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }
}