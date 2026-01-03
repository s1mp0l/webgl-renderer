import { GL } from '../globals';
import { ShaderDefines } from '../types';

export interface ShaderAttribs {
  positions: number;
  normals: number;
  tangents: number;
  uvs: number;
  colours: number;
  [key: string]: number;
}

export interface ShaderUniform {
  type: string;
  location: WebGLUniformLocation | null;
}

export interface ShaderUniforms {
  [key: string]: ShaderUniform;
}

export class Shader {
  private _vsSource: string = '';
  private _fsSource: string = '';
  private _vsProgram: WebGLShader | null = null;
  private _fsProgram: WebGLShader | null = null;
  private _shader: WebGLProgram;
  private _defines: ShaderDefines;
  
  public attribs: ShaderAttribs;
  public uniforms: ShaderUniforms;

  constructor(vsrc: string, fsrc: string, defines?: ShaderDefines) {
    this._defines = defines || [];
    this._shader = GL?.createProgram() || {} as WebGLProgram;
    this.attribs = {
      positions: -1,
      normals: -1,
      tangents: -1,
      uvs: -1,
      colours: -1
    };
    this.uniforms = {};
    this._Init(vsrc, fsrc, this._defines);
  }

  private _Init(vsrc: string, fsrc: string, defines: ShaderDefines): void {
    vsrc = this._ModifySourceWithDefines(vsrc, defines);
    fsrc = this._ModifySourceWithDefines(fsrc, defines);

    this._vsSource = vsrc;
    this._fsSource = fsrc;

    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    this._vsProgram = this._Load(GL.VERTEX_SHADER, vsrc);
    this._fsProgram = this._Load(GL.FRAGMENT_SHADER, fsrc);

    if (!this._vsProgram || !this._fsProgram) {
      throw new Error('Failed to compile shaders');
    }

    this._shader = GL.createProgram()!;
    GL.attachShader(this._shader, this._vsProgram);
    GL.attachShader(this._shader, this._fsProgram);
    GL.linkProgram(this._shader);
  
    if (!GL.getProgramParameter(this._shader, GL.LINK_STATUS)) {
      throw new Error('Failed to link shader program');
    }
  
    this.attribs = {
      positions: GL.getAttribLocation(this._shader, 'position'),
      normals: GL.getAttribLocation(this._shader, 'normal'),
      tangents: GL.getAttribLocation(this._shader, 'tangent'),
      uvs: GL.getAttribLocation(this._shader, 'uv0'),
      colours: GL.getAttribLocation(this._shader, 'colour'),
    };

    this.uniforms = {
      projectionMatrix: {
        type: 'mat4',
        location: GL.getUniformLocation(this._shader, 'projectionMatrix')
      },
      modelViewMatrix: {
        type: 'mat4',
        location: GL.getUniformLocation(this._shader, 'modelViewMatrix'),
      },
      modelMatrix: {
        type: 'mat4',
        location: GL.getUniformLocation(this._shader, 'modelMatrix'),
      },
      normalMatrix: {
        type: 'mat3',
        location: GL.getUniformLocation(this._shader, 'normalMatrix'),
      },
      resolution: {
        type: 'vec4',
        location: GL.getUniformLocation(this._shader, 'resolution'),
      },
      lightColour: {
        type: 'vec3',
        location: GL.getUniformLocation(this._shader, 'lightColour'),
      },
      lightDirection: {
        type: 'vec3',
        location: GL.getUniformLocation(this._shader, 'lightDirection'),
      },
      lightPosition: {
        type: 'vec3',
        location: GL.getUniformLocation(this._shader, 'lightPosition'),
      },
      lightAttenuation: {
        type: 'vec3',
        location: GL.getUniformLocation(this._shader, 'lightAttenuation'),
      },
      cameraPosition: {
        type: 'vec3',
        location: GL.getUniformLocation(this._shader, 'cameraPosition'),
      },
      diffuseTexture: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'diffuseTexture'),
      },
      normalTexture: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'normalTexture'),
      },
      gBuffer_Light: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'gBuffer_Light'),
      },
      gBuffer_Colour: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'gBuffer_Colour'),
      },
      gBuffer_Normal: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'gBuffer_Normal'),
      },
      gBuffer_Position: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'gBuffer_Position'),
      },
      gQuadTexture: {
        type: 'texture',
        location: GL.getUniformLocation(this._shader, 'gQuadTexture'),
      }
    };
  }

  private _ModifySourceWithDefines(src: string, defines: ShaderDefines): string {
    const lines = src.split('\n');
    const defineStrings = defines.map(d => '#define ' + d);
    lines.splice(3, 0, defineStrings.join('\n'));
    return lines.join('\n');
  }

  private _Load(type: number, source: string): WebGLShader | null {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    const shader = GL.createShader(type);
    
    if (!shader) {
      console.error('Failed to create shader');
      return null;
    }
  
    GL.shaderSource(shader, source);
    GL.compileShader(shader);
  
    if (!GL.getShaderParameter(shader, GL.COMPILE_STATUS)) {
      console.log(GL.getShaderInfoLog(shader));
      console.log(source);
      GL.deleteShader(shader);
      return null;
    }
  
    return shader;
  }

  public Bind(): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }
    GL.useProgram(this._shader);
  }
}
