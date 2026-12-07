import React from 'react';
import { getLanguageDirection, t } from '../game/i18n';
import { getPeaceUpgradeCostMultiplier } from '../game/nations';
import {
  canPurchaseUpgrade,
  getUpgradeCost,
  getUpgradeMaxLevel,
  type UpgradeSlotKey,
} from '../game/rules';
import type {
  AppLanguage,
  HudSnapshot,
  ReserveBattalionId,
  SquadMissionTarget,
} from '../game/types';
import { FullscreenToggleButton, PWAInstallButton } from './PWAInstallUI';

export const PauseModal: React.FC<{
  language: AppLanguage;
  onResume: () => void;
  onOpenSettings: () => void;
  onOpenUpgrades: () => void;
  onOpenPlan: () => void;
  onRestart: () => void;
  onTitle: () => void;
}> = ({ language, onResume, onOpenSettings, onOpenUpgrades, onOpenPlan, onRestart, onTitle }) => {
  const dir = getLanguageDirection(language);
  return (
    <div
      dir={dir}
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#06080d]/84 p-2 sm:p-4"
    >
      <div className="tactical-card modal-card w-full max-w-sm rounded-xl p-3.5 sm:p-5 shadow-2xl text-center max-h-[94%] overflow-y-auto">
        <h2 className="font-display-ar text-lg sm:text-xl font-bold text-white">
          {t(language, 'pauseTitle')}
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
          {t(language, 'pauseSubtitle')}
        </p>

        <div className="mt-3 sm:mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2 sm:py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'resumeGame')}
          </button>
          <button
            type="button"
            data-pause-settings="true"
            onClick={onOpenSettings}
            className="w-full py-2 sm:py-2.5 rounded-lg bg-[#0d0f17] hover:bg-white/10 text-emerald-300 border border-emerald-400/40 font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'openSettingsBtn')}
          </button>
          <button
            type="button"
            onClick={onOpenUpgrades}
            className="w-full py-2 sm:py-2.5 rounded-lg bg-[#0d0f17] hover:bg-white/10 text-amber-300 border border-amber-400/35 font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'openUpgrades')}
          </button>
          <button
            type="button"
            onClick={onOpenPlan}
            className="w-full py-2 sm:py-2.5 rounded-lg bg-[#0d0f17] hover:bg-white/10 text-slate-100 border border-white/15 font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'openPlan')}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2 sm:py-2.5 rounded-lg bg-[#0d0f17] hover:bg-white/10 text-slate-100 border border-white/15 font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'restartMission')}
          </button>
          <FullscreenToggleButton compact />
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2 sm:py-2.5 rounded-lg bg-[#0d0f17]/70 hover:bg-white/10 text-slate-300 border border-white/10 font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'returnToTitle')}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ArmoryModal: React.FC<{
  language: AppLanguage;
  hud: HudSnapshot;
  onUpgrade: (slot: UpgradeSlotKey) => void;
  onClose: () => void;
}> = ({ language, hud, onUpgrade, onClose }) => {
  const dir = getLanguageDirection(language);
  const items: Array<{
    slot: UpgradeSlotKey;
    badge: string;
    badgeColor: string;
    title: string;
    desc: string;
    level: number;
  }> = [
    {
      slot: 'closeInLevel',
      badge: 'قريب + CIWS',
      badgeColor: 'text-emerald-300 border-emerald-500/40',
      title: 'البندقية + مانباد + رشاش 23mm + CIWS [1-3]',
      desc: 'يرفع ضرر القتال القريب وصواريخ الكتف ومعدل اعتراض فالانكس',
      level: hud.upgrades.closeInLevel,
    },
    {
      slot: 'usLevel',
      badge: 'أمريكي US',
      badgeColor: 'text-sky-300 border-sky-500/40',
      title: 'باتريوت PAC-3 + ثاد THAAD [4-5]',
      desc: 'يزيد سرعة التتبع ومدى الانفجار وسعة البطاريات الأمريكية',
      level: hud.upgrades.usLevel,
    },
    {
      slot: 'ruLevel',
      badge: 'روسي RU',
      badgeColor: 'text-orange-300 border-orange-500/40',
      title: 'منظومة S-400 العمودية [6]',
      desc: 'يعزز قوة الإطلاق البارد بعيد المدى لبطاريات إس-400',
      level: hud.upgrades.ruLevel,
    },
    {
      slot: 'cnLevel',
      badge: 'صيني CN',
      badgeColor: 'text-amber-300 border-amber-500/40',
      title: 'منظومة HQ-9B الصينية [7]',
      desc: 'يزيد قدرة المناورة والضرر التدميري لبطاريات HQ-9',
      level: hud.upgrades.cnLevel,
    },
    {
      slot: 'radarLevel',
      badge: 'ليزر + رادار',
      badgeColor: 'text-cyan-300 border-cyan-500/40',
      title: 'رادار المصفوفة + منظومة الليزر [8]',
      desc: 'يسرّع إقفال SkyLock ويرفع طاقة شعاع الليزر المضاد للصواريخ',
      level: hud.upgrades.radarLevel,
    },
    {
      slot: 'forcesLevel',
      badge: 'القوات + فرط صوتي',
      badgeColor: 'text-rose-300 border-rose-500/40',
      title: 'الدبابات + المشاة + الصواريخ فرط الصوتية [9]',
      desc: 'يرفع قوة الصواريخ فرط الصوتية وكثافة نيران الفصيل والمدرعات',
      level: hud.upgrades.forcesLevel,
    },
  ];

  return (
    <div
      dir={dir}
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#06080d]/85 p-2 sm:p-4"
    >
      <div className="tactical-card w-full max-w-3xl rounded-xl p-3.5 sm:p-5 shadow-2xl max-h-[94%] overflow-y-auto text-start">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-2.5">
          <div>
            <h2 className="font-display-ar text-base sm:text-xl font-bold text-white">
              {t(language, 'armoryTitle')}
            </h2>
            <p className="text-[11px] sm:text-xs text-emerald-300 font-bold">
              {hud.warDeclared
                ? t(language, 'armoryWarSubtitle')
                : t(language, 'armoryPeaceSubtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-[#0d0f17] border border-amber-400/45 rounded px-2.5 py-1 text-xs sm:text-sm font-bold text-amber-300 font-mono-tactical">
              ${hud.credits.toLocaleString()}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {t(language, 'armoryClose')}
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {items.map((item) => {
            const maxLv = getUpgradeMaxLevel(item.slot);
            const isMax = item.level >= maxLv;
            const costMult = getPeaceUpgradeCostMultiplier(hud.warDeclared);
            const cost = getUpgradeCost(item.slot, item.level, costMult);
            const canBuy = canPurchaseUpgrade(item.slot, hud.upgrades, hud.credits, costMult);

            return (
              <div
                key={item.slot}
                className="flex flex-col justify-between bg-[#0d0f17]/85 border border-white/12 rounded-lg p-2.5 sm:p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-bold border rounded px-1.5 py-0.5 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                    <span className="font-mono-tactical text-xs font-bold text-emerald-300">
                      Lv.{item.level}/{maxLv}
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-white mt-1.5">{item.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-1">{item.desc}</p>
                </div>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onUpgrade(item.slot)}
                  className={`mt-2.5 w-full py-1.5 sm:py-2 rounded-md text-xs font-bold border transition-colors ${
                    isMax
                      ? 'bg-[#12151C] border-white/10 text-emerald-300 cursor-default'
                      : canBuy
                      ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 text-slate-950 cursor-pointer'
                      : 'bg-[#12151C] border-white/10 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isMax
                    ? t(language, 'armoryMaxed')
                    : `${t(language, 'armoryUpgradeTo')}${item.level + 1} (${cost}$)`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ProjectPlanModal: React.FC<{
  language: AppLanguage;
  onClose: () => void;
}> = ({ language, onClose }) => {
  const dir = getLanguageDirection(language);
  return (
    <div
      dir={dir}
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#06080d]/88 p-2 sm:p-4"
    >
      <div className="tactical-card w-full max-w-3xl rounded-xl p-4 sm:p-6 shadow-2xl max-h-[92%] overflow-y-auto text-start">
        <div className="flex items-center justify-between border-b border-white/12 pb-3">
          <div>
            <h2 className="font-display-ar text-base sm:text-xl font-bold text-amber-300">
              {t(language, 'guideTitle')}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              {t(language, 'guideSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
          >
            {t(language, 'close')}
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
          <div className="bg-[#0d0f17]/80 border border-white/10 rounded-lg p-3 space-y-2">
            <h3 className="font-bold text-emerald-300 text-sm">{t(language, 'guideSec1Title')}</h3>
            <p>{t(language, 'guideSec1P1')}</p>
            <p>{t(language, 'guideSec1P2')}</p>
          </div>

          <div className="bg-[#0d0f17]/80 border border-white/10 rounded-lg p-3">
            <h3 className="font-bold text-amber-300 text-sm mb-2">{t(language, 'guideSec2Title')}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-white/15 text-slate-300 text-xs">
                    <th className="py-1.5 px-2">{t(language, 'guideColSys')}</th>
                    <th className="py-1.5 px-2">{t(language, 'guideColFunc')}</th>
                    <th className="py-1.5 px-2">{t(language, 'guideColKey')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  <tr>
                    <td className="py-2 px-2 font-bold text-white">بندقية · مانباد · رشاش 23mm</td>
                    <td className="py-2 px-2">أسلحة قريبة للاشتباك البري والجوي</td>
                    <td className="py-2 px-2 font-mono-tactical text-amber-300">1 · 2 · 3</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold text-white">Patriot · THAAD · S-400 · HQ-9</td>
                    <td className="py-2 px-2">منظومات صواريخ بعيدة المدى + وابل مشترك</td>
                    <td className="py-2 px-2 font-mono-tactical text-amber-300">4 · 5 · 6 · 7 · F</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold text-white">الليزر الدفاعي + فرط صوتي</td>
                    <td className="py-2 px-2">إسقاط الصواريخ فورياً وضرب الأهداف المحصنة</td>
                    <td className="py-2 px-2 font-mono-tactical text-amber-300">8 · 9</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold text-white">الوقت والطقس + الطيران + النووي + الخلية</td>
                    <td className="py-2 px-2">نهار/ليل · مطر · طيران · تحديد النووي · خلية نائمة</td>
                    <td className="py-2 px-2 font-mono-tactical text-amber-300">T · Y · G · N · K</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const BATTALION_META: Array<{ id: ReserveBattalionId; label: string; accent: string }> = [
  { id: 'spearhead_armor', label: 'كتيبة رأس الحربة المدرعة', accent: 'text-emerald-300 border-emerald-400/40' },
  { id: 'overwatch_support', label: 'كتيبة الإسناد والمدفعية', accent: 'text-amber-300 border-amber-400/40' },
  { id: 'flank_capture', label: 'كتيبة الالتفاف والسيطرة', accent: 'text-sky-300 border-sky-400/40' },
  { id: 'special_intel', label: 'فرقة الاستخبارات الخاصة (6)', accent: 'text-cyan-300 border-cyan-400/40' },
];

const SQUAD_MISSION_OPTIONS: Array<{ id: SquadMissionTarget; label: string }> = [
  { id: 'frontline', label: 'خط الجبهة' },
  { id: 'flank_left', label: 'التفاف أيسر' },
  { id: 'flank_right', label: 'التفاف أيمن' },
  { id: 'overwatch', label: 'تغطية وإسناد' },
  { id: 'palace_assault', label: 'اقتحام القصر' },
  { id: 'special_recon', label: 'استطلاع خاص' },
  { id: 'designated', label: 'نقطة المنظار' },
];

export const SquadBriefingModal: React.FC<{
  language: AppLanguage;
  hud: HudSnapshot;
  onSetMission: (battalionId: ReserveBattalionId, mission: SquadMissionTarget) => void;
  onLaunchAssault: () => void;
  onClose: () => void;
}> = ({ language, hud, onSetMission, onLaunchAssault, onClose }) => {
  const dir = getLanguageDirection(language);
  return (
    <div
      dir={dir}
      data-squad-briefing-modal="true"
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#06080d]/85 p-2 sm:p-4"
    >
      <div className="tactical-card w-full max-w-2xl rounded-xl p-3.5 sm:p-5 shadow-2xl max-h-[92%] overflow-y-auto text-start">
        <div className="flex items-center justify-between border-b border-white/12 pb-2.5">
          <div>
            <h2 className="font-display-ar text-sm sm:text-lg font-bold text-amber-300">
              {t(language, 'briefingTitle')}
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-300 mt-0.5">
              {t(language, 'briefingReserve')}{' '}
              <span className="font-mono-tactical text-emerald-300 font-bold">
                {hud.totalStrategicReserveTroops.toLocaleString()}
              </span>
            </p>
          </div>
          <button
            type="button"
            data-squad-briefing-close="true"
            onClick={onClose}
            className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white cursor-pointer"
          >
            {t(language, 'close')} ×
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {BATTALION_META.map((bat) => {
            const currentMission = hud.squadMissions[bat.id];
            const activeCount = hud.activeBattalionCounts[bat.id] ?? 0;
            return (
              <div
                key={bat.id}
                data-briefing-battalion={bat.id}
                className={`bg-[#0d111a]/90 border rounded-lg p-2.5 ${bat.accent}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs sm:text-sm font-black">{bat.label}</span>
                  <span className="font-mono-tactical text-[10px] sm:text-xs text-white bg-white/10 px-2 py-0.5 rounded">
                    {t(language, 'briefingActive')} {activeCount}
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
                  {SQUAD_MISSION_OPTIONS.map((opt) => {
                    const selected = currentMission === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-briefing-mission={`${bat.id}:${opt.id}`}
                        onClick={() => onSetMission(bat.id, opt.id)}
                        className={`py-1 px-1 rounded border text-[10px] font-bold cursor-pointer transition-colors ${
                          selected
                            ? 'bg-amber-400 border-amber-200 text-slate-950'
                            : 'bg-[#121722] border-white/15 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            data-squad-briefing-launch="true"
            onClick={onLaunchAssault}
            className="flex-1 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 border border-emerald-200 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'briefingLaunch')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/20 text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            {t(language, 'briefingCancel')}
          </button>
        </div>
      </div>
    </div>
  );
};
