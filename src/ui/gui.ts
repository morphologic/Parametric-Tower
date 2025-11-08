import GUI from 'lil-gui';

import { easingOptions } from '@/lib/easings';
import type { GradientRange, TowerParams } from '@/state/types';
import { MAX_FLOORS, cloneParams, towerStore, type TowerStore } from '@/state/towerStore';

type GradientKey = keyof Pick<TowerParams, 'twist' | 'scale'>;

export const initTowerGui = (store: TowerStore = towerStore) => {
  const gui = new GUI({ title: 'Tower Controls' });
  const params = cloneParams(store.getState().params);
  let gradientPreview: HTMLDivElement | null = null;

  const updateGradientPreview = () => {
    if (!gradientPreview) {
      return;
    }
    gradientPreview.style.setProperty('--start', params.colorBottom);
    gradientPreview.style.setProperty('--end', params.colorTop);
  };

  const syncFromStore = () => {
    const latest = store.getState().params;
    Object.assign(params, latest);
    Object.assign(params.twist, latest.twist);
    Object.assign(params.scale, latest.scale);
    updateGradientPreview();
    gui.controllersRecursive().forEach((controller) => controller.updateDisplay());
  };

  const setParam = <K extends keyof TowerParams>(key: K, value: TowerParams[K]) => {
    store.getState().setParams({ [key]: value } as Partial<TowerParams>);
    (params[key] as TowerParams[K]) = value;
  };

  const setGradient = (key: GradientKey, partial: Partial<GradientRange>) => {
    store.getState().setGradient(key, partial);
    Object.assign(params[key], partial);
  };

  const structureFolder = gui.addFolder('Structure');
  structureFolder
    .add(params, 'floorCount', 3, MAX_FLOORS, 1)
    .name('Floors')
    .onChange((value: number) => setParam('floorCount', Math.round(value)));
  structureFolder
    .add(params, 'floorHeight', 1, 10, 0.1)
    .name('Floor Height')
    .onChange((value: number) => setParam('floorHeight', value));
  structureFolder
    .add(params, 'baseRadius', 2, 20, 0.1)
    .name('Base Radius')
    .onChange((value: number) => setParam('baseRadius', value));

  const addGradientFolder = (label: string, key: GradientKey, range: [number, number], step: number) => {
    const folder = gui.addFolder(`${label} Gradient`);
    folder
      .add(params[key], 'min', range[0], range[1], step)
      .name('Min')
      .onChange((value: number) => setGradient(key, { min: value }));
    folder
      .add(params[key], 'max', range[0], range[1], step)
      .name('Max')
      .onChange((value: number) => setGradient(key, { max: value }));
    folder
      .add(params[key], 'easing', easingOptions.map((option) => option.value))
      .name('Easing')
      .onChange((value: GradientRange['easing']) => setGradient(key, { easing: value }));
    return folder;
  };

  addGradientFolder('Twist', 'twist', [-360, 360], 1);
  addGradientFolder('Scale', 'scale', [0.3, 1.8], 0.01);

  const colorFolder = gui.addFolder('Colors');

  colorFolder
    .addColor(params, 'colorBottom')
    .name('Base')
    .onChange((value: string) => {
      setParam('colorBottom', value);
      updateGradientPreview();
    });
  colorFolder
    .addColor(params, 'colorTop')
    .name('Crown')
    .onChange((value: string) => {
      setParam('colorTop', value);
      updateGradientPreview();
    });

  gradientPreview = document.createElement('div');
  gradientPreview.className = 'gui-gradient-preview';
  colorFolder.domElement.appendChild(gradientPreview);
  updateGradientPreview();

  gui
    .add(
      {
        reset: () => {
          store.getState().reset();
          syncFromStore();
        },
      },
      'reset'
    )
    .name('Reset Parameters');

  structureFolder.open();

  syncFromStore();

  return gui;
};
