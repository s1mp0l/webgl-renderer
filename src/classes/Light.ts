interface Constants {
  [key: string]: any;
}

export class Light {
  constructor() {}

  public get Type(): string {
    return 'Base';
  }

  public UpdateConstants(_constants: Constants): void {
    // To be implemented by subclasses
  }
}
