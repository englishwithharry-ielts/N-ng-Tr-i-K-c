import React, { useState, useEffect } from 'react';
import { SoilPlot, InventoryItem } from '../types/game';
import { CROPS_CONFIG } from '../data/gameConfig';
import { soundService } from '../services/sound';
import { Droplet, Sparkles, Plus, Clock, Shovel } from 'lucide-react';

interface FarmCanvasProps {
  plots: SoilPlot[];
  inventory: InventoryItem[];
  onPlant: (plotId: number, cropId: string) => boolean;
  onWater: (plotId: number) => boolean;
  onHarvest: (plotId: number) => { cropName: string; count: number; xp: number; coins: number } | null;
  onUnlockPlot: (plotId: number) => boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const FarmCanvas: React.FC<FarmCanvasProps> = ({
  plots,
  inventory,
  onPlant,
  onWater,
  onHarvest,
  onUnlockPlot,
  onShowToast,
}) => {
  const [selectedPlot, setSelectedPlot] = useState<SoilPlot | null>(null);
  const [showSeedModal, setShowSeedModal] = useState<boolean>(false);
  const [, setTick] = useState<number>(0);

  // Live timer tick to update crop growth progress bars
  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const seedInventory = inventory.filter(i => i.type === 'seed');

  const handlePlotClick = (plot: SoilPlot) => {
    soundService.playClick();
    if (!plot.isUnlocked) {
      if (confirm(`Mở khóa ô đất này với giá ${plot.unlockCost} 🪙?`)) {
        const success = onUnlockPlot(plot.id);
        if (success) {
          soundService.playCoin();
          onShowToast('Mở khóa ô đất thành công!', 'success');
        } else {
          onShowToast('Không đủ tiền để mở khóa!', 'error');
        }
      }
      return;
    }

    if (!plot.cropId) {
      // Empty plot -> open seed selection
      if (seedInventory.length === 0) {
        onShowToast('Bạn đã hết hạt giống! Hãy ghé Cửa hàng để mua thêm.', 'error');
        return;
      }
      setSelectedPlot(plot);
      setShowSeedModal(true);
    } else if (plot.growthStage === 3) {
      // Mature -> Harvest
      const res = onHarvest(plot.id);
      if (res) {
        soundService.playHarvest();
        soundService.playCoin();
        onShowToast(`Thu hoạch thành công ${res.count} ${res.cropName}! (+${res.xp} XP)`, 'success');
      }
    } else if (!plot.watered) {
      // Needs water
      const success = onWater(plot.id);
      if (success) {
        soundService.playWater();
        onShowToast('Đã tưới nước cho cây!', 'success');
      }
    } else {
      onShowToast('Cây đang lớn, xin vui lòng đợi thêm chút nhé!', 'info');
    }
  };

  const getCropDisplay = (cropId: string | null, stage: number) => {
    if (!cropId) return { icon: '', name: 'Đất trống' };
    const config = CROPS_CONFIG.find(c => c.id === cropId);
    if (!config) return { icon: '🌱', name: 'Cây trồng' };

    if (stage === 1) return { icon: '🌱', name: config.name };
    if (stage === 2) return { icon: '🌿', name: config.name };
    return { icon: config.icon, name: config.name };
  };

  const getGrowthProgress = (plot: SoilPlot) => {
    if (!plot.cropId || !plot.plantedAt) return 0;
    const config = CROPS_CONFIG.find(c => c.id === plot.cropId);
    if (!config) return 100;
    const elapsed = (Date.now() - plot.plantedAt) / 1000;
    return Math.min(100, Math.floor((elapsed / config.growthTime) * 100));
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto p-4 pb-28 select-none">
      {/* Farm Background Scenery */}
      <div className="bg-gradient-to-b from-emerald-100 to-green-200 border-4 border-emerald-600 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative Scenery Header */}
        <div className="flex items-center justify-between mb-6 bg-white/80 backdrop-blur rounded-2xl p-4 shadow border border-emerald-300">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🏡</span>
            <div>
              <h2 className="text-lg font-black text-emerald-900">Nông Trại Xanh Mướt</h2>
              <p className="text-xs text-gray-600">Nhấn vào ô đất để trồng, tưới nước và thu hoạch</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-amber-300 flex items-center gap-1">
              ☀️ Thời tiết: Nắng đẹp
            </span>
          </div>
        </div>

        {/* Soil Plots Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {plots.map(plot => {
            const cropInfo = getCropDisplay(plot.cropId, plot.growthStage);
            const progress = getGrowthProgress(plot);
            const isReady = plot.growthStage === 3;

            return (
              <div
                key={plot.id}
                onClick={() => handlePlotClick(plot)}
                className={`relative group cursor-pointer rounded-2xl p-4 h-36 flex flex-col items-center justify-between transition-all duration-200 transform hover:scale-105 shadow-md border-2 ${
                  plot.isUnlocked
                    ? isReady
                      ? 'bg-gradient-to-b from-amber-100 to-amber-200 border-amber-500 animate-pulse'
                      : plot.cropId
                      ? 'bg-gradient-to-b from-amber-800/20 to-amber-900/30 border-amber-700/60'
                      : 'bg-gradient-to-b from-amber-700/10 to-amber-800/20 border-amber-700/40 hover:bg-amber-700/30'
                    : 'bg-gray-200/80 border-dashed border-gray-400 opacity-80'
                }`}
              >
                {/* Plot Number */}
                <div className="absolute top-2 left-2 text-[10px] font-bold text-gray-700 bg-white/70 px-1.5 py-0.5 rounded">
                  #{plot.id}
                </div>

                {plot.isUnlocked ? (
                  <>
                    {plot.cropId ? (
                      <>
                        <div className="text-4xl my-auto transform transition group-hover:scale-110 drop-shadow">
                          {cropInfo.icon}
                        </div>

                        {/* Status / Progress */}
                        <div className="w-full flex flex-col items-center">
                          <div className="text-[11px] font-bold text-gray-800 mb-1">
                            {isReady ? '✨ Thu hoạch ngay!' : cropInfo.name}
                          </div>

                          {!isReady && (
                            <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden border border-amber-900/20">
                              <div
                                className="bg-emerald-500 h-full transition-all duration-500 rounded-full"
                                style={{ width: `${progress}%` }}
                              ></div>
                            </div>
                          )}

                          {/* Water needed indicator */}
                          {!plot.watered && !isReady && (
                            <div className="absolute top-2 right-2 bg-sky-500 text-white p-1 rounded-full animate-bounce shadow">
                              <Droplet size={14} />
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center my-auto text-amber-900/60 group-hover:text-amber-900">
                        <Plus size={28} className="mb-1" />
                        <span className="text-xs font-bold">Trồng cây</span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center my-auto text-gray-500">
                    <Shovel size={28} className="mb-1 text-gray-400" />
                    <span className="text-xs font-bold">Mở khóa</span>
                    <span className="text-[10px] text-amber-700 font-black mt-0.5">
                      {plot.unlockCost} 🪙
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Seed Selection Modal */}
      {showSeedModal && selectedPlot && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-emerald-600 animate-fade-in">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <h3 className="text-lg font-black text-emerald-800 flex items-center gap-2">
                <Sparkles className="text-amber-500" /> Chọn hạt giống cho ô #{selectedPlot.id}
              </h3>
              <button
                onClick={() => setShowSeedModal(false)}
                className="text-gray-400 hover:text-gray-700 font-black text-lg"
              >
                ✕
              </button>
            </div>

            {seedInventory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="mb-4">Bạn không có hạt giống nào trong túi đồ!</p>
                <button
                  onClick={() => setShowSeedModal(false)}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold"
                >
                  Đóng
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                {seedInventory.map(seed => {
                  const cropConfig = CROPS_CONFIG.find(c => c.id === seed.itemId);
                  return (
                    <button
                      key={seed.id}
                      onClick={() => {
                        const success = onPlant(selectedPlot.id, seed.itemId);
                        if (success) {
                          soundService.playPlant();
                          onShowToast(`Đã trồng ${seed.name}!`, 'success');
                        } else {
                          onShowToast('Không thể trồng hạt giống này!', 'error');
                        }
                        setShowSeedModal(false);
                      }}
                      className="bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 rounded-2xl p-3 flex flex-col items-center transition transform hover:scale-105"
                    >
                      <span className="text-3xl mb-1">{seed.icon}</span>
                      <span className="font-bold text-sm text-emerald-900">{seed.name}</span>
                      <span className="text-xs text-gray-600 mt-1">Còn lại: {seed.quantity}</span>
                      {cropConfig && (
                        <span className="text-[10px] text-amber-700 mt-1 flex items-center gap-0.5">
                          <Clock size={10} /> {cropConfig.growthTime}s
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
