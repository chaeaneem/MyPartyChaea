let system;

function setup() {
    createCanvas(720, 400);
    system = new ParticleSystem(createVector(width / 2, 50));
}

function draw() {
    background(15);

    let gravity = createVector(0, 0.05);
    let wind = createVector(0.015, 0);

    system.addParticle();

    system.applyForce(gravity);
    system.applyForce(wind);

    system.run();
}
