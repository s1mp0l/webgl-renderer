import { DonutDemo } from './Objects/Demo/DonutDemo';

let _APP: DonutDemo | null = null;

window.addEventListener('DOMContentLoaded', () => {
  console.log('Starting DonutDemo...');
  _APP = new DonutDemo();
});
