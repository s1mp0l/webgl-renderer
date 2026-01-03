import { mat4 } from 'gl-matrix';
import { Camera } from './Camera';

export class OrthoCamera extends Camera {
  constructor(l: number, r: number, b: number, t: number, n: number, f: number) {
    super();
    mat4.ortho(this._projectionMatrix, l, r, b, t, n, f);
  }
}
