let system;

function setup() {
    createCanvas(720, 400);
    system = new ParticleSystem(createVector(width / 2, 30));
    background(15);
}

function draw() {
    background(15, 35);

    let gravity = createVector(0, 0.12);
    let wind = createVector(0.025, 0);

    system.addParticle();
    system.addParticle();

    system.run(gravity, wind);

    fill(180);
    noStroke();
    textSize(11);
    text("RESISTANCE", 20, 25);
    text("HOLD MOUSE TO RESIST", 20, height - 20);
}
