import { GL } from '../../globals';
import { Shader, ShaderUniforms } from './Shader';
import { Texture } from '../Texture/Texture';

interface UniformValue {
  location: WebGLUniformLocation | null;
  type: string;
  value: any;
}

interface ShaderInstanceUniforms {
  [key: string]: UniformValue;
}

interface ShaderConstants {
  [key: string]: any;
}

export class ShaderInstance {
  private _shaderData: Shader;
  private _uniforms: ShaderInstanceUniforms;
  public _attribs: { [key: string]: number };

  constructor(shader: Shader) {
    this._shaderData = shader;
    this._uniforms = {};

    for (let k in shader.uniforms) {
      this._uniforms[k] = {
        location: shader.uniforms[k].location,
        type: shader.uniforms[k].type,
        value: null
      };
    }

    this._attribs = {...shader.attribs};
  }

  public SetMat4(name: string, m: Float32Array): void {
    this._uniforms[name].value = m;
  }

  public SetMat3(name: string, m: Float32Array): void {
    this._uniforms[name].value = m;
  }

  public SetVec4(name: string, v: Float32Array): void {
    this._uniforms[name].value = v;
  }

  public SetVec3(name: string, v: Float32Array): void {
    this._uniforms[name].value = v;
  }

  public SetTexture(name: string, t: Texture): void {
    this._uniforms[name].value = t;
  }

  public Bind(constants: ShaderConstants): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    this._shaderData.Bind();

    let textureIndex = 0;

    for (let k in this._uniforms) {
      const v = this._uniforms[k];

      let value = constants[k];
      if (v.value) {
        value = v.value;
      }

      if (value && v.location) {
        const t = v.type;

        if (t == 'mat4') {
          GL.uniformMatrix4fv(v.location, false, value);
        } else if (t == 'mat3') {
          GL.uniformMatrix3fv(v.location, false, value);
        } else if (t == 'vec4') {
          GL.uniform4fv(v.location, value);
        } else if (t == 'vec3') {
          GL.uniform3fv(v.location, value);
        } else if (t == 'texture') {
          value.Bind(textureIndex);
          GL.uniform1i(v.location, textureIndex);
          textureIndex++;
        }
      }
    }
  }
}
