import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SoilPlot, InventoryItem, FarmAnimal } from '../types/game';
import { CROPS_CONFIG } from '../data/gameConfig';
import { soundService } from '../services/sound';

interface Farm3DCanvasProps {
  plots: SoilPlot[];
  animals: FarmAnimal[];
  inventory: InventoryItem[];
  onPlant: (plotId: number, cropId: string) => boolean;
  onWater: (plotId: number) => boolean;
  onHarvest: (plotId: number) => { cropName: string; count: number; xp: number; coins: number } | null;
  onUnlockPlot: (plotId: number) => boolean;
  onFeedAnimal: (id: string) => boolean;
  onCollectAnimal: (id: string) => { produceName: string; icon: string; count: number; xp: number } | null;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  selectedSeedId: string | null;
  onSelectPlotForAction: (plot: SoilPlot) => void;
}

export const Farm3DCanvas: React.FC<Farm3DCanvasProps> = ({
  plots,
  animals,
  inventory: _inventory,
  onPlant: _onPlant,
  onWater,
  onHarvest,
  onUnlockPlot,
  onFeedAnimal,
  onCollectAnimal,
  onShowToast,
  selectedSeedId,
  onSelectPlotForAction,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const plotsMeshMap = useRef<Map<number, THREE.Group>>(new Map());

  // Keep latest props in refs for animation loop / raycaster callbacks
  const propsRef = useRef({
    plots,
    animals,
    selectedSeedId,
    onWater,
    onHarvest,
    onUnlockPlot,
    onFeedAnimal,
    onCollectAnimal,
    onShowToast,
    onSelectPlotForAction,
  });

  useEffect(() => {
    propsRef.current = {
      plots,
      animals,
      selectedSeedId,
      onWater,
      onHarvest,
      onUnlockPlot,
      onFeedAnimal,
      onCollectAnimal,
      onShowToast,
      onSelectPlotForAction,
    };
  }, [plots, animals, selectedSeedId, onWater, onHarvest, onUnlockPlot, onFeedAnimal, onCollectAnimal, onShowToast, onSelectPlotForAction]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Software WebGL detection
    const canvasGlProbe = document.createElement('canvas');
    const gl = canvasGlProbe.getContext('webgl2');
    const ext = gl ? gl.getExtension('WEBGL_debug_renderer_info') : null;
    const gpu = ext && gl ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky blue
    scene.fog = new THREE.FogExp2(0x87ceeb, 0.015);
    sceneRef.current = scene;

    // Camera
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 16, 18);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSoftwareGl ? 1 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // PMREM Generator & Studio Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't go below ground
    controls.minDistance = 8;
    controls.maxDistance = 35;
    controlsRef.current = controls;

    // Lighting
    const ambientLight = new THREE.HemisphereLight(0xffffff, 0x444433, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfffaed, 1.2);
    dirLight.position.set(20, 30, 20);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 60;
    const d = 15;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // --- Create 3D Farm Environment ---

    // 1. Terrain / Grass ground
    const groundGeo = new THREE.PlaneGeometry(80, 80);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      roughness: 0.8,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 2. Wooden Fence Perimeter
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 });
    for (let i = -18; i <= 18; i += 3) {
      // North & South fences
      [18, -18].forEach(z => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 0.4), fenceMat);
        post.position.set(i, 0.75, z);
        post.castShadow = true;
        scene.add(post);
      });
      // East & West fences
      [18, -18].forEach(x => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 0.4), fenceMat);
        post.position.set(x, 0.75, i);
        post.castShadow = true;
        scene.add(post);
      });
    }

    // 3. Farmhouse
    const houseGroup = new THREE.Group();
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });

    const houseBase = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 5), baseMat);
    houseBase.position.y = 2;
    houseBase.castShadow = true;
    houseBase.receiveShadow = true;
    houseGroup.add(houseBase);

    const roofGeo = new THREE.ConeGeometry(5, 3, 4);
    const houseRoof = new THREE.Mesh(roofGeo, roofMat);
    houseRoof.position.y = 5.5;
    houseRoof.rotation.y = Math.PI / 4;
    houseRoof.castShadow = true;
    houseGroup.add(houseRoof);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.2), woodMat);
    door.position.set(0, 1.1, 2.51);
    houseGroup.add(door);

    houseGroup.position.set(-10, 0, -8);
    scene.add(houseGroup);

    // 4. Barn / Animal Shelter
    const barnGroup = new THREE.Group();
    const barnBase = new THREE.Mesh(new THREE.BoxGeometry(5, 3.5, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 }));
    barnBase.position.y = 1.75;
    barnBase.castShadow = true;
    barnGroup.add(barnBase);

    const barnRoof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.4, 4.4), woodMat);
    barnRoof.position.y = 3.7;
    barnGroup.add(barnRoof);
    barnGroup.position.set(10, 0, -8);
    scene.add(barnGroup);

    // 5. Build Soil Plots (3x4 grid)
    const plotsGroup = new THREE.Group();
    scene.add(plotsGroup);
    plotsMeshMap.current.clear();

    const soilMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const lockedSoilMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.8 });

    plots.forEach((plot, index) => {
      const row = Math.floor(index / 4);
      const col = index % 4;
      const x = (col - 1.5) * 3.2;
      const z = (row - 1.5) * 3.2;

      const plotGroup = new THREE.Group();
      plotGroup.position.set(x, 0.1, z);
      plotGroup.userData = { plotId: plot.id };

      // Soil tile base
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.2, 2.8),
        plot.isUnlocked ? soilMat : lockedSoilMat
      );
      tile.castShadow = true;
      tile.receiveShadow = true;
      plotGroup.add(tile);

      // Crop or placeholder visual
      if (plot.isUnlocked && plot.cropId) {
        const cropMesh = createCrop3D(plot.cropId, plot.growthStage, plot.watered);
        cropMesh.name = 'cropMesh';
        plotGroup.add(cropMesh);
      }

      plotsGroup.add(plotGroup);
      plotsMeshMap.current.set(plot.id, plotGroup);
    });

    // Raycaster for clicking plots
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(plotsGroup.children, true);

      if (intersects.length > 0) {
        let obj: THREE.Object3D | null = intersects[0].object;
        while (obj && !obj.userData?.plotId) {
          obj = obj.parent;
        }
        if (obj && obj.userData?.plotId) {
          const clickedPlotId = obj.userData.plotId;
          const currentPlot = propsRef.current.plots.find(p => p.id === clickedPlotId);
          if (currentPlot) {
            handlePlotInteraction(currentPlot);
          }
        }
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('click', onClick);

    // Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Gentle floating animation on mature crops
      plotsMeshMap.current.forEach((plotGroup, plotId) => {
        const p = propsRef.current.plots.find(item => item.id === plotId);
        const crop = plotGroup.getObjectByName('cropMesh');
        if (crop && p?.growthStage === 3) {
          crop.position.y = 0.3 + Math.sin(clock.getElapsedTime() * 4 + plotId) * 0.08;
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      domElem.removeEventListener('click', onClick);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []); // Run once on mount, update plots via scene updates

  // Helper to create 3D crop representation
  function createCrop3D(cropId: string, stage: number, watered: boolean): THREE.Group {
    const group = new THREE.Group();
    const config = CROPS_CONFIG.find(c => c.id === cropId);

    let color = 0x22c55e;
    if (cropId === 'carrot') color = 0xf97316;
    else if (cropId === 'corn') color = 0xeab308;
    else if (cropId === 'strawberry') color = 0xef4444;
    else if (cropId === 'sunflower') color = 0xfacc15;

    const plantMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });

    if (stage === 1) {
      // Sprout
      const sprout = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), plantMat);
      sprout.position.y = 0.2;
      group.add(sprout);
    } else if (stage === 2) {
      // Growing
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.8), leafMat);
      stem.position.y = 0.4;
      group.add(stem);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), plantMat);
      top.position.y = 0.8;
      group.add(top);
    } else {
      // Mature
      const main = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6), plantMat);
      main.position.y = 0.6;
      main.castShadow = true;
      group.add(main);

      const leaf1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.3), leafMat);
      leaf1.position.set(0.4, 0.3, 0);
      group.add(leaf1);
    }

    if (!watered) {
      // Add a water drop indicator floating above
      const dropGeo = new THREE.ConeGeometry(0.15, 0.4, 8);
      const dropMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const drop = new THREE.Mesh(dropGeo, dropMat);
      drop.position.y = 1.5;
      group.add(drop);
    }

    return group;
  }

  const handlePlotInteraction = (plot: SoilPlot) => {
    soundService.playClick();
    const { selectedSeedId, onWater, onHarvest, onUnlockPlot, onShowToast, onSelectPlotForAction } = propsRef.current;

    if (!plot.isUnlocked) {
      if (confirm(`Mở khóa ô đất này với giá ${plot.unlockCost} 🪙?`)) {
        const success = onUnlockPlot(plot.id);
        if (success) {
          soundService.playCoin();
          onShowToast('Mở khóa ô đất thành công!', 'success');
        } else {
          onShowToast('Không đủ vàng để mở khóa!', 'error');
        }
      }
      return;
    }

    if (!plot.cropId) {
      if (!selectedSeedId) {
        onSelectPlotForAction(plot);
        return;
      }
    } else if (plot.growthStage === 3) {
      const res = onHarvest(plot.id);
      if (res) {
        soundService.playHarvest();
        soundService.playCoin();
        onShowToast(`Thu hoạch thành công ${res.count} ${res.cropName}! (+${res.xp} XP)`, 'success');
      }
    } else if (!plot.watered) {
      const success = onWater(plot.id);
      if (success) {
        soundService.playWater();
        onShowToast('Đã tưới nước cho cây!', 'success');
      }
    } else {
      onShowToast('Cây đang phát triển, xin vui lòng đợi...', 'info');
    }
  };

  return (
    <div className="relative w-full h-[65vh] sm:h-[72vh] rounded-3xl overflow-hidden shadow-2xl border-4 border-emerald-600 bg-sky-200">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* 3D Viewport Controls Hint */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-2 rounded-2xl shadow border border-emerald-300 text-xs font-bold text-emerald-900 pointer-events-none flex items-center gap-2">
        <span>🌍 Góc nhìn 3D Toàn cảnh · Xoay/Phóng to bằng chuột</span>
      </div>
    </div>
  );
};
