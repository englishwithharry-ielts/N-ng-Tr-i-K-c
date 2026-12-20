import React from 'react';
import { Friend, MailItemPayload, MarketListing } from '../types/game';
import { soundService } from '../services/sound';
import { InviteFriendPicker } from './InviteFriendPicker';
import { ShoppingBag, Coins, Mail } from 'lucide-react';

interface MarketModalProps {
  marketListings: MarketListing[];
  playerCoins: number;
  onBuyListing: (listingId: string) => boolean;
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

export const MarketModal: React.FC<MarketModalProps> = ({
  marketListings,
  playerCoins,
  onBuyListing,
  friends = [],
  onSendQuestInvite,
  onShowToast,
  onClose,
}) => {
  const [showInvite, setShowInvite] = React.useState(false);
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-[#fffdf5] rounded-3xl max-w-2xl w-full shadow-[0_14px_38px_rgba(0,0,0,0.42)] border-4 border-amber-900 overflow-hidden flex flex-col max-h-[86vh]">
        {/* Glossy Header */}
        <div className="glossy-bar bg-gradient-to-b from-emerald-500 to-teal-700 px-5 py-3.5 border-b-4 border-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-amber-100 border-2 border-amber-900 rounded-2xl flex items-center justify-center shadow-[0_3px_0_#78350f]">
              <ShoppingBag className="text-emerald-800" size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] leading-tight">
                Chợ Phiên Nông Trại
              </h2>
              <p className="text-[11px] font-bold text-emerald-100">Sàn giao dịch nông sản cộng đồng</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onSendQuestInvite && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowInvite(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-amber-50 text-emerald-900 border-2 border-amber-900 text-[11px] font-black flex items-center gap-1 shadow-[0_2px_0_#78350f]"
              >
                <Mail size={13} /> <span className="hidden sm:inline">Mời bạn qua Hòm thư</span>
              </button>
            )}
            <div className="bg-amber-100 text-amber-950 px-3 py-1.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1 border-2 border-amber-900 shadow-[0_2px_0_#78350f] tabular-nums">
              <Coins size={15} className="text-amber-600" />
              {playerCoins.toLocaleString()}
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 bg-rose-500 hover:bg-rose-600 text-white font-black text-base rounded-full border-2 border-rose-950 shadow-[0_3px_0_#881337] active:translate-y-0.5 transition flex items-center justify-center"
              aria-label="Đóng chợ phiên"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Listings */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {marketListings.length === 0 ? (
            <div className="text-center py-12 text-amber-900/60 font-bold text-sm bg-amber-50/70 rounded-2xl border-2 border-dashed border-amber-800/30">
              Chợ phiên hiện chưa có sản phẩm nào được bày bán. Hãy là người đầu tiên đăng bán!
            </div>
          ) : (
            marketListings.map(listing => {
              const totalPrice = listing.pricePerUnit * listing.quantity;
              const canAfford = playerCoins >= totalPrice;
              return (
                <div
                  key={listing.id}
                  className="bg-white border-2 border-amber-800/30 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-[0_3px_0_rgba(120,53,15,0.14)] hover:border-emerald-600 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl bg-amber-50 p-2.5 rounded-2xl border-2 border-amber-800/25 shadow-inner shrink-0">
                      {listing.itemIcon}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-black text-amber-950 text-sm truncate">
                        {listing.itemName} (x{listing.quantity})
                      </h4>
                      <p className="text-xs font-bold text-slate-600">
                        Người bán: <span className="text-emerald-800 font-black">{listing.sellerName}</span>
                      </p>
                      <span className="text-xs font-black text-amber-800 mt-0.5 inline-block">
                        {totalPrice.toLocaleString()} 🪙{' '}
                        <span className="text-[10px] text-slate-500 font-bold">({listing.pricePerUnit} 🪙/cái)</span>
                      </span>
                    </div>
                  </div>

                  <button
                    disabled={!canAfford}
                    onClick={() => {
                      const ok = onBuyListing(listing.id);
                      if (ok) {
                        soundService.playCoin();
                        onShowToast(`Mua thành công ${listing.itemName}!`, 'success');
                      } else {
                        onShowToast('Không đủ vàng để mua!', 'error');
                      }
                    }}
                    className={`shrink-0 font-black text-xs px-4 py-2 rounded-xl border-2 transition active:translate-y-0.5 ${
                      canAfford
                        ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-emerald-950 shadow-[0_3px_0_#064e3b]'
                        : 'bg-slate-200 text-slate-500 border-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Mua ngay
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
      {showInvite && onSendQuestInvite && (
        <InviteFriendPicker
          title="Mời bạn ghé Chợ Phiên Trao Đổi"
          defaultMessage="Vào Chợ Phiên trao đổi nông sản tươi ngon với mình nhé!"
          payload={{
            kind: 'market_trade',
            rewardHint: '+30 Vàng & +25 XP hợp tác',
            targetTab: 'market',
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
