import { OBJModel } from './OBJModel';

/**
 * Model loader class for loading and caching 3D models
 */
export class ModelLoader {
  private static _instance: ModelLoader;
  private _models: Map<string, OBJModel> = new Map();
  private _loadingPromises: Map<string, Promise<OBJModel>> = new Map();

  /**
   * Get the singleton instance
   */
  public static get Instance(): ModelLoader {
    if (!ModelLoader._instance) {
      ModelLoader._instance = new ModelLoader();
    }
    return ModelLoader._instance;
  }

  /**
   * Private constructor for singleton pattern
   */
  private constructor() {}

  /**
   * Load a model from a URL
   * @param url URL to the model file
   * @returns Promise that resolves with the loaded model
   */
  public async loadModel(url: string): Promise<OBJModel> {
    console.log(`Requesting model: ${url}`);

    // Check if we already have this model
    if (this._models.has(url)) {
      console.log(`Model already loaded: ${url}`);
      return this._models.get(url)!;
    }

    // Check if we're already loading this model
    if (this._loadingPromises.has(url)) {
      console.log(`Model already loading: ${url}`);
      return this._loadingPromises.get(url)!;
    }

    // Start loading the model
    console.log(`Starting to load model: ${url}`);
    const loadPromise = this._loadModelInternal(url);
    this._loadingPromises.set(url, loadPromise);

    try {
      const model = await loadPromise;
      // Cache the model
      this._models.set(url, model);
      // Remove from loading promises
      this._loadingPromises.delete(url);
      console.log(`Model loaded and cached: ${url}`);
      return model;
    } catch (error) {
      // Remove from loading promises on error
      this._loadingPromises.delete(url);
      console.error(`Failed to load model: ${url}`, error);
      throw error;
    }
  }

  /**
   * Internal method to load a model
   */
  private async _loadModelInternal(url: string): Promise<OBJModel> {
    try {
      console.log(`Loading model from ${url}...`);
      const model = new OBJModel(url);
      await model.load();
      console.log(`Model loaded successfully: ${url}`);
      return model;
    } catch (error) {
      console.error(`Failed to load model from ${url}:`, error);
      throw error;
    }
  }

  /**
   * Get a model by URL (returns null if not loaded)
   */
  public getModel(url: string): OBJModel | null {
    return this._models.get(url) || null;
  }

  /**
   * Check if a model is loaded
   */
  public isModelLoaded(url: string): boolean {
    return this._models.has(url);
  }

  /**
   * Check if a model is currently loading
   */
  public isModelLoading(url: string): boolean {
    return this._loadingPromises.has(url);
  }
}
