import { vec3 } from 'gl-matrix';
import { Light } from './Light';

interface Constants {
  [key: string]: any;
}

export class DirectionalLight extends Light {
  private _colour: vec3;
  private _direction: vec3;

  constructor() {
    super();

    this._colour = vec3.fromValues(1, 1, 1);
    this._direction = vec3.fromValues(1, 0, 0);
  }

  public get Type(): string {
    return 'Directional';
  }

  public SetColour(r: number, g: number, b: number): void {
    vec3.set(this._colour, r, g, b);
  }

  public SetDirection(x: number, y: number, z: number): void {
    vec3.set(this._direction, x, y, z);
    vec3.normalize(this._direction, this._direction);
  }

  public UpdateConstants(constants: Constants): void {
    constants['lightDirection'] = this._direction;
    constants['lightColour'] = this._colour;
  }
}
