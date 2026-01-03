import { vec3 } from 'gl-matrix';
import { Box } from './Geometry/Box';
import { Light } from './Lights/Light';
import { MeshInstance } from './Geometry/MeshInstance';
import { PointLight } from './Lights/PointLight';
import { Quad } from './Geometry/Quad';
import { Renderer } from './Renderer/Renderer';

interface LightInfo {
  light: Light;
  position: vec3;
  acc: number;
  accSpeed: number;
}

export class LightPrepassDemo {
  private _renderer: Renderer;
  private _previousRAF: number | null = null;
  private _lights: LightInfo[] = [];
  private _meshes: MeshInstance[] = [];

  constructor() {
    this._renderer = new Renderer();
    this._Initialize();
  }

  private _Initialize(): void {
    window.addEventListener('resize', () => {
      this._OnWindowResize();
    }, false);

    this._Init();

    this._RAF();
  }

  private _OnWindowResize(): void {
    this._renderer.Resize(window.innerWidth, window.innerHeight);
  }

  private _Init(): void {
    this._CreateLights();
    this._CreateMeshes();
  }

  private _CreateLights(): void {
    this._lights = [];

    for (let i = -9; i <= 9; i++) {
      const l = this._renderer.CreateLight('point');

      if (!l) {
        continue;
      }

      const v = vec3.fromValues(Math.random(), Math.random(), Math.random());
      vec3.normalize(v, v);

      const p = vec3.fromValues(
        (Math.random() * 2 - 1) * 10,
        3,
        -Math.random() * 10 - 10);

      (l as PointLight).SetColour(v[0], v[1], v[2]);
      (l as PointLight).SetPosition(p[0], p[1], p[2]);
      (l as PointLight).SetRadius(4, 1);

      this._lights.push({
          light: l,
          position: p,
          acc: Math.random() * 10.0,
          accSpeed: Math.random() * 0.5 + 0.5,
      });
    }
  }

  private _CreateMeshes(): void {
    this._meshes = [];

    let m = this._renderer.CreateMeshInstance(
        new Quad(),
        {
          shader: 'default',
          params: {
            diffuseTexture: 'worn-bumpy-rock-albedo',
            normalTexture: 'worn-bumpy-rock-normal',
          }
        });
    m.SetPosition(0, -2, -10);
    m.RotateX(-Math.PI * 0.5);
    m.Scale(50, 50, 1);

    for (let x = -5; x < 5; x++) {
      for (let y = 0; y < 20; y++) {
        let m = this._renderer.CreateMeshInstance(
            new Box(),
            {
              shader: 'default',
              params: {
                diffuseTexture: 'test-diffuse',
                normalTexture: 'test-normal',
              }
            });
        m.SetPosition(x * 4, 0, -y * 4);

        this._meshes.push(m);
      }
    }
  }

  private _RAF(): void {
    requestAnimationFrame((t) => {
      if (this._previousRAF === null) {
        this._previousRAF = t;
      }

      this._RAF();
      this._Step(t - this._previousRAF);
      this._previousRAF = t;
    });
  }

  private _Step(timeElapsed: number): void {
    const timeElapsedS = timeElapsed * 0.001;

    for (let m of this._meshes) {
      m.RotateY(timeElapsedS);
    }

    for (let l of this._lights) {
      l.acc += timeElapsed * 0.001 * l.accSpeed;

      if (l.light instanceof PointLight) {
        l.light.SetPosition(
            l.position[0] + 10 * Math.cos(l.acc),
            l.position[1],
            l.position[2] + 10 * Math.sin(l.acc));
      }
    }

    this._renderer.Render(timeElapsedS);
  }
}
