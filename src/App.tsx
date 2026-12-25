/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GAME_DATA_VERSION, ensureGameDataVersion } from './data/dataVersion';
import { GameState, gameStore } from './services/gameStore';
import { ActiveTab, SoilPlot } from './types/game';
import { CROPS_CONFIG, COLLECTION_MILESTONES } from './data/gameConfig';
import { soundService } from './services/sound';
import { ambientMusic } from './services/ambientMusic';
import { getUrlStudentParams, loadFromGoogleSheets, clearAdminCheckCache } from './services/cloudSync';
import { StudentLoginModal } from './components/StudentLoginModal';
import { NavbarHUD } from './components/NavbarHUD';
import { BottomNav } from './components/BottomNav';
import { CozyFarmView } from './components/CozyFarmView';
import { ShopModal, ShopTab } from './components/ShopModal';
import { FashionShopModal } from './components/FashionShopModal';
import { InventoryModal } from './components/InventoryModal';
import { AnimalsModal } from './components/AnimalsModal';
import { FishPondModal } from './components/FishPondModal';
import { GuardDogModal } from './components/GuardDogModal';
import { PetShopModal } from './components/PetShopModal';
import { PlayerHouseModal } from './components/PlayerHouseModal';
import { ProcessingMillModal } from './components/ProcessingMillModal';
import { FriendsModal } from './components/FriendsModal';
import { MarketModal } from './components/MarketModal';
import { MissionsModal } from './components/MissionsModal';
import { AdminModal } from './components/AdminModal';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { OrderBoardModal } from './components/OrderBoardModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { CollectionBookModal } from './components/CollectionBookModal';
import { AvatarCreatorModal } from './components/AvatarCreatorModal';
import { WardrobeModal } from './components/WardrobeModal';
import { MailboxModal } from './components/MailboxModal';
import { LandscapeGuard } from './components/LandscapeGuard';
import { NotificationToast, ToastMessage } from './components/NotificationToast';
import { EventsModal } from './components/EventsModal';
import { EventHudBanner, MysteryMerchantModal } from './components/EventHudBanner';
import { EnergyModal } from './components/EnergyModal';
import { isWeekendTime } from './data/eventsConfig';
import confetti from 'canvas-confetti';
import { Sparkles, Clock } from 'lucide-react';

export { GAME_DATA_VERSION };
ensureGameDataVersion();

export default function App() {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [needsLogin, setNeedsLogin] = useState<boolean>(false);
  const [showEnergy, setShowEnergy] = useState<boolean>(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState<boolean>(false);
  const [state, setState] = useState<GameState>(gameStore.getState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('farm');
  const [muted, setMuted] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showAdmin, setShowAdmin] = useState<boolean>(false);
  const [showCheckIn, setShowCheckIn] = useState<boolean>(false);
  const [showOrders, setShowOrders] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showCollection, setShowCollection] = useState<boolean>(false);
  const [showAvatarCreator, setShowAvatarCreator] = useState<boolean>(false);
  const [showWardrobe, setShowWardrobe] = useState<boolean>(false);
  const [showMailbox, setShowMailbox] = useState<boolean>(false);
  const [showEvents, setShowEvents] = useState<boolean>(false);
  const [showMerchant, setShowMerchant] = useState<boolean>(false);
  const [showPetShop, setShowPetShop] = useState<boolean>(false);
  const [showFashionShop, setShowFashionShop] = useState<boolean>(false);
  const [shopInitialTab, setShopInitialTab] = useState<ShopTab>('seeds');
  const [millInitialTab, setMillInitialTab] = useState<'recipes' | 'feed'>('recipes');
  const [plantingPlot, setPlantingPlot] = useState<SoilPlot | null>(null);
  const [visitingFriendUid, setVisitingFriendUid] = useState<string | null>(null);
  const [portraitGuardDismissed, setPortraitGuardDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('ntku_portrait_dismissed') === '1';
    } catch {
      return false;
    }
  });

  const handleDismissPortraitGuard = () => {
    setPortraitGuardDismissed(true);
    try {
      window.sessionStorage.setItem('ntku_portrait_dismissed', '1');
    } catch {
      // ignore storage errors
    }
  };

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts([{ id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2200);
  };

  const loginStudent = async (userId: string, displayName: string, enterImmediately = false) => {
    setIsLoadingCloud(true);
    if (enterImmediately) {
      gameStore.setUser(userId, displayName, {
        isGuest: false,
        cloudData: null,
        cloudChecked: false,
        skipCloudSync: true,
      });
      setNeedsLogin(false);
      setAuthReady(true);
    }

    try {
      const cloudData = await loadFromGoogleSheets(userId);
      const resolvedName = displayName || cloudData.name || userId;
      gameStore.setUser(userId, resolvedName, {
        isGuest: false,
        cloudData,
        cloudChecked: true,
      });
      setNeedsLogin(false);
      setAuthReady(true);
      void gameStore.syncMailboxFromCloud();
      if (cloudData.found) {
        showToast(`Đã tải nông trại của ${resolvedName}!`, 'success');
      } else {
        showToast(`Chào mừng ${resolvedName} đến với Nông Trại Ký Ức!`, 'info');
      }
    } catch {
      gameStore.setUser(userId, displayName || userId, {
        isGuest: false,
        cloudData: null,
        cloudChecked: false,
        skipCloudSync: true,
      });
      setNeedsLogin(false);
      setAuthReady(true);
      showToast('Không kết nối được Google Sheets, đang dùng chế độ tạm (chưa đồng bộ đè lên Sheet).', 'error');
    } finally {
      setIsLoadingCloud(false);
    }
  };

  useEffect(() => {
    const unsubscribe = gameStore.subscribe(newState => {
      setState(prev => ({
        ...prev,
        ...newState,
        profile: { ...newState.profile },
      }));
    });
    const unsubscribeUnlock = gameStore.onCollectionUnlock(info => {
      triggerConfetti();
      showToast(`✨ Đã mở khóa Sổ Tay mới: ${info.icon} ${info.name}!`, 'success');
    });
    const unsubscribeOutOfEnergy = gameStore.onOutOfEnergy(() => {
      showToast('Hết năng lượng rồi!', 'error');
    });

    const { userId, name } = getUrlStudentParams();
    if (userId) {
      void loginStudent(userId, name || '', true);
    } else {
      setNeedsLogin(true);
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        gameStore.tick();
      }
    }, 1000);

    // Poll mailbox periodically so sender automatically receives friend_accepted notifications & updates friend list
    const mailPoll = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void gameStore.syncMailboxFromCloud();
      }
    }, 25000);

    const handleBeforeUnload = () => {
      void gameStore.flushCloudSave(true);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void gameStore.flushCloudSave(true);
      } else {
        gameStore.tick();
        void gameStore.syncMailboxFromCloud();
      }
    };
    const unlockAudio = () => {
      ambientMusic.unlock();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      unsubscribe();
      unsubscribeUnlock();
      unsubscribeOutOfEnergy();
      window.clearInterval(timer);
      window.clearInterval(mailPoll);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.7 },
      colors: ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6'],
    });
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundService.setMuted(nextMuted);
  };

  const dailyQuestsState = gameStore.getDailyQuests();
  const dailyChestReady =
    dailyQuestsState.quests.length > 0 &&
    dailyQuestsState.quests.every(q => q.progress >= q.target) &&
    !dailyQuestsState.bonusClaimed;
  const pendingMissionsCount =
    dailyQuestsState.quests.filter(q => q.progress >= q.target && !q.claimed).length +
    (dailyChestReady ? 1 : 0);
  const claimableAchievementsCount = state.achievements.filter(a => a.progress >= a.target && !a.claimed).length;
  const unreadMailCount = gameStore.getUnreadMailCount();
  const canCheckInToday = gameStore.canCheckInToday();
  const canSpinWheelToday = gameStore.canSpinWheelToday();
  const readyOrdersCount = gameStore.getFulfillableOrdersCount();
  const collectionStats = gameStore.getCollectionStats();
  const claimableCollectionCount = COLLECTION_MILESTONES.filter(
    m => collectionStats.percent >= m.percent && !(state.claimedCollectionMilestones ?? []).includes(m.percent)
  ).length;
  const seedInventory = state.inventory.filter(i => i.type === 'seed');
  const visitingFriend = visitingFriendUid ? gameStore.getFriendFarm(visitingFriendUid) : null;
  const isFarmMapActive =
    activeTab === 'farm' &&
    !showMailbox &&
    !showEvents &&
    !showOrders &&
    !showCheckIn &&
    !showLeaderboard &&
    !showCollection &&
    !showWardrobe &&
    !showAvatarCreator &&
    !showAdmin &&
    !showMerchant &&
    !showPetShop &&
    !showFashionShop;

  if (needsLogin || !authReady) {
    return (
      <>
        {!portraitGuardDismissed && <LandscapeGuard onDismiss={handleDismissPortraitGuard} />}
        <StudentLoginModal
          muted={muted}
          isLoading={isLoadingCloud}
          onToggleMute={handleToggleMute}
          onLogin={(uid, studentName) => {
            void loginStudent(uid, studentName, false);
          }}
          onPlayGuest={() => {
            gameStore.setUser('guest_local', 'Khách Thử Nghiệm', { isGuest: true });
            setNeedsLogin(false);
            setAuthReady(true);
            showToast('Đang chơi thử (lưu trên trình duyệt máy này).', 'info');
          }}
        />
      </>
    );
  }

  return (
    <div className="app-shell flex flex-col font-sans select-none bg-sky-300">
      {!portraitGuardDismissed && <LandscapeGuard onDismiss={handleDismissPortraitGuard} />}
      {/* Top HUD */}
      <NavbarHUD
        profile={state.profile}
        avatarConfig={state.avatarConfig}
        equippedOutfit={state.equippedOutfit}
        exclusiveRewards={state.exclusiveRewards}
        muted={muted}
        claimableAchievements={claimableAchievementsCount}
        unreadMailCount={unreadMailCount}
        onToggleMute={handleToggleMute}
        onOpenAvatarEditor={() => setShowAvatarCreator(true)}
        onOpenWardrobe={() => setShowWardrobe(true)}
        onOpenMailbox={() => {
          void gameStore.syncMailboxFromCloud();
          setShowMailbox(true);
        }}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenAdmin={() => setShowAdmin(true)}
        onOpenEnergy={() => setShowEnergy(true)}
      />

      {/* Surprise Event HUD Banner temporarily hidden to keep the map clean */}

      {/* Main Game Content Area - full viewport edge-to-edge, no scroll */}
      <main className="flex-1 min-h-0 w-full relative overflow-hidden">
        {(activeTab === 'farm' || activeTab === 'pond' || activeTab === 'dog' || activeTab === 'house' || activeTab === 'mill') && (
          <CozyFarmView
            isActive={isFarmMapActive}
            plots={state.plots}
            animals={state.animals}
            fishPond={state.fishPond}
            pondCapacity={state.pondCapacity ?? 6}
            guardDog={state.guardDog}
            ownedPets={state.ownedPets}
            petFollowsOwner={Boolean(gameStore.getFollowingPetId())}
            followingPetId={gameStore.getFollowingPetId()}
            guardingPetId={gameStore.getGuardingPetId()}
            petShop={state.petShop}
            activePetId={state.activePetId}
            processingJob={state.processingJob}
            factoryLevel={state.factoryLevel ?? 1}
            factoryQueue={state.factoryQueue ?? []}
            inventory={state.inventory}
            playerLevel={state.profile.level}
            playerCoins={state.profile.coins}
            playerGems={state.profile.gems}
            onCollectRestaurantCoins={(amount) => {
  setCoins((prev) => prev + amount);
}}
            visitingFriend={visitingFriend}
            onLeaveFriend={() => {
              setVisitingFriendUid(null);
              showToast('Đã trở về nông trại của bạn!', 'info');
            }}
            onHelpFriendPlot={plotId =>
              visitingFriendUid ? gameStore.helpFriendPlot(visitingFriendUid, plotId) : null
            }
            onStealFriendPlot={plotId =>
              visitingFriendUid ? gameStore.stealFriendPlot(visitingFriendUid, plotId) : null
            }
            friendPondCleanRemaining={gameStore.getFriendPondCleanRemaining()}
            onCleanFriendPond={friendUid => gameStore.cleanFriendPond(friendUid)}
            friendBubbleStealRemaining={gameStore.getRemainingFriendBubbleStealsToday()}
            onStealFriendBubble={friendUid => gameStore.stealFriendPondBubble(friendUid)}
            friendIntruderHelpRemaining={gameStore.getRemainingFriendIntruderHelpsToday()}
            onChaseFriendIntruder={friendUid => gameStore.chaseFriendPondIntruder(friendUid)}
            remainingFishBreedsToday={gameStore.getRemainingFishBreedsToday()}
            onCoBreedFishFriend={params => gameStore.startFishBreeding(params)}
            myAnimals={state.animals}
            feedInventory={state.feedInventory ?? {}}
            friendBarnHelpRemaining={gameStore.getRemainingFriendBarnHelpsToday()}
            getRemainingBreeds={z => gameStore.getRemainingBreedsToday(z)}
            onHelpFriendBarn={(friendUid, kind) => gameStore.helpFriendBarn(friendUid, kind)}
            onCoBreedFriend={params => gameStore.startBreeding(params)}
            onTillPlot={plotId => gameStore.tillPlot(plotId)}
            onPlant={(plotId, cropId) => gameStore.plantCrop(plotId, cropId)}
            onWater={plotId => gameStore.waterPlot(plotId)}
            onCarePlot={plotId => gameStore.resolveCareEvent(plotId)}
            onHarvest={plotId => {
              const res = gameStore.harvestCrop(plotId);
              if (res) {
                triggerConfetti();
              }
              return res;
            }}
            onConsumeEnergy={amount => gameStore.consumeEnergy(amount)}
            playerEnergy={state.profile.energy}
            onUnlockPlot={plotId => gameStore.unlockPlot(plotId)}
            onUpgradeSoil={(plotId, payWith) => gameStore.upgradePlotSoil(plotId, payWith)}
            onHarvestAll={() => {
              const res = gameStore.harvestAllMature();
              if (res.plotsCount > 0) {
                triggerConfetti();
              }
              return res;
            }}
            onPlantAll={cropId => gameStore.plantAllEmptyPlots(cropId)}
            onCareAll={() => gameStore.careAllPlots()}
            onOpenAnimals={() => setActiveTab('animals')}
            onOpenPond={() => setActiveTab('pond')}
            onOpenDog={() => setActiveTab('dog')}
            onOpenHouse={() => setActiveTab('house')}
            onOpenMill={() => {
              setMillInitialTab('recipes');
              setActiveTab('mill');
            }}
            canCheckIn={canCheckInToday}
            canSpinWheel={canSpinWheelToday}
            onOpenCheckIn={() => setShowCheckIn(true)}
            readyOrdersCount={readyOrdersCount}
            onOpenOrders={() => {
              const replaced = gameStore.ensureValidDailyOrders();
              if (replaced > 0) {
                showToast(`Đã làm mới ${replaced} đơn hàng phù hợp với cấp độ hiện tại!`, 'info');
              }
              setShowOrders(true);
            }}
            claimableCollectionCount={claimableCollectionCount}
            onOpenCollection={() => setShowCollection(true)}
            avatarConfig={state.avatarConfig}
            equippedOutfit={state.equippedOutfit}
            onOpenAvatarEditor={() => setShowAvatarCreator(true)}
            onOpenShop={(tab = 'seeds') => {
              if (tab === 'fashion') {
                setShowFashionShop(true);
                return;
              }
              setShopInitialTab(tab);
              setActiveTab('shop');
            }}
            onOpenPetShop={() => setShowPetShop(true)}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
            claimedForageIds={gameStore.getClaimedForageIds()}
            onClaimForage={spotId => gameStore.claimForestForage(spotId)}
            onOpenEvents={() => setShowEvents(true)}
            isWeekend={isWeekendTime()}
            activeMiniEvent={null}
            onOpenMerchant={() => setShowMerchant(true)}
            onClaimGiftBox={() => {
              const res = gameStore.claimMiniEventGiftBox();
              if (res.ok) {
                triggerConfetti();
                showToast(
                  `Mở hộp quà: +${res.coins} 🪙, +${res.xp} XP, +${res.feedQty} ${res.feedName} & +${res.seedQty} Hạt ${res.seedName}!`,
                  'success'
                );
              }
            }}
            decorations={gameStore.getDecorations()}
            weather={state.weather}
            surpriseVisitor={state.surpriseVisitor ?? null}
            socialPulseItems={gameStore.getSocialPulseItems()}
            onUpdateDecoration={patch => {
              gameStore.setFarmDecoration(patch);
              showToast('Đã lưu trang trí không gian riêng!', 'success');
            }}
            onClaimSurpriseVisitor={() => {
              const res = gameStore.claimSurpriseVisitor();
              if (!res.ok) return;
              const who = res.kind === 'cat' ? '🐱 Mèo nhỏ' : '🐦 Chim nhỏ';
              if (res.gotFertilizer) {
                const detail = res.boostedPlotId
                  ? 'tặng 1 Phân bón hữu cơ (đã bón giúp cây lớn nhanh +30%!)'
                  : 'tặng 1 Phân bón hữu cơ vào Túi đồ!';
                showToast(`${who}: "${res.greeting}" — ${detail}`, 'success');
              } else {
                showToast(`${who}: "${res.greeting}" — tặng +${res.rewardCoins} 🪙!`, 'success');
              }
            }}
            onVisitFriendById={friendUid => {
              const immediate = gameStore.ensureFriendFarm(friendUid);
              gameStore.recordFriendVisit(immediate.uid);
              setVisitingFriendUid(immediate.uid);
              setActiveTab('farm');
              showToast(`Đang ghé thăm nông trại của ${immediate.name}!`, 'info');
              void gameStore.loadFriendFarmFromCloud(immediate.uid);
            }}
            userId={state.profile.uid}
            onLogout={() => {
              clearAdminCheckCache();
              if (state.profile.uid && state.profile.uid !== 'guest_local') {
                void gameStore.flushCloudSave(true);
              }
              setVisitingFriendUid(null);
              setNeedsLogin(true);
              showToast('Đã đăng xuất và xóa cache phiên đăng nhập.', 'info');
            }}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Planting Seed Selection Modal */}
      {plantingPlot && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-emerald-600 animate-fade-in">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <h3 className="text-lg font-black text-emerald-800 flex items-center gap-2">
                <Sparkles className="text-amber-500" /> Chọn hạt giống cho ô #{plantingPlot.id}
              </h3>
              <button
                onClick={() => setPlantingPlot(null)}
                className="text-gray-400 hover:text-gray-700 font-black text-lg"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
              {seedInventory.map(seed => {
                const cropConfig = CROPS_CONFIG.find(c => c.id === seed.itemId);
                return (
                  <button
                    key={seed.id}
                    onClick={() => {
                      const success = gameStore.plantCrop(plantingPlot.id, seed.itemId);
                      if (success) {
                        soundService.playPlant();
                        showToast(`Đã trồng ${seed.name}!`, 'success');
                      } else if ((gameStore.getEnergyState().energy) >= 1) {
                        showToast('Không thể trồng hạt giống này!', 'error');
                      }
                      setPlantingPlot(null);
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
          </div>
        </div>
      )}

      {/* Modals */}
      {activeTab === 'shop' && (
        <ShopModal
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          playerLevel={state.profile.level}
          pondFishCount={state.fishPond.length}
          pondCapacity={state.pondCapacity ?? 6}
          ownedPetAccessoryIds={state.guardDog.ownedAccessoryIds ?? []}
          ownedPets={state.ownedPets}
          petFoods={state.petItems?.foods ?? {}}
          petRoomDecor={state.petRoomDecor}
          feedInventory={state.feedInventory ?? {}}
          initialTab={shopInitialTab}
          onBuySeed={(cropId, qty) => gameStore.buySeed(cropId, qty)}
          onBuyAnimal={animalId => gameStore.buyAnimal(animalId)}
          onBuyFish={fishId => gameStore.buyAndReleaseFish(fishId)}
          onBuyPetItem={itemId => gameStore.buyPetItem(itemId)}
          onAdoptOrSelectPet={petId => gameStore.adoptOrSelectPet(petId)}
          onBuyUniversalPetFood={qty => gameStore.buyUniversalPetFood(qty)}
          onBuyDecor={decorId => gameStore.buyPetDecor(decorId)}
          onToggleDecor={decorId => gameStore.togglePetDecor(decorId)}
          onBuyFeed={(feedId, payWith) => gameStore.buyFeed(feedId, payWith)}
          onShowToast={showToast}
          onClose={() => {
            setShopInitialTab('seeds');
            setActiveTab('farm');
          }}
        />
      )}

      {showFashionShop && (
        <FashionShopModal
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          playerLevel={state.profile.level}
          avatarConfig={state.avatarConfig}
          ownedOutfits={state.ownedOutfits}
          equippedOutfit={state.equippedOutfit}
          onBuyFashion={(itemId, payWith) => gameStore.buyFashionItem(itemId, payWith)}
          onEquipFashion={itemId => gameStore.equipFashionItem(itemId)}
          onOpenWardrobe={() => {
            setShowFashionShop(false);
            setShowWardrobe(true);
          }}
          onShowToast={showToast}
          onClose={() => setShowFashionShop(false)}
        />
      )}

      {activeTab === 'inventory' && (
        <InventoryModal
          inventory={state.inventory}
          feedInventory={state.feedInventory ?? {}}
          playerLevel={state.profile.level}
          getUnitPrice={item => gameStore.getInventoryItemUnitPrice(item)}
          onSellItem={(itemId, qty) => gameStore.sellInventoryItem(itemId, qty)}
          onSellAllByType={type => gameStore.sellAllInventoryByType(type)}
          onListMarket={(itemId, qty, price) => gameStore.addMarketListing(itemId, qty, price)}
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'animals' && (
        <AnimalsModal
          animals={state.animals}
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          playerLevel={state.profile.level}
          feedInventory={state.feedInventory ?? {}}
          onFeedAnimal={id => gameStore.feedAnimal(id)}
          onCollectAnimal={id => gameStore.collectAnimal(id)}
          onBuyAnimal={animalId => gameStore.buyAnimal(animalId)}
          onSellAnimal={id => gameStore.sellAnimal(id)}
          onBuyFeed={(feedId, payWith) => gameStore.buyFeed(feedId, payWith)}
          barnLevels={state.barnLevels}
          onUpgradeBarn={zoneId => gameStore.upgradeBarnZone(zoneId)}
          onPetAnimal={id => gameStore.petBarnAnimal(id)}
          breedingJobs={state.breedingJobs ?? []}
          barnMesses={state.barnMesses ?? []}
          unlockedAnimalVariants={state.unlockedAnimalVariants ?? []}
          claimedVariantZoneRewards={state.claimedVariantZoneRewards ?? []}
          friends={state.friends}
          friendFarms={state.friendFarms}
          getRemainingBreeds={zoneId => gameStore.getRemainingBreedsToday(zoneId)}
          onEnsureBarnMesses={zoneId => gameStore.ensureBarnMesses(zoneId)}
          onCleanBarnMess={messId => gameStore.cleanBarnMess(messId)}
          onStartBreeding={params => gameStore.startBreeding(params)}
          onClaimBreedingJob={jobId => gameStore.claimBreedingJob(jobId)}
          onClaimVariantZoneReward={zoneId => gameStore.claimVariantZoneReward(zoneId)}
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'pond' && (
        <FishPondModal
          fishPond={state.fishPond}
          pondAlgae={state.pondAlgae ?? 0}
          pondCapacity={state.pondCapacity ?? 6}
          pondDecor={state.pondDecor ?? { ownedIds: [], activeIds: [] }}
          fishingStats={state.fishingStats ?? { totalCaught: 0, treasuresFound: 0, rareCaught: 0 }}
          playerLevel={state.profile.level}
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          feedInventory={state.feedInventory ?? {}}
          onBuyFish={fishId => gameStore.buyAndReleaseFish(fishId)}
          onCollectFish={(fishInstanceId, mode) => gameStore.collectFish(fishInstanceId, mode)}
          onFeedPond={() => gameStore.feedPondFish()}
          onCleanPond={() => gameStore.cleanPondAlgae()}
          onUpgradePond={() => gameStore.upgradePondCapacity()}
          onBuyPondDecor={decorId => gameStore.buyPondDecor(decorId)}
          onTogglePondDecor={decorId => gameStore.togglePondDecor(decorId)}
          onConsumeBait={baitType => gameStore.consumeFishingBait(baitType)}
          onClaimFishingCatch={(baitType, isCrit, forcedShadow) =>
            gameStore.claimFishingCatch(baitType, isCrit, forcedShadow)
          }
          onTapWater={() => gameStore.tapPondWater()}
          onBuyFeed={(feedId, payWith) => gameStore.buyFeed(feedId, payWith)}
          goldenFishBuffUntil={state.goldenFishBuffUntil ?? null}
          onUseGoldenFishFeed={() => gameStore.useGoldenFishFeed()}
          onOpenFeedMill={() => {
            setMillInitialTab('feed');
            setActiveTab('mill');
          }}
          pondTheme={state.pondTheme ?? 'classic'}
          ownedPondThemes={state.ownedPondThemes ?? ['classic']}
          onBuyOrSelectPondTheme={themeId => gameStore.buyOrSelectPondTheme(themeId)}
          pondTreasureBubbles={state.pondTreasureBubbles ?? []}
          onEnsureTreasureBubbles={() => gameStore.ensurePondTreasureBubbles()}
          onCollectTreasureBubble={bubbleId => gameStore.collectPondTreasureBubble(bubbleId)}
          unlockedFishVariants={state.unlockedFishVariants ?? []}
          fishBreedJobs={state.fishBreedJobs ?? []}
          remainingFishBreedsToday={gameStore.getRemainingFishBreedsToday()}
          onStartFishBreeding={params => gameStore.startFishBreeding(params)}
          onClaimFishBreedJob={jobId => gameStore.claimFishBreedJob(jobId)}
          pondIntruder={state.pondIntruder ?? null}
          onMaybeSpawnIntruder={() => gameStore.maybeSpawnPondIntruder()}
          onHitIntruder={() => gameStore.hitPondIntruder()}
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'dog' && (
        <GuardDogModal
          guardDog={state.guardDog}
          ownedPets={state.ownedPets}
          petProgress={state.petProgress ?? {}}
          activePetId={state.activePetId}
          mainPetId={gameStore.getMainPetId()}
          petItems={state.petItems}
          petHappiness={state.petHappiness}
          houseDecor={state.houseDecor}
          petRugStyle={gameStore.getDecorations().petRugStyle}
          petFollowsOwner={Boolean(gameStore.getFollowingPetId())}
          followingPetId={gameStore.getFollowingPetId()}
          guardingPetId={gameStore.getGuardingPetId()}
          petRoomAssignments={gameStore.getPetRoomAssignments()}
          petCustomNames={gameStore.getPetCustomNames()}
          roomCustomNames={gameStore.getRoomCustomNames()}
          migrationNoticeCount={gameStore.getPendingPetRoomMigrationCount()}
          petShop={state.petShop}
          petRoomDecor={state.petRoomDecor}
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          playerLevel={state.profile.level}
          effectiveBiteChance={gameStore.getEffectivePetBiteChance()}
          petMiniGameRemaining={gameStore.getAllPetMiniGameRemaining()}
          onAdoptOrSelectPet={petId => gameStore.adoptOrSelectPet(petId)}
          onSetFollowingPet={petId => gameStore.setFollowingPet(petId)}
          onSetGuardingPet={petId => gameStore.setGuardingPet(petId)}
          onAssignPetRoom={(petId, roomNumber) => gameStore.assignPetToRoom(petId, roomNumber)}
          onSetPetCustomName={(petId, rawName) => gameStore.setPetCustomName(petId, rawName)}
          onSetRoomCustomName={(roomNumber, rawName) => gameStore.setRoomCustomName(roomNumber, rawName)}
          onConsumeMigrationNotice={() => gameStore.consumePetRoomMigrationNotice()}
          onBuyOrUseFood={(foodId, mode) =>
            mode === 'use' ? gameStore.usePetFood(foodId) : gameStore.buyPetFood(foodId, true)
          }
          onBuyOrUseToy={(toyId, mode) =>
            mode === 'use' ? gameStore.usePetToy(toyId) : gameStore.buyPetToy(toyId, true)
          }
          onBuyOrToggleAccessory={(accId, mode) =>
            mode === 'toggle'
              ? { ok: gameStore.togglePetAccessoryV2(accId) }
              : gameStore.buyPetAccessory(accId)
          }
          onToggleFollowOwner={() => gameStore.togglePetFollowsOwner()}
          onFeedFromTray={() => gameStore.feedActivePetFromTray()}
          onBuyDecor={decorId => gameStore.buyPetDecor(decorId)}
          onToggleDecor={decorId => gameStore.togglePetDecor(decorId)}
          onOpenPetShop={() => setShowPetShop(true)}
          onOpenShopPets={() => {
            setShopInitialTab('pets');
            setActiveTab('shop');
          }}
          onPetTap={() => gameStore.petInteractTap()}
          onCompleteMiniGame={(gameId, difficulty, rank) =>
            gameStore.completePetMiniGame(gameId, difficulty, rank)
          }
          onOpenFeedMill={() => {
            setMillInitialTab('feed');
            setActiveTab('mill');
          }}
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'house' && (
        <PlayerHouseModal
          avatarConfig={state.avatarConfig}
          equippedOutfit={state.equippedOutfit}
          playerName={state.profile.name}
          houseDecor={state.houseDecor}
          houseLayout={state.houseLayout}
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          playerLevel={state.profile.level}
          onSetRoomWall={(roomId, wallColor, wallPattern) =>
            gameStore.setRoomWallStyle(roomId, wallColor, wallPattern)
          }
          onSetRoomFloor={(roomId, floorId) => gameStore.setRoomFloorStyle(roomId, floorId)}
          onBuyHouseFurniture={(itemId, styleId) => gameStore.buyHouseFurniture(itemId, styleId)}
          onToggleHouseFurniture={(itemId, styleId) => gameStore.toggleHouseFurniture(itemId, styleId)}
          onSaveRoomLayout={(roomId, layout) => gameStore.saveRoomLayout(roomId, layout)}
          onOpenWardrobe={() => setShowWardrobe(true)}
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'mill' && (
        <ProcessingMillModal
          factoryLevel={state.factoryLevel ?? 1}
          factoryQueue={state.factoryQueue ?? []}
          inventory={state.inventory}
          playerLevel={state.profile.level}
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          getIngredientCount={(itemType, itemId, name) => gameStore.getIngredientCount(itemType, itemId, name)}
          onUpgradeFactory={() => gameStore.upgradeFactory()}
          onStartProcessing={recipeId => gameStore.startProcessing(recipeId)}
          onCompleteStep={(jobId, stepIndex, stars) => gameStore.completeFactoryStep(jobId, stepIndex, stars)}
          onCompletePrep={jobId => gameStore.completeFactoryPrep(jobId)}
          onCompleteCook={(jobId, perfect) => gameStore.completeFactoryCook(jobId, perfect)}
          onCollectJobById={(jobId, sellImmediately) => gameStore.collectProcessingJobById(jobId, sellImmediately)}
          onCollectAllJobs={sellImmediately => gameStore.collectAllReadyFactoryJobs(Boolean(sellImmediately))}
          hasGoldenOven={gameStore.hasGoldenOven()}
          getRecipeDurationSec={recipeId => gameStore.getEffectiveRecipeDurationSec(recipeId)}
          initialMode={millInitialTab}
          feedMillQueue={state.feedMillQueue ?? []}
          onStartFeedMill={recipeId => gameStore.startFeedMillJob(recipeId)}
          onCollectFeedMillJob={jobId => gameStore.collectFeedMillJobById(jobId)}
          onCollectAllFeedMillJobs={() => gameStore.collectAllReadyFeedMillJobs()}
          getFeedMillDurationSec={recipeId => gameStore.getFeedMillDurationSec(recipeId)}
          ownedPets={state.ownedPets}
          onShowToast={showToast}
          onClose={() => {
            setMillInitialTab('recipes');
            setActiveTab('farm');
          }}
        />
      )}

      {activeTab === 'friends' && (
        <FriendsModal
          currentUserId={gameStore.getCurrentUserId()}
          playerCoins={state.profile.coins}
          friends={state.friends}
          sentFriendRequestIds={state.sentFriendRequestIds ?? []}
          onHelpFriend={() => {
            gameStore.adminGiveCoins(20);
          }}
          onVisitFriend={friendUid => {
            const immediate = gameStore.ensureFriendFarm(friendUid);
            gameStore.recordFriendVisit(immediate.uid);
            setVisitingFriendUid(immediate.uid);
            setActiveTab('farm');
            showToast(`Đang ghé thăm nông trại của ${immediate.name}!`, 'info');
            void gameStore.loadFriendFarmFromCloud(immediate.uid);
          }}
          onSendFriendRequest={target => gameStore.sendFriendRequest(target)}
          onRemoveFriend={uid => gameStore.removeFriend(uid)}
          onSendGift={(uid, coins, note) => gameStore.sendGiftToFriend(uid, coins, note)}
          unreadMailCount={unreadMailCount}
          onOpenMailbox={() => {
            setActiveTab('farm');
            void gameStore.syncMailboxFromCloud();
            setShowMailbox(true);
          }}
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'market' && (
        <MarketModal
          marketListings={state.marketListings}
          playerCoins={state.profile.coins}
          onBuyListing={listingId => gameStore.buyMarketListing(listingId)}
          friends={state.friends}
          onSendQuestInvite={(toId, toName, title, content, payload) =>
            gameStore.sendQuestInviteMail(toId, toName, title, content, payload)
          }
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {activeTab === 'missions' && (
        <MissionsModal
          missions={state.missions}
          dailyQuests={dailyQuestsState}
          achievements={state.achievements}
          onClaimMission={id => gameStore.claimMissionReward(id)}
          onClaimDailyQuest={id => gameStore.claimDailyQuestReward(id)}
          onClaimDailyChest={() => gameStore.claimDailyQuestChest()}
          clockTampered={gameStore.isClockTampered()}
          onClaimAchievement={id => gameStore.claimAchievementReward(id)}
          onCelebrate={triggerConfetti}
          friends={state.friends}
          onSendQuestInvite={(toId, toName, title, content, payload) =>
            gameStore.sendQuestInviteMail(toId, toName, title, content, payload)
          }
          onShowToast={showToast}
          onClose={() => setActiveTab('farm')}
        />
      )}

      {showAdmin && (
        <AdminModal
          onAddCoins={amount => gameStore.adminGiveCoins(amount)}
          onAddGems={amount => gameStore.adminGiveGems(amount)}
          onAddLevel={() => gameStore.adminAddLevel()}
          onCycleWeeklyEvent={() => {
            const next = gameStore.adminCycleWeeklyEvent();
            showToast(
              `Đã đổi sự kiện tuần thử: ${next.map(e => `${e.icon} ${e.shortTitle}`).join(' & ')}`,
              'info'
            );
          }}
          onTriggerMiniEvent={() => {
            const mev = gameStore.triggerMiniEvent();
            showToast(`Sự kiện bất ngờ: ${mev.icon} ${mev.title} — ${mev.buffText}!`, 'success');
          }}
          onOpenEvents={() => setShowEvents(true)}
          onShowToast={showToast}
          onClose={() => setShowAdmin(false)}
        />
      )}

      {showOrders && (
        <OrderBoardModal
          orders={state.dailyOrders ?? []}
          batchExpiresAt={state.orderBatchExpiresAt}
          normalOrderCooldownUntil={state.normalOrderCooldownUntil}
          badgeShards={state.badgeShards ?? 0}
          canRefreshFree={gameStore.canRefreshOrdersToday()}
          getItemCount={req => gameStore.getOrderInventoryCount(req)}
          onDeliver={orderId => gameStore.deliverDailyOrder(orderId)}
          onRefreshFree={() => gameStore.refreshDailyOrdersFree()}
          friends={state.friends}
          onSendQuestInvite={(toId, toName, title, content, payload) =>
            gameStore.sendQuestInviteMail(toId, toName, title, content, payload)
          }
          onShowToast={showToast}
          onCelebrate={triggerConfetti}
          onClose={() => setShowOrders(false)}
        />
      )}

      {showCheckIn && (
        <DailyCheckInModal
          checkInStreak={state.checkInStreak ?? 0}
          canCheckIn={canCheckInToday}
          canSpinWheel={canSpinWheelToday}
          clockTampered={gameStore.isClockTampered()}
          onClaim={() => gameStore.claimDailyCheckIn()}
          onSpinWheel={() => gameStore.spinLuckyWheel()}
          onShowToast={showToast}
          onCelebrate={triggerConfetti}
          onClose={() => setShowCheckIn(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          profile={state.profile}
          achievements={state.achievements}
          friends={state.friends}
          onBeforeFetch={() => gameStore.flushCloudSave(false, true)}
          onClaimAchievement={id => gameStore.claimAchievementReward(id)}
          onShowToast={showToast}
          onCelebrate={triggerConfetti}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {showCollection && (
        <CollectionBookModal
          collectedItems={state.collectedItems ?? {}}
          claimedMilestones={state.claimedCollectionMilestones ?? []}
          fishingStats={state.fishingStats}
          playerLevel={state.profile.level}
          onClaimMilestone={percent => gameStore.claimCollectionMilestone(percent)}
          onShowToast={showToast}
          onCelebrate={triggerConfetti}
          onClose={() => setShowCollection(false)}
        />
      )}

      {(showAvatarCreator || (!state.avatarCreated && authReady && !isLoadingCloud)) && (
        <AvatarCreatorModal
          initialConfig={state.avatarConfig}
          equippedOutfit={state.equippedOutfit}
          playerName={state.profile.name}
          isFirstTime={!state.avatarCreated}
          onSave={config => {
            gameStore.updateAvatarConfig(config);
            setShowAvatarCreator(false);
            showToast('Đã lưu nhân vật nông dân của bạn!', 'success');
          }}
          onClose={() => setShowAvatarCreator(false)}
        />
      )}

      {showWardrobe && (
        <WardrobeModal
          avatarConfig={state.avatarConfig}
          ownedOutfits={state.ownedOutfits}
          equippedOutfit={state.equippedOutfit}
          playerName={state.profile.name}
          onEquipItem={itemId => gameStore.equipFashionItem(itemId)}
          onUnequipSlot={cat => gameStore.unequipFashionSlot(cat)}
          onOpenFashionShop={() => {
            setShowWardrobe(false);
            setShowFashionShop(true);
          }}
          onShowToast={showToast}
          onClose={() => setShowWardrobe(false)}
        />
      )}

      {showMailbox && (
        <MailboxModal
          currentUserId={gameStore.getCurrentUserId()}
          mailbox={state.mailbox ?? []}
          farmLogs={state.farmLogs ?? []}
          friends={state.friends}
          onMarkRead={id => gameStore.markMailRead(id)}
          onDeleteMail={id => gameStore.deleteMail(id)}
          onSendMessage={(toId, toName, title, content) =>
            gameStore.sendMailMessage(toId, toName, title, content)
          }
          onAcceptFriendRequest={id => gameStore.acceptFriendRequest(id)}
          onDeclineFriendRequest={id => gameStore.declineFriendRequest(id)}
          onAcceptQuestInvite={id => gameStore.acceptQuestInvite(id)}
          onNavigateTarget={targetTab => {
            setShowMailbox(false);
            if (targetTab === 'orders') {
              const replaced = gameStore.ensureValidDailyOrders();
              if (replaced > 0) {
                showToast(`Đã làm mới ${replaced} đơn hàng phù hợp với cấp độ hiện tại!`, 'info');
              }
              setShowOrders(true);
            } else if (targetTab === 'events') {
              setShowEvents(true);
            } else if (targetTab) {
              setActiveTab(targetTab);
            }
          }}
          onSyncCloud={() => gameStore.syncMailboxFromCloud()}
          onClaimGift={id => gameStore.claimMailGift(id)}
          remainingGiftClaims={gameStore.getRemainingGiftClaimsToday()}
          onVisitFriend={friendUid => {
            const immediate = gameStore.ensureFriendFarm(friendUid);
            gameStore.recordFriendVisit(immediate.uid);
            setVisitingFriendUid(immediate.uid);
            setActiveTab('farm');
            showToast(`Đang ghé thăm nông trại của ${immediate.name}!`, 'info');
            void gameStore.loadFriendFarmFromCloud(immediate.uid);
          }}
          onShowToast={showToast}
          onClose={() => setShowMailbox(false)}
        />
      )}

      {showEvents && (() => {
        const weekInfo = gameStore.getWeekInfoData();
        const coopOrder = gameStore.getWeeklyCoopOrder();
        const ownedCoopQty = gameStore.getIngredientCount(
          coopOrder.itemType,
          coopOrder.itemId,
          coopOrder.itemName
        );
        return (
          <EventsModal
            weekKey={weekInfo.weekKey}
            weekNumber={weekInfo.weekNumber}
            nextRotationMs={weekInfo.nextRotationMs}
            isWeekend={isWeekendTime()}
            isAdmin={state.profile.isAdmin}
            weeklyEvents={gameStore.getActiveWeeklyEvents()}
            harvestTheme={gameStore.getWeeklyHarvestTheme()}
            activeBuffs={gameStore.getActiveEventBuffs()}
            activeMiniEvent={state.activeMiniEvent ?? null}
            nextMiniEventAt={state.nextMiniEventAt ?? null}
            eventPoints={state.eventPoints ?? 0}
            eventHistory={state.eventHistory ?? []}
            teamId={state.teamId ?? null}
            teamName={state.teamName ?? null}
            teamMembers={state.teamMembers ?? []}
            weekendContribution={state.weekendContribution ?? 0}
            coopOrder={coopOrder}
            ownedCoopQty={ownedCoopQty}
            teamLeaderboard={gameStore.getWeekendTeamLeaderboard()}
            showcaseEntries={gameStore.getShowcaseEntries()}
            votedShowcaseIds={state.votedShowcaseIds ?? []}
            friends={state.friends}
            onCreateTeam={name => gameStore.createWeekendTeam(name)}
            onJoinTeam={code => gameStore.joinWeekendTeam(code)}
            onLeaveTeam={() => gameStore.leaveWeekendTeam()}
            onContribute={qty => {
              const res = gameStore.contributeToWeekendOrder(qty);
              if (res.ok && res.completedOrder) triggerConfetti();
              return res;
            }}
            onVoteShowcase={entryId => gameStore.voteShowcaseEntry(entryId)}
            onCycleWeeklyEvent={() => gameStore.adminCycleWeeklyEvent()}
            onTriggerMiniEvent={type => gameStore.triggerMiniEvent(type)}
            onSendTeamInvite={(toId, toName, title, content, payload) =>
              gameStore.sendQuestInviteMail(toId, toName, title, content, payload)
            }
            onShowToast={showToast}
            onClose={() => setShowEvents(false)}
          />
        );
      })()}

      {showMerchant && state.activeMiniEvent?.type === 'mystery_merchant' && (() => {
        const mev = state.activeMiniEvent;
        const crop = CROPS_CONFIG.find(c => c.id === mev.merchantCropId);
        const inv = state.inventory.find(i => i.type === 'crop' && i.itemId === mev.merchantCropId);
        return (
          <MysteryMerchantModal
            miniEvent={mev}
            ownedQty={inv?.quantity ?? 0}
            unitBasePrice={crop?.sellPrice ?? 20}
            onSell={qty => gameStore.sellToMysteryMerchant(qty)}
            onShowToast={showToast}
            onClose={() => setShowMerchant(false)}
          />
        );
      })()}

      {showEnergy && (() => {
        const energyState = gameStore.getEnergyState();
        return (
          <EnergyModal
            playerLevel={state.profile.level}
            playerGems={state.profile.gems}
            energy={energyState.energy}
            maxEnergy={energyState.maxEnergy}
            nextRegenSec={energyState.nextRegenSec}
            snackUsedToday={energyState.snackUsedToday}
            snackItems={energyState.snackItems}
            onBuyFullEnergy={() => gameStore.buyFullEnergyWithGems()}
            onEatSnack={itemId => gameStore.eatSnackForEnergy(itemId)}
            onShowToast={showToast}
            onClose={() => setShowEnergy(false)}
          />
        );
      })()}

      {showPetShop && (
        <PetShopModal
          ownedPets={state.ownedPets}
          activePetId={state.activePetId}
          petShop={state.petShop}
          playerCoins={state.profile.coins}
          playerGems={state.profile.gems}
          onBuyOrEquipOutfit={(petId, itemId, colorHex) =>
            gameStore.buyPetShopOutfitItem(petId, itemId, colorHex)
          }
          onUnequipSlot={(petId, slot) => gameStore.equipPetShopOutfitItem(petId, slot, null)}
          onSetSlotColor={(petId, slot, colorHex) => gameStore.setPetShopItemColor(petId, slot, colorHex)}
          onBuyOrSelectHairstyle={(petId, hairId, hairColor) =>
            gameStore.buyOrSelectPetHairstyle(petId, hairId, hairColor)
          }
          onBuyOrSelectFurColor={(petId, colorHex) => gameStore.buyOrSelectPetFurColor(petId, colorHex)}
          onEquipSignatureSet={(petId, setId) => gameStore.equipPetSignatureSet(petId, setId)}
          onShowToast={showToast}
          onClose={() => setShowPetShop(false)}
        />
      )}

      {/* Brief sync guard while loading initial cloud save on URL auto-login */}
      {isLoadingCloud && (
        <div className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center">
          <div className="bg-amber-50 border-3 border-amber-800 rounded-full px-5 py-2.5 shadow-[0_4px_0_#451a03] flex items-center gap-2.5 text-sm font-black text-amber-950">
            <Sparkles size={16} className="text-emerald-600 animate-spin" />
            Đang tải dữ liệu nông trại...
          </div>
        </div>
      )}

      {/* Floating Notifications */}
      <NotificationToast toasts={toasts} />

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={tab => {
          if (tab === 'mill') setMillInitialTab('recipes');
          setActiveTab(tab);
        }}
        pendingMissionsCount={pendingMissionsCount}
      />
    </div>
  );
}
