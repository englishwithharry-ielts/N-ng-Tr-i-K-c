import React, { useState } from 'react';
import { Mission, Achievement, Friend, MailItemPayload } from '../types/game';
import { soundService } from '../services/sound';
import { InviteFriendPicker } from './InviteFriendPicker';
import { Target, Trophy, Gift, Mail } from 'lucide-react';

interface MissionsModalProps {
  missions: Mission[];
  achievements: Achievement[];
  onClaimMission: (id: string) => boolean;
  onClaimAchievement: (id: string) => boolean;
  friends?: Friend[];
  onSendQuestInvite?: (
    toId: string,
    toName: string,
    title: string,
    content: string,
    payload: MailItemPayload
  ) => { ok: boolean; reason?: string };
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  missions,
  achievements,
  onClaimMission,
  onClaimAchievement,
  friends = [],
  onSendQuestInvite,
  onShowToast,
  onClose,
}) => {
  const [tab, setTab] = useState<'missions' | 'achievements'>('missions');
  const [showInvite, setShowInvite] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl border-4 border-emerald-600 animate-fade-in flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex items-center gap-2">
            <Target className="text-emerald-700" size={28} />
            <h2 className="text-xl font-black text-emerald-900">Nhiệm Vụ & Thành Tựu</h2>
          </div>
          <div className="flex items-center gap-2">
            {onSendQuestInvite && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowInvite(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-600 text-amber-950 text-[11px] font-black flex items-center gap-1"
              >
                <Mail size={13} /> Mời bạn qua Hòm thư
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-black text-lg p-1">
              ✕
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-2 my-4">
          <button
            onClick={() => setTab('missions')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition ${
              tab === 'missions' ? 'bg-emerald-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📋 Nhiệm vụ hằng ngày
          </button>
          <button
            onClick={() => setTab('achievements')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition ${
              tab === 'achievements' ? 'bg-emerald-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🏆 Thành tựu vinh danh
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
          {tab === 'missions' ? (
            missions.map(mission => {
              const isReady = mission.progress >= mission.target && !mission.claimed;
              return (
                <div
                  key={mission.id}
                  className={`border-2 rounded-2xl p-4 flex items-center justify-between shadow-sm ${
                    mission.claimed ? 'bg-gray-50 border-gray-200 opacity-70' : 'bg-emerald-50/50 border-emerald-200'
                  }`}
                >
                  <div className="flex-1 pr-4">
                    <h4 className="font-bold text-emerald-900 text-sm">{mission.title}</h4>
                    <p className="text-xs text-gray-600 mb-2">{mission.description}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, (mission.progress / mission.target) * 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-[10px] font-bold text-gray-600">
                        {mission.progress} / {mission.target}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <div className="text-xs font-bold text-amber-700 flex items-center gap-1">
                      <span>+{mission.rewardCoins} 🪙</span>
                      <span>+{mission.rewardXp} XP</span>
                    </div>

                    {mission.claimed ? (
                      <span className="text-xs font-bold text-gray-400 bg-gray-200 px-3 py-1.5 rounded-xl">
                        Đã nhận
                      </span>
                    ) : isReady ? (
                      <button
                        onClick={() => {
                          const success = onClaimMission(mission.id);
                          if (success) {
                            soundService.playLevelUp();
                            onShowToast('Nhận thưởng nhiệm vụ thành công!', 'success');
                          }
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2 rounded-xl shadow animate-bounce flex items-center gap-1"
                      >
                        <Gift size={14} /> Nhận thưởng
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl">
                        Đang làm
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            achievements.map(ach => {
              const isReady = ach.progress >= ach.target && !ach.claimed;
              return (
                <div
                  key={ach.id}
                  className={`border-2 rounded-2xl p-4 flex items-center justify-between shadow-sm ${
                    ach.claimed ? 'bg-gray-50 border-gray-200 opacity-70' : 'bg-amber-50/50 border-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 pr-4">
                    <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-amber-200">
                      {ach.icon}
                    </span>
                    <div>
                      <h4 className="font-bold text-amber-900 text-sm">{ach.title}</h4>
                      <p className="text-xs text-gray-600 mb-1">{ach.description}</p>
                      <span className="text-[10px] font-bold text-gray-500">
                        Tiến độ: {ach.progress} / {ach.target}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs font-bold text-cyan-600">+{ach.rewardGems} 💎</span>
                    {ach.claimed ? (
                      <span className="text-xs font-bold text-gray-400 bg-gray-200 px-3 py-1.5 rounded-xl">
                        Đã nhận
                      </span>
                    ) : isReady ? (
                      <button
                        onClick={() => {
                          const success = onClaimAchievement(ach.id);
                          if (success) {
                            soundService.playLevelUp();
                            onShowToast('Nhận thưởng thành tựu thành công!', 'success');
                          }
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2 rounded-xl shadow animate-bounce flex items-center gap-1"
                      >
                        <Trophy size={14} /> Nhận quà
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1.5 rounded-xl">
                        Chưa đạt
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      {showInvite && onSendQuestInvite && (
        <InviteFriendPicker
          title="Mời bạn tham gia: Nhiệm Vụ Đội"
          defaultMessage="Cùng mình làm nhiệm vụ nông trại hôm nay để rinh quà Vàng & XP nha!"
          payload={{
            kind: 'mission_coop',
            rewardHint: '+30 Vàng & +25 XP hợp tác',
            targetTab: 'missions',
          }}
          friends={friends}
          onSendInvite={onSendQuestInvite}
          onShowToast={onShowToast}
          onClose={() => setShowInvite(false)}
        />
      )}
    </div>
  );
};
