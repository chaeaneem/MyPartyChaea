// Caught in the Feed (가제)
// 누르고 있으면(=반응할수록) 발버둥치고, 발버둥칠수록 데이터가 몰려와 감긴다.

const CODE =
  "if(user.idle){feed.push(next)} while(true){scroll();like++;} " +
  "watchTime+=1; track(click); return recommend(history); " +
  "01001110 11010010 #forYou autoplay=true; retain(user); ";
const BIND_CODE = "retain(user);hold();stay();";
const TOKENS = ["0", "1", "like", "#", "++", "{}", "feed", "next", "▶", "♥", "→", "for", "you", "∞"];

const MAX_WRAP = 320;           // 이만큼 감기면 완전히 포획
const LOOSEN_WHEN_STILL = true; // 가만히 있으면 고치가 풀릴지

let web;
let spider;
let data;
let windOn = false;
let emitBudget = 0;

function setup() {
  createCanvas(720, 600);
  textFont("monospace");
  textAlign(CENTER, CENTER);
  resetScene();
}

function resetScene() {
  web = new Web(width / 2, height / 2 - 10, 260, 14, 10);
  data = new ParticleSystem(700);
  spider = null;
  dropSpider(width / 2 + random(-60, 60));
}

function dropSpider(x) {
  if (spider) web.detach(spider.body);
  spider = new Spider(constrain(x, 140, width - 140), -20);
}

function draw() {
  background(10, 12, 14);

  // --- 힘 ---
  if (mouseIsPressed) spider.struggle();               // 반응 = 발버둥
  else web.pluck(mouseX, mouseY, pmouseX, pmouseY);    // 실 튕기기

  web.applyForce(createVector(0, 0.02)); // 약한 중력 → 살짝 처짐
  if (windOn) {
    let w = createVector(map(noise(frameCount * 0.01), 0, 1, -0.15, 0.15), 0);
    web.applyForce(w);
    data.applyForce(w);
  }

  // --- 업데이트 ---
  web.update();
  spider.update(web);

  // 데이터 방출: 평소엔 조금, 발버둥칠수록 많이
  if (spider.state === "caught") {
    emitBudget += 0.25 + spider.struggleLevel * 5;
    while (emitBudget >= 1) {
      data.addParticle(web.randomPointNear(spider.position, 220), random(TOKENS));
      emitBudget--;
    }
  }

  // --- 그리기 ---
  textSize(10);
  web.display();
  spider.display();
  data.run(spider);
  drawHUD();
}

function drawHUD() {
  noStroke();
  textAlign(LEFT, TOP);
  textSize(11);
  fill(110, 230, 170, 160);
  text(
    `> struggle ${nf(spider.struggleLevel, 1, 2)}   wrapped ${spider.wrapped}   freedom ${floor(spider.freedom() * 100)}%`,
    12, 12
  );
  textAlign(CENTER, CENTER);
  if (spider.state === "caught" && spider.freedom() < 0.08) {
    textSize(13);
    fill(190, 255, 215, 200);
    text("// user.status = 'retained';", width / 2, height - 24);
  }
  if (spider.state === "gone") {
    fill(110, 230, 170, 160);
    text("// SPACE: 새 거미 떨어뜨리기", width / 2, height - 24);
  }
}

function keyPressed() {
  if (key === " ") {
    dropSpider(mouseX);
    return false;
  } else if (key === "w" || key === "W") {
    windOn = !windOn;
  } else if (key === "r" || key === "R") {
    resetScene();
  }
}