import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  InstancedMesh,
  Material,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { evaluateEasing } from '@/lib/easings';
import type { TowerParams } from '@/state/types';
import { MAX_FLOORS } from '@/state/towerStore';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export class TowerScene {
  private renderer: WebGLRenderer;
  private scene: Scene;
  private camera: PerspectiveCamera;
  private controls: OrbitControls;
  private instancedMesh: InstancedMesh;
  private dummy = new Object3D();
  private animationFrame = 0;
  private gradientBottom = new Color();
  private gradientTop = new Color();
  private gradientMix = new Color();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.outputColorSpace = SRGBColorSpace;

    this.scene = new Scene();
    this.scene.background = new Color('#05070f');

    this.camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
    this.camera.position.set(24, 26, 34);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 40, 0);

    this.instancedMesh = this.createFloorMesh();

    this.scene.add(this.instancedMesh);
    this.addLights();
  }

  start() {
    const renderLoop = () => {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.animationFrame = window.requestAnimationFrame(renderLoop);
    };

    renderLoop();
  }

  resize() {
    const { innerWidth, innerHeight } = window;
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
  }

  updateTower(params: TowerParams) {
    const floors = Math.max(1, Math.min(MAX_FLOORS, Math.round(params.floorCount)));
    this.instancedMesh.count = floors;

    this.gradientBottom.set(params.colorBottom);
    this.gradientTop.set(params.colorTop);

    const heightStep = params.floorHeight;
    const thickness = Math.max(0.25, params.floorHeight * 0.65);

    for (let index = 0; index < floors; index += 1) {
      const normalized = floors > 1 ? index / (floors - 1) : 0;
      const twistEase = evaluateEasing(normalized, params.twist.easing);
      const scaleEase = evaluateEasing(normalized, params.scale.easing);

      const twist = lerp(params.twist.min, params.twist.max, twistEase);
      const scale = lerp(params.scale.min, params.scale.max, scaleEase);

      this.dummy.position.set(0, index * heightStep, 0);
      this.dummy.rotation.set(0, (twist * Math.PI) / 180, 0);
      this.dummy.scale.set(scale * params.baseRadius * 2, thickness, scale * params.baseRadius * 2);
      this.dummy.updateMatrix();

      this.instancedMesh.setMatrixAt(index, this.dummy.matrix);

      this.gradientMix.copy(this.gradientBottom).lerp(this.gradientTop, normalized);
      this.instancedMesh.setColorAt(index, this.gradientMix);
    }

    this.instancedMesh.instanceMatrix.needsUpdate = true;
    if (this.instancedMesh.instanceColor) {
      this.instancedMesh.instanceColor.needsUpdate = true;
    }

    this.controls.target.set(0, (floors * heightStep) / 2, 0);
  }

  dispose() {
    window.cancelAnimationFrame(this.animationFrame);
    this.instancedMesh.geometry.dispose();
    if (Array.isArray(this.instancedMesh.material)) {
      this.instancedMesh.material.forEach((material: Material) => material.dispose());
    } else {
      this.instancedMesh.material.dispose();
    }
    this.renderer.dispose();
    this.controls.dispose();
  }

  private addLights() {
    const ambient = new AmbientLight(0xffffff, 0.6);
    const sun = new DirectionalLight(0xffffff, 1.2);
    sun.position.set(30, 60, 20);
    const fill = new DirectionalLight(0x80b3ff, 0.5);
    fill.position.set(-40, 20, -10);

    this.scene.add(ambient);
    this.scene.add(sun);
    this.scene.add(fill);
  }

  private createFloorMesh() {
    const geometry = new BoxGeometry(1, 1, 1, 1, 1, 1);
    geometry.translate(0, 0.5, 0);

    const material = new MeshStandardMaterial({
      color: '#ffffff',
      metalness: 0.2,
      roughness: 0.55,
      vertexColors: true,
    });

    const mesh = new InstancedMesh(geometry, material, MAX_FLOORS);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);

    return mesh;
  }
}
