function p5Gradient(p5, fn) {

  class Gradient {
    constructor(pInst, type, coords) {
      this._pInst = pInst;
      this.type = type; // 'linear' , 'radial'
      this.coords = coords;
      this.stops = [];
    }

    colorStop(offset, ...colorArgs) {
      const col = this._pInst.color(...colorArgs);
      this.stops.push({
        offset: Math.max(0, Math.min(1, offset)),
        color: col,
      });
      return this // allows chaining: grad.colorStop(0, red).colorStop(1, blue)
    }

    toCanvasGradient(ctx) {
      const c = this.coords;
      let grad;
      if (this.type === "linear") {
        grad = ctx.createLinearGradient(c.x1, c.y1, c.x2, c.y2);
      } else if (this.type === "radial") {
        grad = ctx.createRadialGradient(
          c.x1, c.y1, c.r1,
          c.x2, c.y2, c.r2
        );
      } else {
        grad = ctx.createConicGradient(
          this._pInst._toRadians(c.angle), c.x, c.y
        );
      }
      for (const stop of this.stops) {
        grad.addColorStop(stop.offset, stop.color.toString("rgba"));
      }
      return grad;
    }
  }
  p5.Gradient = Gradient;
  fn.createLinearGradient = function (x1, y1, x2, y2) {
    return new p5.Gradient(this, "linear", { x1, y1, x2, y2 })
  };
  fn.createRadialGradient = function (x1, y1,
    r1, x2, y2, r2) {
    return new p5.Gradient(this, 'radial', {
      x1, y1, r1, x2, y2, r2
    });
  };

  fn.createConicGradient = function (angle, x,
    y) {
    return new p5.Gradient(this, 'conic', {
      angle, x, y
    });
  };
  // override fill()
  const origFill = fn.fill;
  fn.fill = function (...args) {
    if (args[0] instanceof p5.Gradient) {
      const grad = args[0];
      if (!this._renderer.isP3D) {
        this._renderer._setFill(grad.toCanvasGradient(this.drawingContext));
        return;

      }
      // webGl fallback until dedicated shader
      return origFill.call(this, grad.stops[0]?.color ?? 255);
    }
    return origFill.apply(this, args);
  };
  // override stroke()
  const origStroke = fn.stroke;
  fn.stroke = function (...args) {
    if (args[0] instanceof p5.Gradient) {
      const grad = args[0];
      if (!this._renderer.isP3D) {
        origStroke.call(this, 255);
        this._renderer._setStroke(grad.toCanvasGradient(this.drawingContext));
        return;
      }
      return origStroke.call(this, grad.stops[0]?.color ?? 0);

    }
    return origStroke.apply(this, args);

  };

  //Override backgrouond()
  const origBackground = fn.background;
  fn.background = function(...args){
    if(args[0] instanceof p5.Gradient && !this._renderer.isP3D){
      this.push();
      this.resetMatrix();
      this._renderer._setFill(args[0].toCanvasGradient(this.drawingContext));
      this.drawingContext.fillRect(0,0, this.width, this.height);
      this.pop();
      return this;

    }
    return origBackground.apply(this ,args)

  };

}

if (typeof p5 !== 'undefined') {
  p5.registerAddon(p5Gradient);
}

export { p5Gradient };
