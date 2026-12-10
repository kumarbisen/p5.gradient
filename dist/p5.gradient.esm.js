function p5Gradient(p5, fn) {

  class Gradient {
    constructor(pInst, type, coords) {
      this._pInst = pInst;
      this.type = type; // 'linear' / 'radial'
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
  fn.createLinearGradient = function (...args) {
    if (args.length === 6) {
      const [x1, y1, z1, x2, y2, z2] = args;
      return new p5.Gradient(this, "linear", { x1, y1, z1, x2, y2, z2 })

    }
    const [x1, y1, x2, y2] = args;
    return new p5.Gradient(this, 'linear', { x1, y1, z1: 0, x2, y2, z2: 0 })

  };
  fn.createRadialGradient = function (...args) {
    if (args.length === 8) {
      const [x1, y1, z1, r1, x2, y2, z2, r2] = args;
      return new p5.Gradient(this, 'radial', { x1, y1, z1, r1, x2, y2, z2, r2 });
    }
    const [x1, y1, r1, x2, y2, r2] = args;
    return new p5.Gradient(this, 'radial', {
      x1, y1, z1: 0, r1, x2, y2, z2: 0, r2
    });
  };

  fn.createConicGradient = function (...args) {
    if (args.length === 4) {
      const [angle, x, y, z] = args;
      return new p5.Gradient(this, 'conic', { angle, x, y, z });
    }
    const [angle, x, y] = args;
    return new p5.Gradient(this, 'conic', {
      angle, x, y, z: 0
    });
  };
  // common shader builder for 3d
  function createGradientShader(pInst, baseShader) {
    return baseShader.modify(({ pInst }) => {
      const gradType = pInst.uniformInt('uGradType', 0);
      const p1 = pInst.uniformVec3('uGradP1', [0, 0, 0]);
      const p2 = pInst.uniformVec3('uGradP2', [100, 0, 0]);
      const radii = pInst.uniformVec3('uGradRadii', [0, 100, 0]);

      const c0 = pInst.uniformVec4('uC0', [1, 1, 1, 1]);
      const c1 = pInst.uniformVec4('uC1', [0, 0, 0, 1]);
      const c2 = pInst.uniformVec4('uC2', [0, 0, 0, 1]);
      const c3 = pInst.uniformVec4('uC3', [0, 0, 0, 1]);
      const c4 = pInst.uniformVec4('uC4', [0, 0, 0, 1]);
      const c5 = pInst.uniformVec4('uC5', [0, 0, 0, 1]);
      const c6 = pInst.uniformVec4('uC6', [0, 0, 0, 1]);
      const c7 = pInst.uniformVec4('uC7', [0, 0, 0, 1]);

      const s0 = pInst.uniformFloat('uS0', 0);
      const s1 = pInst.uniformFloat('uS1', 1);
      const s2 = pInst.uniformFloat('uS2', 1);
      const s3 = pInst.uniformFloat('uS3', 1);
      const s4 = pInst.uniformFloat('uS4', 1);
      const s5 = pInst.uniformFloat('uS5', 1);
      const s6 = pInst.uniformFloat('uS6', 1);
      const s7 = pInst.uniformFloat('uS7', 1);

      let vPos = pInst.sharedVec3();

      pInst.getWorldInputs((inputs) => {
        vPos = inputs.position;
        return inputs;
      });

      pInst.getPixelInputs((inputs) => {
        let t = 0;
        if (gradType === 0) {
          const ab = p2 - p1;
          const lenSq = pInst.max(pInst.dot(ab, ab), 0.000001);
          t = pInst.clamp(pInst.dot(vPos - p1, ab) / lenSq, 0, 1);
        } else if (gradType === 1) {
          const d = pInst.length(vPos - p2);
          const span = pInst.max(radii.y - radii.x, 0.000001);
          t = pInst.clamp((d - radii.x) / span, 0, 1);
        } else {
          const rel = vPos - p1;
          t = pInst.fract((pInst.atan(rel.y, rel.x) - radii.z) / 6.2831853);
        }

        inputs.color = pInst.paletteLerp(
          [[c0, s0], [c1, s1], [c2, s2], [c3, s3], [c4, s4], [c5, s5], [c6, s6],
          [c7, s7]], t
        );
        return inputs;
      });

    }, { pInst });
  }
  //filter shader for 3d background

  function getBackgroundGradientShader(pInst) {
    if (pInst._p5BgGradShader) return pInst._p5BgGradShader;
    pInst._p5BgGradShader = pInst.baseFilterShader().modify(({ pInst }) => {

      const gradType = pInst.uniformInt('uGradType', 0);
      const p1 = pInst.uniformVec3('uGradP1', [0, 0, 0]);
      const p2 = pInst.uniformVec3('uGradP2', [100, 0, 0]);
      const radii = pInst.uniformVec3('uGradRadii', [0, 100,
        0]);
      const bgSize = pInst.uniformVec2('uBgSize', [400, 400]);

      const c0 = pInst.uniformVec4('uC0', [1, 1, 1, 1]);
      const c1 = pInst.uniformVec4('uC1', [0, 0, 0, 1]);
      const c2 = pInst.uniformVec4('uC2', [0, 0, 0, 1]);
      const c3 = pInst.uniformVec4('uC3', [0, 0, 0, 1]);
      const c4 = pInst.uniformVec4('uC4', [0, 0, 0, 1]);
      const c5 = pInst.uniformVec4('uC5', [0, 0, 0, 1]);
      const c6 = pInst.uniformVec4('uC6', [0, 0, 0, 1]);
      const c7 = pInst.uniformVec4('uC7', [0, 0, 0, 1]);

      const s0 = pInst.uniformFloat('uS0', 0);
      const s1 = pInst.uniformFloat('uS1', 1);
      const s2 = pInst.uniformFloat('uS2', 1);
      const s3 = pInst.uniformFloat('uS3', 1);
      const s4 = pInst.uniformFloat('uS4', 1);
      const s5 = pInst.uniformFloat('uS5', 1);
      const s6 = pInst.uniformFloat('uS6', 1);
      const s7 = pInst.uniformFloat('uS7', 1);

      pInst.getColor((inputs) => {
        const vPos = pInst.vec3(inputs.texCoord.x * bgSize.x, inputs.texCoord.y * bgSize.y, 0);
        let t = 0;
        if (gradType === 0) {
          const ab = p2 - p1;
          const lenSq = pInst.max(pInst.dot(ab, ab), 0.000001);
          t = pInst.clamp(pInst.dot(vPos - p1, ab) / lenSq, 0, 1);
        } else if (gradType === 1) {
          const d = pInst.length(vPos - p2);
          const span = pInst.max(radii.y - radii.x, 0.000001);
          t = pInst.clamp((d - radii.x) / span, 0, 1);
        } else {
          const rel = vPos - p1;
          t = pInst.fract((pInst.atan(rel.y, rel.x) - radii.z) / 6.2831853);
        }

        return pInst.paletteLerp(
          [[c0, s0], [c1, s1], [c2, s2], [c3, s3], [c4, s4], [c5, s5], [c6, s6], [c7, s7]],
          t
        );
      });

    }, { pInst });

    return pInst._p5BgGradShader;
  }

  function uploadGradientUniforms(pInst, sh, grad) {
    const c = grad.coords;
    const typeMap = { linear: 0, radial: 1, conic: 2 };
    sh.setUniform('uGradType', typeMap[grad.type] ?? 0);
    sh.setUniform('uGradP1', [c.x1 ?? c.x ?? 0, c.y1 ?? c.y ?? 0, c.z1 ?? c.z ?? 0]);
    sh.setUniform('uGradP2', [c.x2 ?? 0, c.y2 ?? 0, c.z2 ?? 0]);
    sh.setUniform('uGradRadii', [c.r1 ?? 0, c.r2 ?? 100, pInst._toRadians(c.angle ?? 0)]);

    const last = grad.stops[grad.stops.length - 1] ?? {
      offset: 1, color:
        pInst.color(255)
    };
    for (let i = 0; i < 8; i++) {
      const st = grad.stops[i] ?? last;
      sh.setUniform(`uC${i}`, st.color._array);
      sh.setUniform(`uS${i}`, i < grad.stops.length ? st.offset : last.offset);
    }
  }


  function getFillGradientShader(pInst) {
    if (!pInst._p5FillGradShader) {
      pInst._p5FillGradShader = createGradientShader(pInst,
        pInst.baseMaterialShader());
    }
    return pInst._p5FillGradShader;
  }

  function getStrokeGradientShader(pInst) {
    if (!pInst._p5StrokeGradShader) {
      pInst._p5StrokeGradShader = createGradientShader(pInst,
        pInst.baseStrokeShader());
    }
    return pInst._p5StrokeGradShader;
  }

  // overide fill
  const origFill = fn.fill;

  fn.fill = function (...args) {
    if (args[0] instanceof p5.Gradient) {
      const grad = args[0];
      if (!this._renderer.isP3D) {
        origFill.call(this, 255);
        this._renderer._setFill(grad.toCanvasGradient(this.drawingContext));
        return;

      }
      origFill.call(this, 255);
      const sh = getFillGradientShader(this);
      this.shader(sh);
      uploadGradientUniforms(this, sh, grad);
      this._p5FillGradientActive = true;
      return;

    }
    if (this._p5FillGradientActive) {
      this._renderer.states.setValue('userFillShader', undefined);
      this._p5FillGradientActive = false;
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
      origStroke.call(this, 255);
      const sh = getStrokeGradientShader(this);
      this.strokeShader(sh);
      uploadGradientUniforms(this, sh, grad);
      this._p5StrokeGradientActive = true;
      return;

    }
    if (this._p5StrokeGradientActive) {
      this._renderer.states.setValue('userStrokeShader', undefined);
      this._p5StrokeGradientActive = false;
    }
    return origStroke.apply(this, args);

  };

  // Override background()
  const origBackground = fn.background;
  fn.background = function (...args) {
    if (args[0] instanceof p5.Gradient) {
      if (!this._renderer.isP3D) {
        this.push();
        this.resetMatrix();
        this._renderer._setFill(args[0].toCanvasGradient(this.drawingContext));
        this.drawingContext.fillRect(0, 0, this.width, this.height);
        this.pop();
        return this;
      }
      this.clear();
      const bgSh = getBackgroundGradientShader(this);
      uploadGradientUniforms(this, bgSh, args[0]);
      bgSh.setUniform('uBgSize', [this.width, this.height]);
      this.filter(bgSh);
      return this;
    }
    return origBackground.apply(this, args);
  };

}







if (typeof p5 !== 'undefined') {
  p5.registerAddon(p5Gradient);
}

export { p5Gradient };
