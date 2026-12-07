import React, { useEffect, useRef, useState } from 'react';
import { Wifi } from 'lucide-react';
import { PRESIDENT_DEAL_PRESETS } from '../game/rules';
import type {
  NationId,
  NationStatus,
  PendingPresidentTransfer,
  PresidentChatMessage,
} from '../game/types';

interface DualPresidentPhonesProps {
  visible: boolean;
  nations: NationStatus[];
  selectedNationId: NationId | null;
  messages: PresidentChatMessage[];
  pendingTransfer: PendingPresidentTransfer | null;
  playerCredits: number;
  loading?: boolean;
  error?: string | null;
  onSelectNation: (nationId: NationId) => void;
  onSendMessage: (
    text: string,
    proposedPrice?: number,
    dealLabel?: string,
    isExplicitDealRequest?: boolean,
  ) => void;
  onConfirmDealProposal: () => void;
  onTransferFunds: () => void;
  onClose: () => void;
}

const IphoneStatusBar: React.FC<{ clock: string }> = ({ clock }) => (
  <div
    dir="ltr"
    className="flex items-center justify-between px-3 pt-1.5 pb-1 bg-[#050810] text-white shrink-0"
  >
    <span className="text-[9.5px] font-bold tracking-tight tabular-nums w-10">{clock}</span>
    <div className="h-[17px] w-[72px] rounded-full bg-black border border-white/12 flex items-center justify-between px-2">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 opacity-85" />
      <span className="w-2 h-2 rounded-full bg-gradient-to-br from-[#1d4ed8] via-[#0b132b] to-black ring-1 ring-sky-400/40" />
    </div>
    <div className="flex items-center gap-1 w-10 justify-end">
      <div className="flex items-end gap-[1px] h-2" aria-hidden="true">
        <span className="w-[1.5px] h-0.5 bg-white rounded-[0.5px]" />
        <span className="w-[1.5px] h-1 bg-white rounded-[0.5px]" />
        <span className="w-[1.5px] h-1.5 bg-white rounded-[0.5px]" />
        <span className="w-[1.5px] h-2 bg-white rounded-[0.5px]" />
      </div>
      <Wifi className="w-2.5 h-2.5 text-white" />
      <div className="w-3.5 h-2 rounded-[2px] border border-white/80 p-[1px] flex items-center">
        <div className="w-full h-full rounded-[1px] bg-emerald-400" />
      </div>
    </div>
  </div>
);

export const DualPresidentPhones: React.FC<DualPresidentPhonesProps> = ({
  visible,
  nations,
  selectedNationId,
  messages,
  pendingTransfer,
  playerCredits,
  loading = false,
  error = null,
  onSelectNation,
  onSendMessage,
  onConfirmDealProposal,
  onTransferFunds,
  onClose,
}) => {
  const [messageText, setMessageText] = useState('');
  const [priceText, setPriceText] = useState('');
  const [dealPanelOpen, setDealPanelOpen] = useState(false);
  const [selectedDealLabel, setSelectedDealLabel] = useState<string>(
    PRESIDENT_DEAL_PRESETS[0].label,
  );
  const commanderScrollRef = useRef<HTMLDivElement | null>(null);
  const presidentScrollRef = useRef<HTMLDivElement | null>(null);

  const now = new Date();
  const clockLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  useEffect(() => {
    if (commanderScrollRef.current) {
      commanderScrollRef.current.scrollTop = commanderScrollRef.current.scrollHeight;
    }
    if (presidentScrollRef.current) {
      presidentScrollRef.current.scrollTop = presidentScrollRef.current.scrollHeight;
    }
  }, [messages, visible, pendingTransfer]);

  if (!visible) return null;

  const activeNation = nations.find((n) => n.id === selectedNationId) ?? nations[0];

  const handleSelectDeal = (label: string, defaultPrice: number) => {
    setDealPanelOpen(true);
    setSelectedDealLabel(label);
    setPriceText(String(defaultPrice));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = messageText.trim();
    const numericPrice = dealPanelOpen ? Math.max(0, Math.round(Number(priceText) || 0)) : 0;

    if (!trimmed && numericPrice <= 0) return;

    if (dealPanelOpen && numericPrice > 0) {
      onSendMessage(trimmed, numericPrice, selectedDealLabel, true);
    } else {
      onSendMessage(trimmed, 0, undefined, false);
    }
    setMessageText('');
  };

  return (
    <div
      dir="rtl"
      data-hud-interactive="true"
      data-dual-president-phones="true"
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-[#04070e]/88 p-1.5 sm:p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] h-full max-h-[92vh] sm:max-h-[540px] rounded-2xl bg-[#0b101b] border border-white/15 shadow-2xl flex flex-col overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar: Active Nation + Diplomatic Status + Credits + Close */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#0f1626] border-b border-white/12 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="hidden sm:inline font-display-ar text-xs font-bold text-amber-300 shrink-0">
              الخط الدبلوماسي المباشر:
            </span>
            <span className="text-[11px] sm:text-xs font-bold text-white truncate">
              رئيس {activeNation?.nameAr}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${
                activeNation?.atWar
                  ? 'bg-red-950/80 border-red-400/50 text-red-200'
                  : activeNation?.allied
                  ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200'
                  : 'bg-[#12192b] border-white/15 text-slate-300'
              }`}
            >
              {activeNation?.atWar ? 'حالة حرب' : activeNation?.allied ? 'حليف' : 'دبلوماسي'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              data-phone-player-credits="true"
              className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-400/45 text-emerald-300 font-mono-tactical text-[10px] sm:text-xs font-bold"
            >
              {playerCredits.toLocaleString()}$
            </span>
            <button
              type="button"
              data-president-phone-close="true"
              aria-label="إغلاق الهاتفين"
              onClick={onClose}
              className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-rose-600/85 border border-white/15 text-white text-[11px] font-bold cursor-pointer transition-colors"
            >
              إغلاق ×
            </button>
          </div>
        </div>

        {/* 15 Foreign Nations Contacts Strip */}
        <div className="flex items-center gap-1 px-2.5 py-1.5 bg-[#0d1322] border-b border-white/10 overflow-x-auto shrink-0">
          {nations.map((n) => {
            const isSel = n.id === activeNation?.id;
            return (
              <button
                key={n.id}
                type="button"
                data-phone-nation-pick={n.id}
                onClick={() => onSelectNation(n.id)}
                className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
                  isSel
                    ? 'bg-amber-400 border-amber-200 text-slate-950'
                    : n.atWar
                    ? 'bg-red-950/60 border-red-400/40 text-red-200 hover:bg-red-900/70'
                    : n.allied
                    ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200 hover:bg-emerald-900/70'
                    : 'bg-[#141b2c] border-white/12 text-slate-300 hover:bg-white/10'
                }`}
              >
                {n.nameAr}
              </button>
            );
          })}
        </div>

        {/* Dual Realistic Titanium iPhone 16 Pro Max Handsets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 p-2 sm:p-3 flex-1 min-h-0 overflow-y-auto sm:overflow-hidden bg-[#070b14]">
          {/* PHONE 1: COMMANDER SPACE BLACK TITANIUM IPHONE */}
          <div className="relative min-h-[340px] sm:min-h-0 flex">
            {/* Physical Side Buttons */}
            <span className="pointer-events-none absolute -left-[2.5px] top-14 w-[2.5px] h-3 rounded-l bg-[#666b75]" />
            <span className="pointer-events-none absolute -left-[2.5px] top-20 w-[2.5px] h-6 rounded-l bg-[#666b75]" />
            <span className="pointer-events-none absolute -left-[2.5px] top-28 w-[2.5px] h-6 rounded-l bg-[#666b75]" />
            <span className="pointer-events-none absolute -right-[2.5px] top-24 w-[2.5px] h-9 rounded-r bg-[#666b75]" />

            <div className="w-full h-full rounded-[34px] p-[3px] bg-gradient-to-b from-[#666a73] via-[#2c2f36] to-[#191b20] shadow-[0_18px_42px_rgba(0,0,0,0.85)] ring-1 ring-white/15 flex">
              <section
                aria-label="هاتف القائد"
                data-phone-commander-panel="true"
                className="flex flex-col flex-1 min-h-0 bg-[#000000] rounded-[31px] p-[5px] overflow-hidden"
              >
                <div className="flex flex-col flex-1 min-h-0 bg-[#0a0f18] rounded-[26px] overflow-hidden border border-white/10">
                  <IphoneStatusBar clock={clockLabel} />

                  {/* iMessage Contact Header */}
                  <div className="flex items-center justify-between px-2.5 py-1 bg-[#101727] border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="text-[10.5px] font-bold text-emerald-300 truncate">
                        هاتف القائد
                      </span>
                    </div>
                    <button
                      type="button"
                      data-phone-deal-toggle="true"
                      onClick={() => {
                        setDealPanelOpen((prev) => {
                          const next = !prev;
                          if (next && !priceText) {
                            setPriceText(String(PRESIDENT_DEAL_PRESETS[0].defaultPrice));
                          }
                          return next;
                        });
                      }}
                      className={`px-2 py-0.5 rounded-full border text-[9px] font-bold cursor-pointer transition-colors ${
                        dealPanelOpen
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-white/5 hover:bg-white/12 border-white/15 text-amber-300'
                      }`}
                    >
                      {dealPanelOpen ? 'إخفاء السعر' : 'طرح صفقة / سعر'}
                    </button>
                  </div>

                  {/* Commander Screen Messages (iMessage Style) */}
                  <div
                    ref={commanderScrollRef}
                    className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1.5 bg-[#070a12]"
                  >
                    {messages.map((msg) => {
                      const isMe = msg.sender === 'commander';
                      return (
                        <div
                          key={`cmd-${msg.id}`}
                          className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}
                        >
                          <div
                            className={`max-w-[90%] px-2.5 py-1.5 text-[10px] leading-snug shadow ${
                              isMe
                                ? 'rounded-2xl rounded-tr-sm bg-[#166534] border border-emerald-400/30 text-white'
                                : 'rounded-2xl rounded-tl-sm bg-[#1f2430] border border-white/10 text-slate-100'
                            }`}
                          >
                            {msg.dealLabel && msg.priceOffer ? (
                              <div className="text-[9px] font-bold text-amber-300 mb-0.5">
                                {msg.dealLabel} — {msg.priceOffer.toLocaleString()}$
                              </div>
                            ) : null}
                            <div>{msg.text}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Optional Deal & Price Drawer */}
                  {dealPanelOpen && (
                    <div className="bg-[#111726] border-t border-white/10 p-1.5 space-y-1 shrink-0">
                      <div className="flex items-center gap-1 overflow-x-auto">
                        {PRESIDENT_DEAL_PRESETS.map((preset) => {
                          const active = selectedDealLabel === preset.label;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              data-phone-deal-preset={preset.id}
                              onClick={() => handleSelectDeal(preset.label, preset.defaultPrice)}
                              className={`px-2 py-0.5 rounded-full border text-[8.5px] font-bold whitespace-nowrap cursor-pointer shrink-0 ${
                                active
                                  ? 'bg-amber-400 border-amber-200 text-slate-950'
                                  : 'bg-[#0b101b] border-white/12 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <label className="text-[9.5px] text-amber-300 font-bold shrink-0">
                          السعر المقترح ($):
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={100}
                          value={priceText}
                          onChange={(e) => setPriceText(e.target.value)}
                          data-phone-price-input="true"
                          aria-label="السعر المقترح بالدولار"
                          placeholder="مثال: 2500"
                          className="w-24 px-2 py-0.5 rounded-lg bg-[#080c15] border border-amber-400/45 text-amber-200 font-mono-tactical text-[10px] font-bold focus:outline-none focus:border-amber-300"
                        />
                      </div>
                    </div>
                  )}

                  {/* iMessage Input Bar */}
                  <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-1.5 p-1.5 bg-[#0f1625] border-t border-white/10 shrink-0"
                  >
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      data-phone-message-input="true"
                      aria-label="اكتب رسالتك للرئيس"
                      placeholder={
                        dealPanelOpen
                          ? 'اكتب شروط الصفقة أو تفاصيل العرض...'
                          : 'رسالة نصية للرئيس...'
                      }
                      className="flex-1 min-w-0 px-2.5 py-1 rounded-full bg-[#070b13] border border-white/15 text-white text-[10px] focus:outline-none focus:border-emerald-400/60"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      data-phone-send-btn="true"
                      className="px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-[10px] font-black cursor-pointer shrink-0 transition-colors"
                    >
                      {loading ? '...' : 'إرسال'}
                    </button>
                  </form>

                  {/* iOS Home Indicator */}
                  <div className="h-2.5 bg-[#050810] flex items-center justify-center shrink-0">
                    <span className="w-20 h-[3px] rounded-full bg-white/65" />
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* PHONE 2: PRESIDENT DESERT GOLD TITANIUM IPHONE */}
          <div className="relative min-h-[340px] sm:min-h-0 flex">
            {/* Physical Side Buttons */}
            <span className="pointer-events-none absolute -left-[2.5px] top-14 w-[2.5px] h-3 rounded-l bg-[#c5ae87]" />
            <span className="pointer-events-none absolute -left-[2.5px] top-20 w-[2.5px] h-6 rounded-l bg-[#c5ae87]" />
            <span className="pointer-events-none absolute -left-[2.5px] top-28 w-[2.5px] h-6 rounded-l bg-[#c5ae87]" />
            <span className="pointer-events-none absolute -right-[2.5px] top-24 w-[2.5px] h-9 rounded-r bg-[#c5ae87]" />

            <div className="w-full h-full rounded-[34px] p-[3px] bg-gradient-to-b from-[#e4cda5] via-[#a38b67] to-[#68573d] shadow-[0_18px_42px_rgba(0,0,0,0.85)] ring-1 ring-amber-100/25 flex">
              <section
                aria-label="هاتف الرئيس"
                data-phone-president-panel="true"
                className="flex flex-col flex-1 min-h-0 bg-[#000000] rounded-[31px] p-[5px] overflow-hidden"
              >
                <div className="flex flex-col flex-1 min-h-0 bg-[#0a0f18] rounded-[26px] overflow-hidden border border-white/10">
                  <IphoneStatusBar clock={clockLabel} />

                  {/* President Header */}
                  <div className="flex items-center justify-between px-2.5 py-1 bg-[#141720] border-b border-white/10 shrink-0">
                    <span className="text-[10.5px] font-bold text-amber-300 truncate">
                      هاتف رئيس {activeNation?.nameAr}
                    </span>
                    <span className="flex items-center gap-1 text-[9px] text-emerald-300 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>متصل</span>
                    </span>
                  </div>

                  {/* President Screen Conversation Mirror */}
                  <div
                    ref={presidentScrollRef}
                    className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1.5 bg-[#070a12]"
                  >
                    {messages.map((msg) => {
                      const isPres = msg.sender === 'president';
                      return (
                        <div
                          key={`pres-${msg.id}`}
                          className={`flex flex-col ${isPres ? 'items-start' : 'items-end'}`}
                        >
                          <div
                            className={`max-w-[90%] px-2.5 py-1.5 text-[10px] leading-snug shadow ${
                              isPres
                                ? 'rounded-2xl rounded-tr-sm bg-[#2a2216] border border-amber-400/30 text-amber-50'
                                : 'rounded-2xl rounded-tl-sm bg-[#162823] border border-emerald-400/25 text-emerald-50'
                            }`}
                          >
                            <div className="text-[8px] font-bold text-slate-400 mb-0.5">
                              {msg.timestampLabel}
                            </div>
                            <div>{msg.text}</div>
                          </div>
                        </div>
                      );
                    })}
                    {loading && (
                      <div
                        data-phone-loading="true"
                        className="px-2.5 py-1.5 rounded-2xl bg-amber-950/40 border border-amber-400/30 text-amber-200 text-[10px] font-bold"
                      >
                        يكتب الرد الآن...
                      </div>
                    )}
                    {error && (
                      <div
                        data-phone-error="true"
                        className="px-2.5 py-1.5 rounded-2xl bg-rose-950/80 border border-rose-400/50 text-rose-200 text-[9.5px] font-bold"
                      >
                        {error}
                      </div>
                    )}
                  </div>

                  {/* Explicit Deal Confirmation & Quick Actions */}
                  <div className="p-1.5 bg-[#101521] border-t border-white/10 shrink-0">
                    {pendingTransfer ? (
                      <div className="flex items-center justify-between gap-1.5 bg-[#080c15] border border-white/15 rounded-2xl px-2.5 py-1.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[9.5px] font-bold text-amber-300 truncate">
                              {pendingTransfer.label}
                            </span>
                            {pendingTransfer.isCounterOffer && pendingTransfer.stage === 'awaiting_confirm' && (
                              <span className="px-1 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[8px] font-bold shrink-0">
                                عرض مضاد
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono-tactical font-bold text-emerald-300">
                            +{pendingTransfer.amount.toLocaleString()}$
                          </div>
                        </div>

                        {pendingTransfer.stage === 'awaiting_confirm' ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              data-phone-edit-price-btn="true"
                              onClick={() => {
                                setDealPanelOpen(true);
                                setSelectedDealLabel(pendingTransfer.label);
                                setPriceText(String(pendingTransfer.amount));
                              }}
                              className="px-2 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 text-[9.5px] font-bold cursor-pointer"
                            >
                              تعديل
                            </button>
                            <button
                              type="button"
                              data-phone-confirm-btn="true"
                              onClick={onConfirmDealProposal}
                              className="px-2.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-[9.5px] font-black cursor-pointer"
                            >
                              تأكيد الصفقة
                            </button>
                          </div>
                        ) : pendingTransfer.stage === 'confirmed' && !pendingTransfer.settled ? (
                          <button
                            type="button"
                            data-phone-transfer-btn="true"
                            onClick={onTransferFunds}
                            className="px-2.5 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[9.5px] font-black cursor-pointer shrink-0"
                          >
                            تحويل الفلوس إليّ
                          </button>
                        ) : (
                          <span
                            data-phone-transfer-settled="true"
                            className="px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold shrink-0"
                          >
                            تم التحويل ✓
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          data-phone-quick-greet="true"
                          onClick={() =>
                            onSendMessage('السلام عليكم فخامة الرئيس، كيف الأوضاع لديكم؟', 0, undefined, false)
                          }
                          className="py-1 px-1 rounded-full bg-[#182032] hover:bg-[#232f4a] border border-white/12 text-[9px] font-bold text-slate-200 cursor-pointer whitespace-nowrap truncate"
                        >
                          تحية رئاسية
                        </button>
                        <button
                          type="button"
                          data-phone-quick-situation="true"
                          onClick={() =>
                            onSendMessage(
                              activeNation?.atWar
                                ? 'نطلب وقف إطلاق النار وتهدئة الحدود فوراً.'
                                : 'نود توقيع تحالف استراتيجي وتنسيق أمن الحدود.',
                              0,
                              undefined,
                              false,
                            )
                          }
                          className="py-1 px-1 rounded-full bg-[#182032] hover:bg-[#232f4a] border border-white/12 text-[9px] font-bold text-slate-200 cursor-pointer whitespace-nowrap truncate"
                        >
                          {activeNation?.atWar ? 'طلب هدنة' : 'تحالف وأمن'}
                        </button>
                        <button
                          type="button"
                          data-phone-open-deal-panel="true"
                          onClick={() => {
                            setDealPanelOpen(true);
                            if (!priceText) {
                              setPriceText(String(PRESIDENT_DEAL_PRESETS[0].defaultPrice));
                            }
                          }}
                          className="py-1 px-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-[9px] font-bold text-amber-300 cursor-pointer whitespace-nowrap truncate"
                        >
                          طرح صفقة
                        </button>
                      </div>
                    )}
                  </div>

                  {/* iOS Home Indicator */}
                  <div className="h-2.5 bg-[#050810] flex items-center justify-center shrink-0">
                    <span className="w-20 h-[3px] rounded-full bg-white/65" />
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
