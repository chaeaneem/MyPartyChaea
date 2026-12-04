class Particle {
    constructor(position) {
        this.acceleration = createVector(0, 0);
        this.velocity = createVector(random(-1, 1), random(-1, 0));
        this.position = position.copy();
        this.lifespan = 255;
        this.mass = random(0.5, 2);
    }

    run() {
        this.update();
        this.display();
    }

    applyForce(force) {
        let f = p5.Vector.div(force, this.mass);
        this.acceleration.add(f);
    }

    update() {
        this.velocity.add(this.acceleration);
        this.position.add(this.velocity);
        this.lifespan -= 2;
        this.acceleration.mult(0);
    }

    display() {
        noStroke();
        fill(230, this.lifespan);
        circle(this.position.x, this.position.y, this.mass * 5);
    }

    isDead() {
        return this.lifespan < 0;
    }
}
