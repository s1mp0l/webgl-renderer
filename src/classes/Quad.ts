import { Mesh } from './Mesh';

export class Quad extends Mesh {
  constructor() {
    super();
  }

  protected _OnInit(): void {
    const positions = [
      -0.5, -0.5, 1.0,
      0.5, -0.5, 1.0,
      0.5, 0.5, 1.0,
      -0.5, 0.5, 1.0,
    ];

    const normals = [
      0.0, 0.0, 1.0,
      0.0, 0.0, 1.0,
      0.0, 0.0, 1.0,
      0.0, 0.0, 1.0,
    ];

    const tangents = [
      -1.0, 0.0, 0.0,
      -1.0, 0.0, 0.0,
      -1.0, 0.0, 0.0,
      -1.0, 0.0, 0.0,
    ];

    const uvs = [
      0.0, 0.0,
      1.0, 0.0,
      1.0, 1.0,
      0.0, 1.0,
    ];

    const indices = [
      0, 1, 2,
      0, 2, 3,
    ];

    this._BufferData({size: 3, data: positions}, 'positions');
    this._BufferData({size: 3, data: normals}, 'normals');
    this._BufferData({size: 3, data: tangents}, 'tangents');
    this._BufferData({size: 2, data: uvs}, 'uvs');
    this._BufferData({data: indices}, 'index');
  }
}
