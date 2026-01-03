import { mat4, vec3, vec4 } from 'gl-matrix';

interface Constants {
  [key: string]: any;
}

export class Camera {
  // Changed from protected to public with underscore naming convention
  public _position: vec3;
  public _target: vec3;
  public _viewMatrix: mat4;
  public _cameraMatrix: mat4;
  public _projectionMatrix: mat4;

  constructor() {
    this._position = vec3.create();
    this._target = vec3.create();
    this._viewMatrix = mat4.create();
    this._cameraMatrix = mat4.create();
    this._projectionMatrix = mat4.create();
  }

  public SetPosition(x: number, y: number, z: number): void {
    vec3.set(this._position, x, y, z);
  }

  public SetTarget(x: number, y: number, z: number): void {
    vec3.set(this._target, x, y, z);
  }

  public UpdateConstants(constants: Constants): void {
    mat4.lookAt(this._viewMatrix, this._position, this._target, vec3.fromValues(0, 1, 0));
    mat4.invert(this._cameraMatrix, this._viewMatrix);

    constants['projectionMatrix'] = this._projectionMatrix;
    constants['viewMatrix'] = this._viewMatrix;
    constants['cameraMatrix'] = this._cameraMatrix;
    constants['cameraPosition'] = this._position;
  }
}
