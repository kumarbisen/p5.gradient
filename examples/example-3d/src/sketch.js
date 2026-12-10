import p5 from 'https://cdn.jsdelivr.net/npm/p5@2/lib/p5.esm.js';
import { p5Gradient } from '../../../dist/p5.gradient.esm.js'

p5.registerAddon(p5Gradient);

const sketch = function(p) {
  let orbGrad;

  p.setup = function() {
    p.createCanvas(400, 400, p.WEBGL);
    orbGrad = p.createRadialGradient(0, 0, 7, 30, 60, 20, 10, 110)
      .colorStop(0, '#fff3b0')
      .colorStop(0.4, '#ffb347')
      .colorStop(0.8, '#ff6b35')
      .colorStop(1, '#c9184a');
  };

  p.draw = function() {
    p.background(20);
    p.orbitControl();
    p.noStroke();

    p.fill(orbGrad);
    p.sphere(100);
  };
};

new p5(sketch);