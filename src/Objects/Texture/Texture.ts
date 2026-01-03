import { GL } from '../../globals';

export class Texture {
  // Changed to protected so it can be accessed by Renderer
  protected _texture: WebGLTexture | null = null;
  private _name: string = '';

  constructor() {}

  public Load(src: string): Texture {
    this._name = src;
    this._Load(src);
    return this;
  }

  /**
   * Create a solid color texture
   * @param r Red component (0-255)
   * @param g Green component (0-255)
   * @param b Blue component (0-255)
   * @param a Alpha component (0-255)
   * @returns This texture instance
   */
  public CreateSolidColor(r: number, g: number, b: number, a: number = 255): Texture {
    this._name = `solid_${r}_${g}_${b}_${a}`;
    
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    this._texture = GL.createTexture();
    GL.bindTexture(GL.TEXTURE_2D, this._texture);
    GL.texImage2D(
      GL.TEXTURE_2D, 
      0, 
      GL.RGBA,
      1, 1, 0, 
      GL.RGBA, 
      GL.UNSIGNED_BYTE,
      new Uint8Array([r, g, b, a])
    );
    
    // Set texture parameters
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.NEAREST);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MAG_FILTER, GL.NEAREST);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_WRAP_S, GL.CLAMP_TO_EDGE);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_WRAP_T, GL.CLAMP_TO_EDGE);
    
    GL.bindTexture(GL.TEXTURE_2D, null);
    
    return this;
  }

  private _Load(src: string): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    this._texture = GL.createTexture();
    GL.bindTexture(GL.TEXTURE_2D, this._texture);
    GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGBA,
                  1, 1, 0, GL.RGBA, GL.UNSIGNED_BYTE,
                  new Uint8Array([0, 0, 255, 255]));

    const img = new Image();
    img.src = src;
    img.onload = () => {
      if (!GL || !this._texture) {
        throw new Error('WebGL context or texture is not initialized');
      }

      GL.bindTexture(GL.TEXTURE_2D, this._texture);
      GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGBA, GL.RGBA, GL.UNSIGNED_BYTE, img);
      GL.generateMipmap(GL.TEXTURE_2D);
      GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.LINEAR_MIPMAP_LINEAR);
      GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MAG_FILTER, GL.LINEAR);
      GL.bindTexture(GL.TEXTURE_2D, null);
    };
  }

  public Bind(index: number): void {
    if (!GL || !this._texture) {
      return;
    }

    GL.activeTexture(GL.TEXTURE0 + index);
    GL.bindTexture(GL.TEXTURE_2D, this._texture);
  }

  public Unbind(): void {
    if (!GL) {
      return;
    }

    GL.bindTexture(GL.TEXTURE_2D, null);
  }

  // Add getter for texture
  public get texture(): WebGLTexture | null {
    return this._texture;
  }

  // Add setter for texture
  public set texture(value: WebGLTexture | null) {
    this._texture = value;
  }
}
