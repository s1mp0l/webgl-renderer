import { mat4, vec4 } from 'gl-matrix';
import { Camera } from './Camera';

export class PerspectiveCamera extends Camera {
  private _fov: number;
  private _aspect: number;
  private _zNear: number;
  private _zFar: number;

  constructor(fov: number, aspect: number, zNear: number, zFar: number) {
    super();

    this._fov = fov;
    this._aspect = aspect;
    this._zNear = zNear;
    this._zFar = zFar;
  
    mat4.perspective(this._projectionMatrix, fov * Math.PI / 180.0, aspect, zNear, zFar);
  }

  public GetUp(): vec4 {
    const v = vec4.fromValues(0, 0, 1, 0);
    vec4.transformMat4(v, v, this._cameraMatrix);
    return v;
  }

  public GetRight(): vec4 {
    const v = vec4.fromValues(1, 0, 0, 0);
    vec4.transformMat4(v, v, this._cameraMatrix);
    return v;
  }
}
