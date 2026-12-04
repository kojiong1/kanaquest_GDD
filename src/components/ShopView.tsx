import React, { useState } from 'react';
import { Backpack, Flame, ScrollText, ShoppingBag, Sword, Swords } from 'lucide-react';
import { PixelCoin } from './PixelSprites';
import { PlayerState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface ShopViewProps {
  player: PlayerState;
  onBuyPotion: () => void;
  onBuyScroll: () => void;
  onBuyBladeUpgrade: (cost: number) => void;
  onSellPotion: (sellPrice: number) => void;
  onSellScroll: (sellPrice: number) => void;
  onSellStarterBlade: (sellPrice: number) => void;
}

const POTION_BUY_PRICE = 25;
const SCROLL_BUY_PRICE = 30;
const POTION_SELL_PRICE = Math.floor(POTION_BUY_PRICE * 0.5); // 12G
const SCROLL_SELL_PRICE = Math.floor(SCROLL_BUY_PRICE * 0.5); // 15G
const STARTER_BLADE_SELL_PRICE = 15;

export function ShopView({
  player,
  onBuyPotion,
  onBuyScroll,
  onBuyBladeUpgrade,
  onSellPotion,
  onSellScroll,
  onSellStarterBlade,
}: ShopViewProps) {
  const [shopTab, setShopTab] = useState<'BUY' | 'SELL'>('BUY');
  const [notice, setNotice] = useState<string | null>(null);

  const bladeTier = Math.floor(player.attackBonus / 4);
  const bladeCost = 60 + bladeTier * 30;

  const triggerNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2000);
  };

  const buyItems = [
    {
      id: 'potion',
      name: 'Health Potion',
      description: 'Restores +50 HP during combat without spending your turn.',
      ownedText: `In Bag: ${player.potions}`,
      cost: POTION_BUY_PRICE,
      icon: Flame,
      iconBg: 'bg-emerald-100 text-emerald-600',
      onBuy: () => {
        if (player.gold < POTION_BUY_PRICE) {
          audioEngine.playError();
          triggerNotice('Not enough Gold Coins!');
          return;
        }
        audioEngine.playHeal();
        onBuyPotion();
        triggerNotice('Purchased Health Potion!');
      },
    },
    {
      id: 'scroll',
      name: 'Hint Scroll',
      description: 'Eliminates 2 incorrect Romaji choices on the current battle turn.',
      ownedText: `In Bag: ${player.hintScrolls}`,
      cost: SCROLL_BUY_PRICE,
      icon: ScrollText,
      iconBg: 'bg-sky-100 text-sky-600',
      onBuy: () => {
        if (player.gold < SCROLL_BUY_PRICE) {
          audioEngine.playError();
          triggerNotice('Not enough Gold Coins!');
          return;
        }
        audioEngine.playConfirm();
        onBuyScroll();
        triggerNotice('Purchased Hint Scroll!');
      },
    },
    {
      id: 'blade',
      name: 'Blade Upgrade',
      description: 'Permanently boosts your attack damage by +4 ATK in every battle.',
      ownedText: `Current Bonus: +${player.attackBonus} ATK`,
      cost: bladeCost,
      icon: Sword,
      iconBg: 'bg-amber-100 text-amber-600',
      onBuy: () => {
        if (player.gold < bladeCost) {
          audioEngine.playError();
          triggerNotice('Not enough Gold Coins!');
          return;
        }
        audioEngine.playSlash();
        onBuyBladeUpgrade(bladeCost);
        triggerNotice('Blade upgraded! +4 ATK');
      },
    },
  ];

  const sellItems = [
    ...(player.potions > 0
      ? [
          {
            id: 'sell_potion',
            name: 'Health Potion',
            category: 'USE · Consumable',
            stock: player.potions,
            sellPrice: POTION_SELL_PRICE,
            description: 'Restores +50 HP in battle without spending a turn.',
            icon: Flame,
            iconBg: 'bg-emerald-100 text-emerald-600',
            onSell: () => {
              audioEngine.playCoin();
              onSellPotion(POTION_SELL_PRICE);
              triggerNotice(`Sold Health Potion for +${POTION_SELL_PRICE}G`);
            },
          },
        ]
      : []),
    ...(player.hintScrolls > 0
      ? [
          {
            id: 'sell_scroll',
            name: 'Hint Scroll',
            category: 'USE · Consumable',
            stock: player.hintScrolls,
            sellPrice: SCROLL_SELL_PRICE,
            description: 'Removes 2 wrong Romaji choices during combat.',
            icon: ScrollText,
            iconBg: 'bg-sky-100 text-sky-600',
            onSell: () => {
              audioEngine.playCoin();
              onSellScroll(SCROLL_SELL_PRICE);
              triggerNotice(`Sold Hint Scroll for +${SCROLL_SELL_PRICE}G`);
            },
          },
        ]
      : []),
    ...(player.attackBonus > 0 && player.starterBladeOwned
      ? [
          {
            id: 'sell_starter_blade',
            name: "Student's Wooden Blade",
            category: 'EQUIPMENT · Unequipped',
            stock: 1,
            sellPrice: STARTER_BLADE_SELL_PRICE,
            description: 'Practice blade replaced by your upgraded weapon.',
            icon: Swords,
            iconBg: 'bg-slate-100 text-slate-600',
            onSell: () => {
              audioEngine.playCoin();
              onSellStarterBlade(STARTER_BLADE_SELL_PRICE);
              triggerNotice(`Sold Student's Wooden Blade for +${STARTER_BLADE_SELL_PRICE}G`);
            },
          },
        ]
      : []),
  ];

  return (
    <div className="w-full h-full flex flex-col px-3 pt-2 pb-2 overflow-y-auto kana-scroll relative z-10">
      {/* Header Card */}
      <div className="bg-white text-slate-900 rounded-2xl p-3 mb-2.5 shadow-[0_8px_20px_rgba(18,14,62,0.3)] border-2 border-white shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-rpg text-sm font-bold text-slate-900 tracking-wide">
                ITEM STORE
              </h2>
              <p className="text-[11px] font-semibold text-slate-500">
                Stock up &amp; upgrade your weapon
              </p>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-full bg-[#251f5e] text-white flex items-center gap-1.5 text-xs font-extrabold tabular-nums shadow-sm">
            <PixelCoin size={14} />
            <span>{player.gold} G</span>
          </div>
        </div>

        {/* BUY / SELL Tabs */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
          {(
            [
              { id: 'BUY', label: 'BUY' },
              { id: 'SELL', label: 'SELL' },
            ] as const
          ).map((tab) => {
            const active = shopTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setShopTab(tab.id);
                }}
                className={`min-h-[38px] py-1.5 rounded-lg font-rpg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="mb-2.5 px-3 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold text-center shadow-md">
          {notice}
        </div>
      )}

      {shopTab === 'BUY' ? (
        <div className="space-y-2.5 pb-2">
          {buyItems.map((item) => {
            const Icon = item.icon;
            const canAfford = player.gold >= item.cost;

            return (
              <div
                key={item.id}
                className="bg-white text-slate-900 rounded-2xl p-3.5 shadow-[0_6px_16px_rgba(18,14,62,0.22)] border border-white/90 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900">{item.name}</h3>
                    <p className="text-xs text-slate-600 leading-snug mt-0.5 font-medium">
                      {item.description}
                    </p>
                    <p className="text-[11px] font-bold text-indigo-700 mt-1 tabular-nums">
                      {item.ownedText}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={item.onBuy}
                  className={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-b-4 flex items-center gap-1.5 text-xs font-extrabold tabular-nums transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                    canAfford
                      ? 'bg-gradient-to-b from-[#ffb703] to-[#f97316] border-[#ea580c] text-white shadow-sm hover:brightness-105'
                      : 'bg-slate-200 border-slate-300 text-slate-500'
                  }`}
                >
                  <PixelCoin size={13} />
                  <span>{item.cost}G</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : sellItems.length > 0 ? (
        <div className="space-y-2.5 pb-2">
          {sellItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                className="bg-white text-slate-900 rounded-2xl p-3.5 shadow-[0_6px_16px_rgba(18,14,62,0.22)] border border-white/90 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-[10px] font-extrabold text-indigo-800 tabular-nums shrink-0">
                        x{item.stock}
                      </span>
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                      {item.category}
                    </p>
                    <p className="text-xs text-slate-600 leading-snug mt-0.5 font-medium">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={item.onSell}
                  className="shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-700 border-b-4 text-white hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all flex flex-col items-center justify-center cursor-pointer shadow-sm"
                >
                  <span className="font-rpg text-[10px] font-bold tracking-wider">SELL</span>
                  <span className="flex items-center gap-1 text-[11px] font-extrabold tabular-nums">
                    <PixelCoin size={11} />+{item.sellPrice}G
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white text-slate-900 rounded-2xl p-6 text-center shadow-md">
          <Backpack className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-slate-800">Nothing Sellable in Bag</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">
            Your equipped gear is safe. Buy supplies in the BUY tab or defeat goblins in the Tower!
          </p>
        </div>
      )}
    </div>
  );
}
