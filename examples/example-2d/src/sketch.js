let fillGrad, strokeGrad, bgGrad;

async function setup() {

  createCanvas(400, 400);

  bgGrad = createLinearGradient(0, 0, 0, 400)
    .colorStop(0, '#141e30')
    .colorStop(1, '#243b55');

  fillGrad = createLinearGradient(80, 80, 320,
    320)
    .colorStop(0, '#ff3366')
    .colorStop(0.5, '#ff9933')
    .colorStop(1, '#3366ff');

  strokeGrad = createLinearGradient(80, 80,
    320, 320)
    .colorStop(0, '#00f5d4')
    .colorStop(1, '#fee440');


}

function draw() {
  background(bgGrad);
  push();
  fill(fillGrad);
  stroke(strokeGrad);
  strokeWeight(10);
  rect(80, 80, 240, 240, 280);
  pop()

  fill(255);
  noStroke();
  circle(200, 200, 40);
}