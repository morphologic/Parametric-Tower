import './styles/main.css';

import { TowerScene } from '@/scene/TowerScene';
import { towerStore } from '@/state/towerStore';
import { initTowerGui } from '@/ui/gui';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Root container #app was not found.');
}

const canvas = document.createElement('canvas');
canvas.id = 'tower-canvas';
app.appendChild(canvas);

const towerScene = new TowerScene(canvas);

const rerenderTower = () => {
  towerScene.updateTower(towerStore.getState().params);
};

rerenderTower();

const unsubscribe = towerStore.subscribe(() => {
  rerenderTower();
});

initTowerGui(towerStore);
towerScene.start();

window.addEventListener('resize', () => towerScene.resize());
window.addEventListener('beforeunload', () => {
  unsubscribe();
  towerScene.dispose();
});
