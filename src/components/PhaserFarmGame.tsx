import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { SoilPlot, FarmAnimal, InventoryItem } from '../types/game';
import { CROPS_CONFIG } from '../data/gameConfig';
import { soundService } from '../services/sound';

interface PhaserFarmGameProps {
  plots: SoilPlot[];
  animals: FarmAnimal[];
  inventory: InventoryItem[];
  onPlant: (plotId: number, cropId: string) => boolean;
  onWater: (plotId: number) => boolean;
  onHarvest: (plotId: number) => { cropName: string; count: number; xp: number; coins: number } | null;
  onUnlockPlot: (plotId: number) => boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  selectedSeedId: string | null;
  onSelectPlotForAction: (plot: SoilPlot) => void;
}

export const PhaserFarmGame: React.FC<PhaserFarmGameProps> = ({
  plots,
  animals: _animals,
  inventory: _inventory,
  onPlant: _onPlant,
  onWater,
  onHarvest,
  onUnlockPlot,
  onShowToast,
  selectedSeedId: _selectedSeedId,
  onSelectPlotForAction,
}) => {
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameInstanceRef = useRef<Phaser.Game | null>(null);

  const propsRef = useRef({
    plots,
    onWater,
    onHarvest,
    onUnlockPlot,
    onShowToast,
    onSelectPlotForAction,
  });

  useEffect(() => {
    propsRef.current = {
      plots,
      onWater,
      onHarvest,
      onUnlockPlot,
      onShowToast,
      onSelectPlotForAction,
    };
  }, [plots, onWater, onHarvest, onUnlockPlot, onShowToast, onSelectPlotForAction]);

  useEffect(() => {
    if (!gameContainerRef.current) return;

    class CozyIsometricFarmScene extends Phaser.Scene {
      private plotSprites: Map<number, Phaser.GameObjects.Container> = new Map();
      private mapGroup!: Phaser.GameObjects.Group;
      private isDragging = false;
      private dragStartX = 0;
      private dragStartY = 0;

      constructor() {
        super('CozyIsometricFarmScene');
      }

      preload() {
        this.generateZingMeTextures();
      }

      create() {
        // Cozy sky gradient background color
        this.cameras.main.setBackgroundColor('#a5f3fc');

        this.mapGroup = this.add.group();

        // Create rich 2.5D farm environment (grass, trees, fence, farmhouse)
        this.createCozyEnvironment();

        // Render plots
        this.updatePlots();

        // Camera panning & zooming
        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          this.isDragging = true;
          this.dragStartX = pointer.x;
          this.dragStartY = pointer.y;
        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
          if (!this.isDragging) return;
          const dx = pointer.x - this.dragStartX;
          const dy = pointer.y - this.dragStartY;
          this.cameras.main.scrollX -= dx;
          this.cameras.main.scrollY -= dy;
          this.dragStartX = pointer.x;
          this.dragStartY = pointer.y;
        });

        this.input.on('pointerup', () => {
          this.isDragging = false;
        });

        this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: any[], _deltaX: number, deltaY: number) => {
          const cam = this.cameras.main;
          let newZoom = cam.zoom - deltaY * 0.001;
          newZoom = Phaser.Math.Clamp(newZoom, 0.7, 1.8);
          cam.setZoom(newZoom);
        });

        this.cameras.main.centerOn(450, 250);
      }

      private generateZingMeTextures() {
        // 1. 2.5D Extruded Soil Plot with depth thickness & warm borders
        const createExtrudedSoilTexture = (key: string, topColor: string, sideColor: string, hasPlow: boolean) => {
          const canvas = document.createElement('canvas');
          canvas.width = 140;
          canvas.height = 90;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          ctx.clearRect(0, 0, 140, 90);

          // 3D Extrusion Side faces
          if (hasPlow) {
            ctx.fillStyle = sideColor;
            ctx.beginPath();
            ctx.moveTo(10, 45);
            ctx.lineTo(70, 75);
            ctx.lineTo(130, 45);
            ctx.lineTo(130, 58);
            ctx.lineTo(70, 88);
            ctx.lineTo(10, 58);
            ctx.closePath();
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = '#2d1508';
            ctx.stroke();
          }

          // Top diamond face
          ctx.beginPath();
          ctx.moveTo(70, 10);
          ctx.lineTo(130, 40);
          ctx.lineTo(70, 70);
          ctx.lineTo(10, 40);
          ctx.closePath();

          ctx.fillStyle = topColor;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#38220f';
          ctx.stroke();

          if (hasPlow) {
            // Furrows / plowed lines
            ctx.fillStyle = '#4a230c';
            ctx.beginPath();
            ctx.ellipse(70, 40, 45, 20, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#2d1508';
            ctx.stroke();
          }

          this.textures.addCanvas(key, canvas);
        };

        createExtrudedSoilTexture('iso_soil_dry', '#8b5a2b', '#5c3a18', true);
        createExtrudedSoilTexture('iso_soil_wet', '#5c3a18', '#38220f', true);
        createExtrudedSoilTexture('iso_locked', '#9ca3af', '#6b7280', false);

        // 2. Crop stage textures with soft drop shadow & crisp cartoon rendering
        CROPS_CONFIG.forEach(crop => {
          const makeCropCanvas = (stageStr: string, emoji: string, customImgUrl?: string) => {
            const canvas = document.createElement('canvas');
            canvas.width = 80;
            canvas.height = 80;
            const ctx = canvas.getContext('2d');
            if (!ctx) return canvas;

            // Soft drop shadow under plant
            ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
            ctx.beginPath();
            ctx.ellipse(40, 68, 22, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            if (customImgUrl) {
              // If user provided an image URL, we could load it, but for reliability we draw emoji/fallback or image
              ctx.font = '36px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(emoji, 40, 40);
            } else {
              ctx.font = stageStr === '1' ? '28px sans-serif' : stageStr === '2' ? '34px sans-serif' : '42px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(emoji, 40, 40);
            }
            return canvas;
          };

          this.textures.addCanvas(`crop_${crop.id}_1`, makeCropCanvas('1', '🌱', crop.imgUrl));
          this.textures.addCanvas(`crop_${crop.id}_2`, makeCropCanvas('2', '🌿', crop.imgUrl));
          this.textures.addCanvas(`crop_${crop.id}_3`, makeCropCanvas('3', crop.icon, crop.imgUrl));
        });
      }

      private createCozyEnvironment() {
        const TILE_W = 128;
        const TILE_H = 64;
        const startX = 450;
        const startY = 80;

        // Rich grassy base
        for (let x = -4; x < 8; x++) {
          for (let z = -4; z < 8; z++) {
            const isoX = startX + (x - z) * (TILE_W / 2);
            const isoY = startY + (x + z) * (TILE_H / 2);

            const canvas = document.createElement('canvas');
            canvas.width = TILE_W;
            canvas.height = TILE_H;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.beginPath();
              ctx.moveTo(64, 2);
              ctx.lineTo(126, 32);
              ctx.lineTo(64, 62);
              ctx.lineTo(2, 32);
              ctx.closePath();
              ctx.fillStyle = (x + z) % 2 === 0 ? '#4ade80' : '#22c55e';
              ctx.fill();
              ctx.lineWidth = 1;
              ctx.strokeStyle = '#16a34a';
              ctx.stroke();
            }
            const key = `grass_${x}_${z}`;
            this.textures.addCanvas(key, canvas);

            const grassImg = this.add.image(isoX, isoY, key);
            grassImg.setDepth(isoY - 200);
            this.mapGroup.add(grassImg);
          }
        }
      }

      public updatePlots() {
        this.plotSprites.forEach(container => container.destroy());
        this.plotSprites.clear();

        const TILE_W = 140;
        const TILE_H = 70;
        const startX = 450;
        const startY = 120;

        const plots = propsRef.current.plots;
        plots.forEach((plot, index) => {
          const row = Math.floor(index / 4);
          const col = index % 4;

          const isoX = startX + (col - row) * (TILE_W / 2 - 10);
          const isoY = startY + (col + row) * (TILE_H / 2 - 5);

          const container = this.add.container(isoX, isoY);
          container.setDepth(isoY);

          let textureKey = 'iso_locked';
          if (plot.isUnlocked) {
            textureKey = plot.watered ? 'iso_soil_wet' : 'iso_soil_dry';
          }

          const tileImg = this.add.image(0, 0, textureKey);
          tileImg.setInteractive({ useHandCursor: true });
          container.add(tileImg);

          // Hover glow effect (ZingMe cartoon style)
          tileImg.on('pointerover', () => {
            tileImg.setTint(0xfde047); // Golden yellow glow
            this.tweens.add({
              targets: container,
              scaleX: 1.05,
              scaleY: 1.05,
              duration: 150,
            });
          });

          tileImg.on('pointerout', () => {
            tileImg.clearTint();
            this.tweens.add({
              targets: container,
              scaleX: 1,
              scaleY: 1,
              duration: 150,
            });
          });

          // Plot number badge
          const label = this.add.text(0, 32, `#${plot.id}`, {
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#ffffff',
            backgroundColor: '#00000099',
            padding: { x: 5, y: 2 },
          }).setOrigin(0.5);
          container.add(label);

          // Crop representation
          if (plot.isUnlocked && plot.cropId) {
            const cropKey = `crop_${plot.cropId}_${plot.growthStage}`;
            const cropImg = this.add.image(0, -25, cropKey);
            container.add(cropImg);

            if (plot.growthStage === 3) {
              this.tweens.add({
                targets: cropImg,
                y: -30,
                duration: 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
              });
            }
          }

          tileImg.on('pointerdown', () => {
            this.handlePlotClick(plot);
          });

          this.plotSprites.set(plot.id, container);
        });
      }

      private handlePlotClick(plot: SoilPlot) {
        soundService.playClick();
        const { onWater, onHarvest, onUnlockPlot, onShowToast, onSelectPlotForAction } = propsRef.current;

        if (!plot.isUnlocked) {
          if (confirm(`Mở khóa ô đất này với giá ${plot.unlockCost} 🪙?`)) {
            const success = onUnlockPlot(plot.id);
            if (success) {
              soundService.playCoin();
              onShowToast('Mở khóa ô đất thành công!', 'success');
              this.updatePlots();
            } else {
              onShowToast('Không đủ vàng để mở khóa!', 'error');
            }
          }
          return;
        }

        if (!plot.cropId) {
          onSelectPlotForAction(plot);
        } else if (plot.growthStage === 3) {
          const res = onHarvest(plot.id);
          if (res) {
            soundService.playHarvest();
            soundService.playCoin();
            onShowToast(`Thu hoạch thành công ${res.count} ${res.cropName}! (+${res.xp} XP)`, 'success');
            this.updatePlots();
          }
        } else if (!plot.watered) {
          const success = onWater(plot.id);
          if (success) {
            soundService.playWater();
            onShowToast('Đã tưới nước cho cây!', 'success');
            this.updatePlots();
          }
        } else {
          onShowToast('Cây đang lớn, xin vui lòng đợi thêm chút nhé!', 'info');
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: gameContainerRef.current,
      width: gameContainerRef.current.clientWidth || 800,
      height: 600,
      backgroundColor: '#a5f3fc',
      scene: CozyIsometricFarmScene,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    };

    const game = new Phaser.Game(config);
    gameInstanceRef.current = game;

    return () => {
      game.destroy(true);
      gameInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!gameInstanceRef.current) return;
    const scene = gameInstanceRef.current.scene.getScene('CozyIsometricFarmScene') as any;
    if (scene && scene.updatePlots) {
      scene.updatePlots();
    }
  }, [plots]);

  return (
    <div className="relative w-full h-[65vh] sm:h-[72vh] rounded-3xl overflow-hidden shadow-2xl border-4 border-emerald-600 bg-sky-200">
      <div ref={gameContainerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Cozy Cartoon Isometric UI Hint */}
      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-lg border-2 border-amber-400 text-xs font-bold text-amber-900 pointer-events-none flex items-center gap-2">
        <span>🏡 Nông Trại Vui Vẻ 2.5D · Kéo để dịch chuyển · Lăn chuột phóng to</span>
      </div>
    </div>
  );
};
