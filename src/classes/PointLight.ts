import { vec3 } from 'gl-matrix';
import { Light } from './Light';

interface Constants {
  [key: string]: any;
}

export class PointLight extends Light {
  private _colour: vec3;
  private _position: vec3;
  private _attenuation: vec3;

  constructor() {
    super();

    this._colour = vec3.fromValues(1, 1, 1);
    this._position = vec3.create();
    this._attenuation = vec3.create();
  }

  public get Type(): string {
    return 'Point';
  }

  public SetColour(r: number, g: number, b: number): void {
    vec3.set(this._colour, r, g, b);
  }

  public SetPosition(x: number, y: number, z: number): void {
    vec3.set(this._position, x, y, z);
  }

  public SetRadius(r1: number, r2: number): void {
    vec3.set(this._attenuation, r1, r2, 0);
  }

  public UpdateConstants(constants: Constants): void {
    constants['lightPosition'] = this._position;
    constants['lightColour'] = this._colour;
    constants['lightAttenuation'] = this._attenuation;
  }
}
