import { GL } from '../globals';
import { ShaderInstance } from './ShaderInstance';

interface BufferInfo {
  buffer: WebGLBuffer;
  size?: number;
  data: number[];
}

interface Buffers {
  [key: string]: BufferInfo;
}

export class Mesh {
  protected _buffers: Buffers = {};

  constructor() {
    this._OnInit();
  }

  protected _OnInit(): void {
    // To be overridden by subclasses
  }

  protected _BufferData(info: { size?: number, data: number[] }, name: string): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    if (name === 'index') {
      const buffer = GL.createBuffer();
      if (!buffer) {
        throw new Error('Failed to create buffer');
      }
      
      GL.bindBuffer(GL.ELEMENT_ARRAY_BUFFER, buffer);
      GL.bufferData(GL.ELEMENT_ARRAY_BUFFER, new Uint16Array(info.data), GL.STATIC_DRAW);
      
      this._buffers[name] = {
        buffer,
        data: info.data
      };
    } else {
      const buffer = GL.createBuffer();
      if (!buffer) {
        throw new Error('Failed to create buffer');
      }
      
      GL.bindBuffer(GL.ARRAY_BUFFER, buffer);
      GL.bufferData(GL.ARRAY_BUFFER, new Float32Array(info.data), GL.STATIC_DRAW);
      
      this._buffers[name] = {
        buffer,
        size: info.size,
        data: info.data
      };
    }
  }

  public Bind(shader: ShaderInstance): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    for (let k in this._buffers) {
      if (shader._attribs[k] === -1) {
        continue;
      }

      const b = this._buffers[k];

      if (k === 'index') {
        GL.bindBuffer(GL.ELEMENT_ARRAY_BUFFER, b.buffer);
      } else {
        GL.bindBuffer(GL.ARRAY_BUFFER, b.buffer);
        GL.vertexAttribPointer(shader._attribs[k], b.size || 3, GL.FLOAT, false, 0, 0);
        GL.enableVertexAttribArray(shader._attribs[k]);
      }
    }
  }

  public Draw(): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    const vertexCount = this._buffers.index.data.length;
    GL.drawElements(GL.TRIANGLES, vertexCount, GL.UNSIGNED_SHORT, 0);
  }
}
