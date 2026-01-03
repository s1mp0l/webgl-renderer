import { mat3, mat4, vec2, vec3, vec4 } from 'gl-matrix';
import { GL, setGLContext } from '../../globals';
import { OPAQUE_FS, OPAQUE_VS, QUAD_COLOUR_FS, QUAD_COLOUR_VS, QUAD_FS, QUAD_VS, SIMPLE_FS, SIMPLE_VS } from '../../Shaders';
import { Box } from '../Geometry/Box';
import { DirectionalLight } from '../Lights/DirectionalLight';
import { Light } from '../Lights/Light';
import { Mesh } from '../Geometry/Mesh';
import { MeshInstance } from '../Geometry/MeshInstance';
import { OrthoCamera } from '../Camera/OrthoCamera';
import { PerspectiveCamera } from '../Camera/PerspectiveCamera';
import { PointLight } from '../Lights/PointLight';
import { Quad } from '../Geometry/Quad';
import { Shader } from '../Shader/Shader';
import { ShaderInstance } from '../Shader/ShaderInstance';
import { Texture } from '../Texture/Texture';

interface Constants {
  [key: string]: any;
}

interface Textures {
  [key: string]: Texture;
}

interface Shaders {
  [key: string]: Shader;
}

interface ShaderParams {
  shader: string;
  params: {
    [key: string]: string;
  };
}

export class Renderer {
  private _canvas!: HTMLCanvasElement;
  private _constants: Constants = {};
  private _textures: Textures = {};
  private _shaders: Shaders = {};
  private _camera!: PerspectiveCamera;
  private _postCamera!: OrthoCamera;
  private _meshes: MeshInstance[] = [];
  private _lights: Light[] = [];
  private _quadDirectional!: MeshInstance;
  private _quadPoint!: MeshInstance;
  private _quadColour!: MeshInstance;
  private _depthBuffer!: WebGLRenderbuffer;
  private _normalBuffer!: WebGLTexture;
  private _positionBuffer!: WebGLTexture;
  private _lightBuffer!: WebGLTexture;
  private _colourBuffer!: WebGLTexture;
  private _zFBO!: WebGLFramebuffer;
  private _lightFBO!: WebGLFramebuffer;
  private _colourFBO!: WebGLFramebuffer;
  private _normalTexture!: Texture;
  private _positionTexture!: Texture;
  private _lightTexture!: Texture;
  private _colourTexture!: Texture;

  constructor() {
    this._Init();
  }

  private _Init(): void {
    this._canvas = document.createElement('canvas');
    document.body.appendChild(this._canvas);

    const gl = this._canvas.getContext('webgl2');
    if (!gl) {
      alert("Unable to initialize WebGL. Your browser or machine may not support it.");
      throw new Error("WebGL not supported");
    }

    // Set the global GL context
    setGLContext(gl);

    this._constants = {};
    this._meshes = [];
    this._lights = [];

    this._textures = {};
    this._textures['test-diffuse'] = new Texture().Load('./assets/rough-wet-cobble-albedo-1024.png');
    this._textures['test-normal'] = new Texture().Load('./assets/rough-wet-cobble-normal-1024.jpg');
    this._textures['worn-bumpy-rock-albedo'] = new Texture().Load(
        './assets/worn-bumpy-rock-albedo-1024.png');
    this._textures['worn-bumpy-rock-normal'] = new Texture().Load(
        './assets/worn-bumpy-rock-normal-1024.jpg');

    this._shaders = {};
    this._shaders['z'] = new Shader(SIMPLE_VS, SIMPLE_FS);
    this._shaders['default'] = new Shader(OPAQUE_VS, OPAQUE_FS);

    this._shaders['post-quad-colour'] = new Shader(
        QUAD_COLOUR_VS, QUAD_COLOUR_FS);
    this._shaders['post-quad-directional'] = new Shader(
        QUAD_VS, QUAD_FS, ['_LIGHT_TYPE_DIRECTIONAL']);
    this._shaders['post-quad-point'] = new Shader(
        QUAD_VS, QUAD_FS, ['_LIGHT_TYPE_POINT']);

    this._camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1.0, 1000.0);
    this._camera.SetPosition(0, 20, 10);
    this._camera.SetTarget(0, 0, -20);

    this._postCamera = new OrthoCamera(0.0, 1.0, 0.0, 1.0, 1.0, 1000.0);

    this._quadDirectional = new MeshInstance(
        new Quad(),
        {light: new ShaderInstance(this._shaders['post-quad-directional'])});
    this._quadDirectional.SetPosition(0.5, 0.5, -10.0);

    this._quadPoint = new MeshInstance(
        new Quad(),
        {light: new ShaderInstance(this._shaders['post-quad-point'])});
    this._quadPoint.SetPosition(0.5, 0.5, -10.0);

    this._quadColour = new MeshInstance(
        new Quad(),
        {colour: new ShaderInstance(this._shaders['post-quad-colour'])});
    this._quadColour.SetPosition(0.5, 0.5, -10.0);

    this._InitGBuffer();
    this.Resize(window.innerWidth, window.innerHeight);
  }

  private _InitGBuffer(): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    // Float textures have only been around for like 15 years.
    // So of course make them an extension.
    GL.getExtension('EXT_color_buffer_float');

    this._depthBuffer = GL.createRenderbuffer()!;
    GL.bindRenderbuffer(GL.RENDERBUFFER, this._depthBuffer);
    GL.renderbufferStorage(
        GL.RENDERBUFFER,
        GL.DEPTH_COMPONENT24,
        window.innerWidth, window.innerHeight);
    GL.bindRenderbuffer(GL.RENDERBUFFER, null);

    this._normalBuffer = GL.createTexture()!;
    GL.bindTexture(GL.TEXTURE_2D, this._normalBuffer);
    GL.texImage2D(
        GL.TEXTURE_2D, 0, GL.RGBA32F, window.innerWidth, window.innerHeight,
        0, GL.RGBA, GL.FLOAT, null);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.NEAREST);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MAG_FILTER, GL.NEAREST);
    GL.bindTexture(GL.TEXTURE_2D, null);

    this._positionBuffer = GL.createTexture()!;
    GL.bindTexture(GL.TEXTURE_2D, this._positionBuffer);
    GL.texImage2D(
        GL.TEXTURE_2D, 0, GL.RGBA32F, window.innerWidth, window.innerHeight,
        0, GL.RGBA, GL.FLOAT, null);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.NEAREST);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MAG_FILTER, GL.NEAREST);
    GL.bindTexture(GL.TEXTURE_2D, null);

    this._lightBuffer = GL.createTexture()!;
    GL.bindTexture(GL.TEXTURE_2D, this._lightBuffer);
    GL.texImage2D(
        GL.TEXTURE_2D, 0, GL.RGBA32F, window.innerWidth, window.innerHeight,
        0, GL.RGBA, GL.FLOAT, null);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.NEAREST);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MAG_FILTER, GL.NEAREST);
    GL.bindTexture(GL.TEXTURE_2D, null);

    this._colourBuffer = GL.createTexture()!;
    GL.bindTexture(GL.TEXTURE_2D, this._colourBuffer);
    GL.texImage2D(
        GL.TEXTURE_2D, 0, GL.RGBA32F, window.innerWidth, window.innerHeight,
        0, GL.RGBA, GL.FLOAT, null);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.NEAREST);
    GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MAG_FILTER, GL.NEAREST);
    GL.bindTexture(GL.TEXTURE_2D, null);

    // Create the FBO's for each pass
    this._zFBO = GL.createFramebuffer()!;
    GL.bindFramebuffer(GL.FRAMEBUFFER, this._zFBO);
    GL.framebufferRenderbuffer(
        GL.FRAMEBUFFER, GL.DEPTH_ATTACHMENT, GL.RENDERBUFFER, this._depthBuffer);
    GL.framebufferTexture2D(
        GL.DRAW_FRAMEBUFFER, GL.COLOR_ATTACHMENT0, GL.TEXTURE_2D, this._normalBuffer, 0);
    GL.framebufferTexture2D(
        GL.DRAW_FRAMEBUFFER, GL.COLOR_ATTACHMENT1, GL.TEXTURE_2D, this._positionBuffer, 0);
    GL.bindFramebuffer(GL.FRAMEBUFFER, null);

    this._lightFBO = GL.createFramebuffer()!;
    GL.bindFramebuffer(GL.FRAMEBUFFER, this._lightFBO);
    GL.framebufferRenderbuffer(
        GL.FRAMEBUFFER, GL.DEPTH_ATTACHMENT, GL.RENDERBUFFER, this._depthBuffer);
    GL.framebufferTexture2D(
        GL.DRAW_FRAMEBUFFER, GL.COLOR_ATTACHMENT0, GL.TEXTURE_2D, this._lightBuffer, 0);
    GL.bindFramebuffer(GL.FRAMEBUFFER, null);

    this._colourFBO = GL.createFramebuffer()!;
    GL.bindFramebuffer(GL.FRAMEBUFFER, this._colourFBO);
    GL.framebufferRenderbuffer(
        GL.FRAMEBUFFER, GL.DEPTH_ATTACHMENT, GL.RENDERBUFFER, this._depthBuffer);
    GL.framebufferTexture2D(
        GL.DRAW_FRAMEBUFFER, GL.COLOR_ATTACHMENT0, GL.TEXTURE_2D, this._colourBuffer, 0);
    GL.bindFramebuffer(GL.FRAMEBUFFER, null);

    // Create texture wrappers
    this._normalTexture = new Texture();
    (this._normalTexture as any)._texture = this._normalBuffer;

    this._positionTexture = new Texture();
    (this._positionTexture as any)._texture = this._positionBuffer;

    this._lightTexture = new Texture();
    (this._lightTexture as any)._texture = this._lightBuffer;

    this._colourTexture = new Texture();
    (this._colourTexture as any)._texture = this._colourBuffer;
  }

  public CreateMeshInstance(mesh: Mesh, shaderParams: ShaderParams): MeshInstance {
    const params: { [key: string]: Texture } = {};
    for (let k in shaderParams.params) {
      params[k] = this._textures[shaderParams.params[k]];
    }

    const m = new MeshInstance(
        mesh,
        {
          z: new ShaderInstance(this._shaders['z']),
          colour: new ShaderInstance(this._shaders[shaderParams.shader])
        }, params);

    this._meshes.push(m);

    return m;
  }

  public CreateLight(type: string): Light | null {
    let l: Light | null = null;

    if (type == 'directional') {
      l = new DirectionalLight();
    } else if (type == 'point') {
      l = new PointLight();
    }

    if (!l) {
      return null;
    }

    this._lights.push(l);

    return l;
  }

  public Resize(w: number, h: number): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    this._canvas.width = w;
    this._canvas.height = h;
    GL.viewport(0, 0, w, h);
  }

  private _SetQuadSizeForLight(quad: MeshInstance, light: PointLight): void {
    const wvp = mat4.create();
    const w = mat4.create();
    mat4.fromTranslation(w, (light as any)._position);

    const viewMatrix = (this._camera as any)._viewMatrix;
    const projectionMatrix = (this._camera as any)._projectionMatrix;

    const _TransformToScreenSpace = (p: vec3): vec4 => {
      const screenPos = vec4.fromValues(
          p[0], p[1], p[2], 1.0);

      vec4.transformMat4(screenPos, screenPos, projectionMatrix);

      screenPos[0] = (screenPos[0] / screenPos[3]) * 0.5 + 0.5;
      screenPos[1] = (screenPos[1] / screenPos[3]) * 0.5 + 0.5;

      return screenPos;
    };

    const lightRadius = ((light as any)._attenuation[0] + (light as any)._attenuation[1]);
    const lightDistance = vec3.distance((this._camera as any)._position, (light as any)._position);

    if (lightDistance < lightRadius) {
      quad.SetPosition(0.5, 0.5, -10);
      quad.Scale(1, 1, 1);
    } else {
      const viewSpaceCenter = vec3.clone((light as any)._position);
      vec3.transformMat4(viewSpaceCenter, viewSpaceCenter, viewMatrix);

      const rightPos = vec3.clone(viewSpaceCenter);
      const upPos = vec3.clone(viewSpaceCenter);
      vec3.add(rightPos, rightPos, vec3.fromValues(lightRadius, 0, 0));
      vec3.add(upPos, upPos, vec3.fromValues(0, -lightRadius, 0));

      const center = _TransformToScreenSpace((light as any)._position);
      const up = _TransformToScreenSpace(upPos);
      const right = _TransformToScreenSpace(rightPos);

      const radius = 2 * Math.max(
          vec2.distance([center[0], center[1]], [up[0], up[1]]),
          vec2.distance([center[0], center[1]], [right[0], right[1]]));

      quad.SetPosition(center[0], center[1], -10);
      quad.Scale(radius, radius, 1);
    }
  }

  public Render(timeElapsed: number): void {
    if (!GL) {
      throw new Error('WebGL context is not initialized');
    }

    this._constants['resolution'] = vec4.fromValues(
        window.innerWidth, window.innerHeight, 0, 0);
    this._camera.UpdateConstants(this._constants);

    this._constants['gBuffer_Normal'] = null;
    this._constants['gBuffer_Position'] = null;
    this._constants['gBuffer_Colour'] = null;
    this._constants['gBuffer_Light'] = null;

    // Z-Prepass + normals
    GL.bindFramebuffer(GL.FRAMEBUFFER, this._zFBO);
    GL.drawBuffers([GL.COLOR_ATTACHMENT0, GL.COLOR_ATTACHMENT1]);

    GL.clearColor(0.0, 0.0, 0.0, 0.0);
    GL.clearDepth(1.0);
    GL.enable(GL.DEPTH_TEST);
    GL.depthMask(true);
    GL.depthFunc(GL.LEQUAL);
    GL.clear(GL.COLOR_BUFFER_BIT | GL.DEPTH_BUFFER_BIT);

    this._camera.UpdateConstants(this._constants);

    for (let m of this._meshes) {
      m.Bind(this._constants, 'z');
      m.Draw();
    }

    GL.useProgram(null);
    GL.bindTexture(GL.TEXTURE_2D, null);

    // Light buffer generation
    GL.bindFramebuffer(GL.FRAMEBUFFER, this._lightFBO);
    GL.drawBuffers([GL.COLOR_ATTACHMENT0]);

    GL.clear(GL.COLOR_BUFFER_BIT);
    GL.disable(GL.DEPTH_TEST);
    GL.enable(GL.BLEND);
    GL.blendFunc(GL.ONE, GL.ONE);

    this._postCamera.UpdateConstants(this._constants);

    this._constants['gBuffer_Normal'] = this._normalTexture;
    this._constants['gBuffer_Position'] = this._positionTexture;

    for (let l of this._lights) {
      l.UpdateConstants(this._constants);

      let quad: MeshInstance | null = null;
      if ((l as any).Type == 'Directional') {
        quad = this._quadDirectional;
      } else if ((l as any).Type == 'Point') {
        quad = this._quadPoint;

        // Calculate screenspace size
        this._SetQuadSizeForLight(quad, l as PointLight);
      }

      if (quad) {
        quad.Bind(this._constants, 'light');
        quad.Draw();
      }
    }

    GL.useProgram(null);
    GL.bindTexture(GL.TEXTURE_2D, null);

    // Colour pass
    GL.bindFramebuffer(GL.FRAMEBUFFER, this._colourFBO);
    GL.drawBuffers([GL.COLOR_ATTACHMENT0]);
    GL.disable(GL.BLEND);
    GL.depthMask(false);
    GL.enable(GL.DEPTH_TEST);

    this._camera.UpdateConstants(this._constants);

    this._constants['gBuffer_Colour'] = null;
    this._constants['gBuffer_Light'] = this._lightTexture;
    this._constants['gBuffer_Normal'] = null;
    this._constants['gBuffer_Position'] = null;

    for (let m of this._meshes) {
      m.Bind(this._constants, 'colour');
      m.Draw();
    }

    GL.useProgram(null);
    GL.bindTexture(GL.TEXTURE_2D, null);
    GL.disable(GL.BLEND);

    // Now just draw directly to screen
    GL.bindFramebuffer(GL.FRAMEBUFFER, null);
    GL.disable(GL.DEPTH_TEST);
    GL.disable(GL.BLEND);

    this._postCamera.UpdateConstants(this._constants);

    // Really dislike JavaScript sometimes.
    this._constants['gQuadTexture'] = this._colourTexture;

    this._quadColour.Bind(this._constants, 'colour');
    this._quadColour.Draw();
  }

  /**
   * Create a mesh instance with solid colors instead of textures
   */
  public CreateColoredMeshInstance(mesh: Mesh, shader: string, color: [number, number, number]): MeshInstance {
    // Create a solid color texture on the fly
    const colorTexture = new Texture().CreateSolidColor(color[0], color[1], color[2]);

    const params: { [key: string]: Texture } = {
      diffuseTexture: colorTexture,
      normalTexture: this._textures['test-normal'] // Use a default normal map
    };

    const m = new MeshInstance(
      mesh,
      {
        z: new ShaderInstance(this._shaders['z']),
        colour: new ShaderInstance(this._shaders[shader])
      }, params);

    this._meshes.push(m);

    return m;
  }
}
