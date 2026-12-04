import React, { useState } from 'react';
import { Backpack, Flame, ScrollText, Shield, Sword, Swords } from 'lucide-react';
import { FIXED_BASE_ATK } from '../data/kanaData';
import { PlayerState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface InventoryViewProps {
  player: PlayerState;
}

export function InventoryView({ player }: InventoryViewProps) {
  const [activeTab, setActiveTab] = useState<'EQUIPMENT' | 'USE'>('EQUIPMENT');

  const upgradeCount = Math.floor(player.attackBonus / 4);
  const totalAtk = FIXED_BASE_ATK + player.attackBonus;

  const equippedWeaponName =
    upgradeCount === 0
      ? "Student's Wooden Blade"
      : upgradeCount === 1
      ? 'Tempered Iron Blade +1'
      : upgradeCount === 2
      ? 'Runed Steel Blade +2'
      : `Astral Kana Blade +${upgradeCount}`;

  const equipmentItems = [
    {
      id: 'active_weapon',
      name: equippedWeaponName,
      atkBadge: `+${player.attackBonus} ATK`,
      equipped: true,
      description:
        upgradeCount > 0
          ? `Upgraded at the Store (${totalAtk} total strike ATK in tower combat).`
          : `Practice blade (${totalAtk} total strike ATK). Upgrade in the Store for +4 ATK per tier.`,
      icon: Sword,
      iconBg: 'bg-amber-100 text-amber-600',
    },
    ...(upgradeCount > 0 && player.starterBladeOwned
      ? [
          {
            id: 'starter_blade',
            name: "Student's Wooden Blade",
            atkBadge: '+0 ATK',
            equipped: false,
            description:
              'Your original practice blade in storage. Can be sold in the Store.',
            icon: Swords,
            iconBg: 'bg-slate-100 text-slate-600',
          },
        ]
      : []),
    {
      id: 'apprentice_gear',
      name: 'Apprentice Academy Cloak',
      atkBadge: '+0 ATK',
      equipped: true,
      description:
        'Lightweight traveler outfit carrying your Kana Grimoire and battle bag.',
      icon: Shield,
      iconBg: 'bg-sky-100 text-sky-600',
    },
  ];

  const consumableItems = [
    {
      id: 'potion',
      name: 'Health Potion',
      qty: player.potions,
      description:
        'Restores +50 HP during tower combat from the BAG drawer without spending your turn.',
      icon: Flame,
      iconBg: 'bg-emerald-100 text-emerald-600',
      qtyColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'scroll',
      name: 'Hint Scroll',
      qty: player.hintScrolls,
      description:
        'Eliminates 2 incorrect Romaji choices on the current Kana card without spending your turn.',
      icon: ScrollText,
      iconBg: 'bg-sky-100 text-sky-600',
      qtyColor: 'bg-sky-100 text-sky-800',
    },
  ];

  return (
    <div className="w-full h-full flex flex-col px-3 pt-2 pb-2 overflow-y-auto kana-scroll relative z-10">
      {/* Header Card with EQUIPMENT & USE Tabs */}
      <div className="bg-white text-slate-900 rounded-2xl p-3 mb-2.5 shadow-[0_8px_20px_rgba(8,27,77,0.35)] border-2 border-white shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Backpack className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-rpg text-sm font-bold text-slate-900 tracking-wide">
                INVENTORY
              </h2>
              <p className="text-[11px] font-semibold text-slate-500">
                Gear &amp; battle supplies
              </p>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-full bg-[#0b2566] text-white flex items-center gap-1.5 text-xs font-extrabold tabular-nums shadow-sm">
            <Sword className="w-3.5 h-3.5 text-amber-300" />
            <span>{totalAtk} ATK</span>
          </div>
        </div>

        {/* Category Tabs: EQUIPMENT & USE */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
          {(
            [
              { id: 'EQUIPMENT', label: 'EQUIPMENT' },
              { id: 'USE', label: 'USE' },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setActiveTab(tab.id);
                }}
                className={`min-h-[38px] py-1.5 rounded-lg font-rpg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                  isSelected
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

      {/* Item List */}
      <div className="space-y-2.5 pb-2">
        {activeTab === 'EQUIPMENT'
          ? equipmentItems.map((gear) => {
              const Icon = gear.icon;
              return (
                <div
                  key={gear.id}
                  className={`bg-white text-slate-900 rounded-2xl border-2 p-3.5 shadow-[0_6px_16px_rgba(8,27,77,0.25)] flex items-start gap-3 ${
                    gear.equipped ? 'border-amber-300' : 'border-white/90'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${gear.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {gear.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[10px] font-extrabold text-amber-900 shrink-0 tabular-nums">
                        {gear.atkBadge}
                      </span>
                    </div>
                    <div className="mt-1">
                      {gear.equipped ? (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-[10px] font-extrabold text-emerald-700 uppercase">
                          EQUIPPED
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                          OWNED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-snug mt-1.5 font-medium">
                      {gear.description}
                    </p>
                  </div>
                </div>
              );
            })
          : consumableItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="bg-white text-slate-900 rounded-2xl border-2 border-white/90 p-3.5 shadow-[0_6px_16px_rgba(8,27,77,0.25)] flex items-start gap-3"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 tabular-nums ${item.qtyColor}`}
                      >
                        QTY: {item.qty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-snug mt-1.5 font-medium">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}
