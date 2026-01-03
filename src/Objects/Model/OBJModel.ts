import { GL } from '../../globals';
import { OBJData, OBJLoader } from '../../Loaders/OBJLoader';
import { Mesh } from '../Geometry/Mesh';
import { ShaderInstance } from '../Shader/ShaderInstance';

/**
 * A 3D model loaded from an OBJ file
 */
export class OBJModel extends Mesh {
  private _url: string;
  private _objData: OBJData | null = null;
  private _isLoaded: boolean = false;
  private _tangents: number[] = [];

  /**
   * Create a new OBJ model
   * @param url URL to the OBJ file
   */
  constructor(url: string) {
    super();
    this._url = url;
    console.log(`OBJModel created for ${url}`);
  }

  /**
   * Load the OBJ file
   */
  public async load(): Promise<void> {
    if (this._isLoaded) {
      console.log(`Model already loaded: ${this._url}`);
      return;
    }

    try {
      console.log(`Starting to load OBJ data from ${this._url}...`);
      this._objData = await OBJLoader.loadFromURL(this._url);
      console.log(`OBJ data loaded, generating tangents...`);
      this._generateTangents();
      console.log(`Tangents generated, setting up buffers...`);
      this._setupBuffers();
      this._isLoaded = true;
      console.log(`OBJ model fully loaded: ${this._url}`);
    } catch (error) {
      console.error(`Failed to load OBJ model from ${this._url}:`, error);
      throw error;
    }
  }

  /**
   * Check if the model is loaded
   */
  public get isLoaded(): boolean {
    return this._isLoaded;
  }

  /**
   * Generate tangent vectors for normal mapping
   */
  private _generateTangents(): void {
    if (!this._objData) {
      console.error('Cannot generate tangents: No OBJ data available');
      return;
    }

    const { positions, normals, uvs, indices } = this._objData;
    
    console.log(`Generating tangents for model with ${positions.length/3} vertices and ${indices.length/3} triangles`);
    
    // Initialize tangents array
    this._tangents = new Array(positions.length).fill(0);
    
    // For each triangle
    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i] * 3;
      const i1 = indices[i + 1] * 3;
      const i2 = indices[i + 2] * 3;
      
      const uv0 = indices[i] * 2;
      const uv1 = indices[i + 1] * 2;
      const uv2 = indices[i + 2] * 2;
      
      // Get positions
      const p0 = [positions[i0], positions[i0 + 1], positions[i0 + 2]];
      const p1 = [positions[i1], positions[i1 + 1], positions[i1 + 2]];
      const p2 = [positions[i2], positions[i2 + 1], positions[i2 + 2]];
      
      // Get UVs
      const w0 = [uvs[uv0], uvs[uv0 + 1]];
      const w1 = [uvs[uv1], uvs[uv1 + 1]];
      const w2 = [uvs[uv2], uvs[uv2 + 1]];
      
      // Calculate edges
      const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      const e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      
      // Calculate UV deltas
      const x1 = w1[0] - w0[0];
      const x2 = w2[0] - w0[0];
      const y1 = w1[1] - w0[1];
      const y2 = w2[1] - w0[1];
      
      // Calculate tangent
      const det = (x1 * y2 - x2 * y1);
      if (Math.abs(det) < 0.0001) {
        // Degenerate case, use a default tangent
        const t = [1, 0, 0];
        
        // Add to tangents
        this._tangents[i0] += t[0];
        this._tangents[i0 + 1] += t[1];
        this._tangents[i0 + 2] += t[2];
        
        this._tangents[i1] += t[0];
        this._tangents[i1 + 1] += t[1];
        this._tangents[i1 + 2] += t[2];
        
        this._tangents[i2] += t[0];
        this._tangents[i2 + 1] += t[1];
        this._tangents[i2 + 2] += t[2];
        continue;
      }
      
      const r = 1.0 / det;
      const t = [
        (e1[0] * y2 - e2[0] * y1) * r,
        (e1[1] * y2 - e2[1] * y1) * r,
        (e1[2] * y2 - e2[2] * y1) * r
      ];
      
      // Add to tangents
      this._tangents[i0] += t[0];
      this._tangents[i0 + 1] += t[1];
      this._tangents[i0 + 2] += t[2];
      
      this._tangents[i1] += t[0];
      this._tangents[i1 + 1] += t[1];
      this._tangents[i1 + 2] += t[2];
      
      this._tangents[i2] += t[0];
      this._tangents[i2 + 1] += t[1];
      this._tangents[i2 + 2] += t[2];
    }
    
    // Normalize tangents
    for (let i = 0; i < this._tangents.length; i += 3) {
      const x = this._tangents[i];
      const y = this._tangents[i + 1];
      const z = this._tangents[i + 2];
      
      const length = Math.sqrt(x * x + y * y + z * z);
      
      if (length > 0) {
        this._tangents[i] = x / length;
        this._tangents[i + 1] = y / length;
        this._tangents[i + 2] = z / length;
      }
    }
    
    console.log('Tangents generation complete');
  }

  /**
   * Set up WebGL buffers for the model
   */
  private _setupBuffers(): void {
    if (!this._objData || !GL) {
      console.error('Cannot set up buffers: No OBJ data or GL context available');
      return;
    }

    const { positions, normals, uvs, indices } = this._objData;
    
    console.log('Setting up WebGL buffers for model...');
    
    // Create buffers
    this._BufferData({ size: 3, data: positions }, 'positions');
    this._BufferData({ size: 3, data: normals }, 'normals');
    this._BufferData({ size: 3, data: this._tangents }, 'tangents');
    this._BufferData({ size: 2, data: uvs }, 'uvs');
    this._BufferData({ data: indices }, 'index');
    
    console.log('WebGL buffers set up successfully');
  }

  /**
   * Override the _OnInit method from Mesh
   */
  protected _OnInit(): void {
    // Initialization is handled by the load method
  }

  /**
   * Override the Bind method to check if the model is loaded
   */
  public Bind(shader: ShaderInstance): void {
    if (!this._isLoaded) {
      console.warn('Attempting to bind an unloaded OBJ model');
      return;
    }
    
    super.Bind(shader);
  }

  /**
   * Override the Draw method to check if the model is loaded
   */
  public Draw(): void {
    if (!this._isLoaded) {
      console.warn('Attempting to draw an unloaded OBJ model');
      return;
    }
    
    super.Draw();
  }
}
