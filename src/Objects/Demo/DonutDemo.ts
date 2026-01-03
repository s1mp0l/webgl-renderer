import { vec3 } from 'gl-matrix';
import { ModelLoader } from '../Model/ModelLoader';
import { MeshInstance } from '../Geometry/MeshInstance';
import { Renderer } from '../Renderer/Renderer';
import { Light } from '../Lights/Light';
import { PointLight } from '../Lights/PointLight';
import { Quad } from '../Geometry/Quad';
import { Box } from '../Geometry/Box';

interface LightInfo {
  light: Light;
  position: vec3;
  acc: number;
  accSpeed: number;
}

export class DonutDemo {
  private _renderer: Renderer;
  private _previousRAF: number | null = null;
  private _lights: LightInfo[] = [];
  private _donutInstance: MeshInstance | null = null;
  private _modelLoader = ModelLoader.Instance;

  constructor() {
    console.log('Creating SimplifiedDonutDemo...');
    this._renderer = new Renderer();
    this._Initialize();
  }

  private _Initialize(): void {
    console.log('Initializing SimplifiedDonutDemo...');
    window.addEventListener('resize', () => {
      this._OnWindowResize();
    }, false);

    this._Init();
    this._RAF();
  }

  private _OnWindowResize(): void {
    this._renderer.Resize(window.innerWidth, window.innerHeight);
  }

  private async _Init(): Promise<void> {
    console.log('Starting _Init...');
    // Create lights
    this._CreateLights();

    // Load donut model
    await this._LoadDonutModel();
    console.log('_Init complete.');
  }

  private _CreateLights(): void {
    console.log('Creating lights...');
    this._lights = [];

    // Create a few point lights
    for (let i = -1; i <= 1; i++) {
      const l = this._renderer.CreateLight('point');

      if (!l) {
        continue;
      }

      const v = vec3.fromValues(Math.random(), Math.random(), Math.random());
      vec3.normalize(v, v);

      const p = vec3.fromValues(
        i * 5,
        3,
        -5);

      (l as PointLight).SetColour(v[0], v[1], v[2]);
      (l as PointLight).SetPosition(p[0], p[1], p[2]);
      (l as PointLight).SetRadius(8, 2);

      this._lights.push({
          light: l,
          position: p,
          acc: Math.random() * 10.0,
          accSpeed: Math.random() * 0.5 + 0.5,
      });
    }
    console.log(`Created ${this._lights.length} lights.`);
  }

  private async _LoadDonutModel(): Promise<void> {
    console.log('Loading donut model...');
    try {
      // Create a ground plane
      console.log('Creating ground plane...');
      const ground = this._renderer.CreateMeshInstance(
        new Quad(),
        {
          shader: 'default',
          params: {
            diffuseTexture: 'worn-bumpy-rock-albedo',
            normalTexture: 'worn-bumpy-rock-normal',
          }
        });

      ground.SetPosition(0, -2, -10);
      ground.RotateX(-Math.PI * 0.5);
      ground.Scale(50, 50, 1);
      console.log('Ground plane created.');

      // Load the donut model
      try {
        console.log('Attempting to load donut model...');
        const model = await this._modelLoader.loadModel('./assets/models/test_donut.obj');
        console.log('Donut model loaded successfully.');

        // Create model instance with textures
        this._donutInstance = this._renderer.CreateMeshInstance(
          model,
          {
            shader: 'default',
            params: {
              diffuseTexture: 'test-diffuse',
              normalTexture: 'test-normal',
            }
          });

        // Position the donut
        this._donutInstance.SetPosition(0, 0, -10);

        // Scale the donut to be visible
        this._donutInstance.Scale(3, 3, 3);
        console.log('Donut instance created and positioned.');
      } catch (error) {
        console.error('Error loading donut model:', error);

        // Fallback to a box if model loading fails
        console.log('Falling back to a box...');
        this._donutInstance = this._renderer.CreateMeshInstance(
          new Box(),
          {
            shader: 'default',
            params: {
              diffuseTexture: 'test-diffuse',
              normalTexture: 'test-normal',
            }
          });

        this._donutInstance.SetPosition(0, 0, -10);
        console.log('Box fallback created.');
      }

    } catch (error) {
      console.error('Error setting up scene:', error);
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

    // Rotate donut model
    if (this._donutInstance) {
      this._donutInstance.RotateY(timeElapsedS * 0.5);
    }

    // Animate lights
    for (let l of this._lights) {
      l.acc += timeElapsed * 0.001 * l.accSpeed;

      if (l.light instanceof PointLight) {
        l.light.SetPosition(
            l.position[0],
            l.position[1] + Math.sin(l.acc) * 2,
            l.position[2] + Math.cos(l.acc) * 2);
      }
    }

    // Render the scene
    this._renderer.Render(timeElapsedS);
  }
}
