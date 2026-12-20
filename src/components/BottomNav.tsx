import React from 'react';
import { ActiveTab } from '../types/game';
import { Sprout, Store, Backpack, Dog, Users, ShoppingBag, Target } from 'lucide-react';
import { soundService } from '../services/sound';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  pendingMissionsCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, pendingMissionsCount }) => {
  const navItems: { id: ActiveTab; label: string; shortLabel: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'farm', label: 'Nông trại', shortLabel: 'Trại', icon: <Sprout className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> },
    { id: 'shop', label: 'Cửa hàng', shortLabel: 'Shop', icon: <Store className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> },
    { id: 'inventory', label: 'Túi đồ', shortLabel: 'Túi', icon: <Backpack className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> },
    { id: 'animals', label: 'Vật nuôi', shortLabel: 'Thú', icon: <Dog className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> },
    { id: 'friends', label: 'Bạn bè', shortLabel: 'Bạn', icon: <Users className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> },
    { id: 'market', label: 'Chợ phiên', shortLabel: 'Chợ', icon: <ShoppingBag className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> },
    { id: 'missions', label: 'Nhiệm vụ', shortLabel: 'NV', icon: <Target className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />, badge: pendingMissionsCount },
  ];

  return (
    <nav className="hud-bottomnav fixed bottom-0 left-0 right-0 bg-[#fffaf0]/88 backdrop-blur-md border-t border-amber-700/35 px-1.5 sm:px-3 py-1 sm:py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.12)] z-40">
      <div className="max-w-3xl mx-auto flex items-center justify-between sm:justify-around gap-1 sm:gap-1.5">
        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                soundService.playClick();
                onTabChange(item.id);
              }}
              className={`hud-bottomnav-btn relative flex-1 sm:flex-none min-w-0 flex flex-col items-center justify-center px-1 sm:px-3 py-1 rounded-xl transition-all duration-150 border ${
                isActive
                  ? 'bg-gradient-to-b from-emerald-500 to-green-600 text-white shadow-[0_2px_0_#065f46] border-emerald-800/80 -translate-y-0.5'
                  : 'bg-amber-50/90 text-amber-900 hover:bg-amber-100 shadow-[0_1px_0_rgba(180,83,9,0.3)] border-amber-600/35'
              }`}
            >
              {item.icon}
              <span className={`text-[9px] sm:text-[10px] font-black mt-0.5 tracking-tight whitespace-nowrap truncate max-w-full leading-none ${isActive ? 'text-white' : 'text-amber-900'}`}>
                <span className="hud-bottomnav-label-short sm:hidden">{item.shortLabel}</span>
                <span className="hud-bottomnav-label-full hidden sm:inline">{item.label}</span>
              </span>

              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-rose-600 text-white text-[9px] font-black min-w-[16px] h-4 px-0.5 rounded-full flex items-center justify-center border border-white shadow">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
