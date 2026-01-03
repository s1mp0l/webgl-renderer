import { mat3, mat4, quat, vec3 } from 'gl-matrix';
import { Mesh } from './Mesh';
import { ShaderInstance } from '../Shader/ShaderInstance';
import { Texture } from '../Texture/Texture';

interface ShaderMap {
  [key: string]: ShaderInstance;
}

interface ShaderParams {
  [key: string]: Texture;
}

interface Constants {
  [key: string]: any;
}

export class MeshInstance {
  private _mesh: Mesh;
  private _shaders: ShaderMap;
  private _position: vec3;
  private _scale: vec3;
  private _rotation: quat;

  constructor(mesh: Mesh, shaders: ShaderMap, shaderParams?: ShaderParams) {
    this._mesh = mesh;
    this._shaders = shaders;

    shaderParams = shaderParams || {};
    for (let sk in shaders) {
      const s = shaders[sk];
      for (let k in shaderParams) {
        s.SetTexture(k, shaderParams[k]);
      }
    }

    this._position = vec3.create();
    this._scale = vec3.fromValues(1, 1, 1);
    this._rotation = quat.create();
  }

  public SetPosition(x: number, y: number, z: number): void {
    vec3.set(this._position, x, y, z);
  }

  public RotateX(rad: number): void {
    quat.rotateX(this._rotation, this._rotation, rad);
  }

  public RotateY(rad: number): void {
    quat.rotateY(this._rotation, this._rotation, rad);
  }

  public Scale(x: number, y: number, z: number): void {
    vec3.set(this._scale, x, y, z);
  }

  public Bind(constants: Constants, pass: string): void {
    const modelMatrix = mat4.create();
    mat4.fromRotationTranslationScale(
        modelMatrix, this._rotation, this._position, this._scale);

    // View matrix
    const viewMatrix = constants['viewMatrix'];
    const modelViewMatrix = mat4.create();
    mat4.multiply(modelViewMatrix, viewMatrix, modelMatrix);

    const normalMatrix = mat3.create();
    mat3.fromMat4(normalMatrix, modelMatrix);
    mat3.invert(normalMatrix, normalMatrix);
    mat3.transpose(normalMatrix, normalMatrix);

    const s = this._shaders[pass];

    // Cast to any to avoid TypeScript errors
    s.SetMat4('modelViewMatrix', modelViewMatrix as any);
    s.SetMat4('modelMatrix', modelMatrix as any);
    s.SetMat3('normalMatrix', normalMatrix as any);
    s.Bind(constants);

    this._mesh.Bind(s);
  }

  public Draw(): void {
    this._mesh.Draw();
  }
}
