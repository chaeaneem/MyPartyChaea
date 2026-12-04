class ParticleSystem {
    constructor(position) {
        this.origin = position.copy();
        this.particles = [];
        this.maxParticles = 500;
    }

    addParticle() {
        if (this.particles.length < this.maxParticles) {
            this.particles.push(new Particle(this.origin));
        }
    }

    run(gravity, wind) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];

            p.applyForce(gravity);
            p.applyForce(wind);

            if (mouseIsPressed) {
                p.repel(mouseX, mouseY);
            }

            p.run();

            if (p.isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }
}
