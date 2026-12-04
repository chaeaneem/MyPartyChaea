class Particle {
    constructor(position) {
        this.position = position.copy();
        this.velocity = createVector(random(-1, 1), random(-0.5, 0.5));
        this.acceleration = createVector(0, 0);

        this.mass = random(0.7, 2.5);
        this.size = map(this.mass, 0.7, 2.5, 3, 9);
        this.lifespan = 255;
    }

    applyForce(force) {
        let f = p5.Vector.div(force, this.mass);
        this.acceleration.add(f);
    }

    repel(x, y) {
        let direction = p5.Vector.sub(this.position, createVector(x, y));
        let distance = direction.mag();

        if (distance > 0 && distance < 120) {
            direction.normalize();
            direction.mult(map(distance, 0, 120, 0.8, 0));
            this.applyForce(direction);
        }
    }

    update() {
        this.velocity.add(this.acceleration);
        this.velocity.limit(4);
        this.position.add(this.velocity);

        this.acceleration.mult(0);
        this.lifespan -= 0.55;
    }

    display() {
        noStroke();
        fill(255, this.lifespan);
        circle(this.position.x, this.position.y, this.size);
    }

    run() {
        this.update();
        this.display();
    }

    isDead() {
        return this.lifespan <= 0 ||
               this.position.y > height + 20 ||
               this.position.x < -20 ||
               this.position.x > width + 20;
    }
}
