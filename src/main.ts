import { LightPrepassDemo } from './Objects';

let _APP: LightPrepassDemo | null = null;

window.addEventListener('DOMContentLoaded', () => {
  _APP = new LightPrepassDemo();
});
