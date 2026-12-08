let systems = [];
let windX = 0.03;

function setup() {
  createCanvas(720, 400);
  let initialSys = new ParticleSystem(createVector(width / 2, 70), 400);
  initialSys.addParticle(120);
  systems.push(initialSys);
}

function draw() {
  background(32);

  let mouseForce = createVector(
    constrain((mouseX - pmouseX) * 0.02, -0.35, 0.35),
    mouseIsPressed ? -0.18 : 0.02
  );

  for (let sys of systems) {
    if (frameCount % 2 === 0) {
      sys.addParticle(2);
    }
    sys.applyForce(createVector(windX, 0.015));
    sys.applyForce(mouseForce);
    sys.run();
  }

  stroke(80);
  line(0, height - 22, width, height - 22);
}

function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height - 22) {
    if (systems.length >= 5) systems.shift();
    let newSys = new ParticleSystem(createVector(mouseX, mouseY), 350);
    newSys.addParticle(40);
    systems.push(newSys);
  }
}

function keyPressed() {
  if (key === "w" || key === "W") {
    windX *= -1;
  } else if (key === "r" || key === "R") {
    for (let sys of systems) {
      sys.clearParticles();
    }
  }
}