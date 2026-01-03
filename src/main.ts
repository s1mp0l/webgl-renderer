import { LightPrepassDemo } from './classes';

let _APP: LightPrepassDemo | null = null;

window.addEventListener('DOMContentLoaded', () => {
  _APP = new LightPrepassDemo();
});
