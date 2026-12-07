let mode = "ATTRACT"; // "ATTRACT" | "REPEL"
let strengthSlider, disturbanceSlider, trailSlider;
let modeBtn, moveZoneBtn;
let moveZone = true;

let zone = {
  x: 340,
  y: 210,
  r: 85,
  vx: 0.9,
  vy: 0.7
};

let needles = [];

function setup() {
  createCanvas(640, 420);
  strokeCap(ROUND);

  // DOM 컨트롤 생성
  let uiBar = createDiv().style("margin-top", "8px").style("display", "flex").style("gap", "12px").style("flex-wrap", "wrap").style("align-items", "center").style("font-size", "12px").style("color", "#222");

  modeBtn = createButton("모드: 끌기 (ATTRACT)");
  modeBtn.parent(uiBar);
  modeBtn.mousePressed(toggleMode);

  moveZoneBtn = createButton("교란 영역: 이동 ON");
  moveZoneBtn.parent(uiBar);
  moveZoneBtn.mousePressed(() => {
    moveZone = !moveZone;
    moveZoneBtn.html(moveZone ? "교란 영역: 이동 ON" : "교란 영역: 고정 OFF");
  });

  strengthSlider = makeLabeledSlider(uiBar, "힘 세기", 0.2, 2.5, 1.2, 0.05);
  disturbanceSlider = makeLabeledSlider(uiBar, "교란 강도", 0, 2.5, 1.1, 0.05);
  trailSlider = makeLabeledSlider(uiBar, "잔상", 15, 255, 70, 5);

  // 격자 바늘 초기화
  for (let x = 28; x < width; x += 28) {
    for (let y = 28; y < height; y += 28) {
      needles.push({
        x: x,
        y: y,
        angle: 0,
        angVel: 0,
        noiseSeed: random(1000)
      });
    }
  }
}

function makeLabeledSlider(parent, labelText, minV, maxV, valV, stepV) {
  let wrap = createSpan().parent(parent);
  createSpan(labelText + " ").parent(wrap);
  let s = createSlider(minV, maxV, valV, stepV).parent(wrap);
  s.style("width", "85px");
  return s;
}

function toggleMode() {
  mode = mode === "ATTRACT" ? "REPEL" : "ATTRACT";
  modeBtn.html(mode === "ATTRACT" ? "모드: 끌기 (ATTRACT)" : "모드: 밀기 (REPEL)");
}

function draw() {
  let trailAlpha = trailSlider.value();
  let forceScale = strengthSlider.value();
  let distScale = disturbanceSlider.value();

  background(16, 20, 26, trailAlpha);

  // 교란 영역 업데이트
  if (moveZone) {
    zone.x += zone.vx;
    zone.y += zone.vy;
    if (zone.x < zone.r + 20 || zone.x > width - zone.r - 20) zone.vx *= -1;
    if (zone.y < zone.r + 20 || zone.y > height - zone.r - 20) zone.vy *= -1;
  }

  // 교란 영역 시각화
  push();
  noFill();
  stroke(255, 180, 60, 140);
  strokeWeight(1.5);
  setLineDash([6, 6]);
  circle(zone.x, zone.y, zone.r * 2);
  fill(255, 180, 60, 18);
  noStroke();
  circle(zone.x, zone.y, zone.r * 2);
  pop();

  // 마우스 자석 위치 표시
  noFill();
  stroke(mode === "ATTRACT" ? color(110, 215, 255, 130) : color(255, 110, 130, 130));
  strokeWeight(1.2);
  circle(mouseX, mouseY, 26);

  // 바늘 갱신 및 그리기
  let maxRadius = 260 * sqrt(forceScale);

  for (let n of needles) {
    let dx = mouseX - n.x;
    let dy = mouseY - n.y;
    let targetAngle = atan2(dy, dx);
    if (mode === "REPEL") targetAngle += PI;

    let dMouse = dist(mouseX, mouseY, n.x, n.y);
    let influence = constrain(1 - dMouse / maxRadius, 0, 1);

    // 교란 영역 근처에서 방향 교란
    let dZone = dist(zone.x, zone.y, n.x, n.y);
    let zoneFactor = constrain(1 - dZone / (zone.r + 45), 0, 1) * distScale;
    let jitter = (noise(n.noiseSeed, frameCount * 0.04) - 0.5) * PI * 1.4 * zoneFactor;

    let desired = targetAngle + jitter;
    let diff = atan2(sin(desired - n.angle), cos(desired - n.angle));

    n.angVel += diff * (0.04 + influence * 0.14) * forceScale;
    n.angVel *= 0.84;
    n.angle += n.angVel;

    let len = lerp(7, 15, influence);
    let col = lerpColor(
      color(95, 120, 145, 190),
      mode === "ATTRACT" ? color(120, 225, 255) : color(255, 125, 140),
      influence
    );

    if (zoneFactor > 0.15) {
      col = lerpColor(col, color(255, 195, 70), min(zoneFactor, 1));
    }

    push();
    translate(n.x, n.y);
    rotate(n.angle);
    stroke(col);
    strokeWeight(lerp(1.4, 2.6, influence));
    line(-len, 0, len, 0);

    // 바늘 끝점
    fill(255, 220);
    noStroke();
    circle(len, 0, 2.6);
    pop();
  }
}

function keyPressed() {
  if (key === 'm' || key === 'M') {
    toggleMode();
  }
}

function setLineDash(list) {
  drawingContext.setLineDash(list);
}