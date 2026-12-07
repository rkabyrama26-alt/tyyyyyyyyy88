import type {
  NationStatus,
  PendingPresidentTransfer,
  PresidentDealPreset,
} from './types.ts';

export const PRESIDENT_DEAL_PRESETS: ReadonlyArray<PresidentDealPreset> = [
  { id: 'oil_trade', label: 'صفقة نفط وتجارة', defaultPrice: 2500, kind: 'trade' },
  { id: 'reconstruction', label: 'عقد إعمار وبنية تحتية', defaultPrice: 4000, kind: 'aid' },
  { id: 'joint_defense', label: 'اتفاقية دفاع وتحالف', defaultPrice: 3200, kind: 'alliance' },
  { id: 'arms_exchange', label: 'صفقة تسليح وتدريب', defaultPrice: 5000, kind: 'armaments' },
  { id: 'ceasefire_pact', label: 'مبادرة سلام وتهدئة', defaultPrice: 1800, kind: 'ceasefire' },
];

function extractExplicitDealPriceFromText(text: string): number {
  const hasPriceContext =
    /سعر|مبلغ|دولار|\$|بـ\s*\d+|مقابل\s*\d+|قيم|بقيمة|بكم/.test(text);
  if (!hasPriceContext) return 0;
  const m = text.match(/(\d{2,6})/);
  if (!m) return 0;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 50 ? Math.round(n) : 0;
}

export function resolvePresidentPhoneTurn(params: {
  nation: NationStatus;
  messageText: string;
  proposedPrice?: number;
  dealLabel?: string;
  isExplicitDealRequest?: boolean;
  pendingProposal?: PendingPresidentTransfer | null;
}): {
  replyText: string;
  dealAccepted: boolean;
  transferAmount: number;
  makeAllied: boolean;
  makePeace: boolean;
  confirmPendingProposal: boolean;
  proposal: {
    label: string;
    amount: number;
    isCounterOffer: boolean;
  } | null;
} {
  const {
    nation,
    messageText,
    proposedPrice = 0,
    dealLabel,
    isExplicitDealRequest = false,
    pendingProposal = null,
  } = params;
  const cleanMsg = messageText.trim();
  const lower = cleanMsg.toLowerCase();

  const maxFairBudget =
    (nation.tier === 'luxury_modern' ? 18000 : 9500) +
    (nation.allied ? 6500 : 0) +
    nation.militaryPower * 900;

  const isGreeting =
    /^(ال)?سلام|وعليكم|مرحب|اهلا|أهلا|هلا|صباح الخير|مساء الخير|تحي|كيف حال|شلونك|شخبارك|أخبارك|hello|hi/.test(
      lower,
    ) ||
    (/سلام|مرحب|اهلا|أهلا|كيف حال|شلونك|شخبارك/.test(lower) && cleanMsg.split(/\s+/).length <= 7);

  const isHostile = /حرب|تدمير|هجوم|قصف|تهديد|غزو|war|attack|destroy/.test(lower);
  const wantsPeaceTalk = /صلح|هدن|وقف إطلاق|وقف الحرب|إنهاء الحرب|انهاء الحرب|تهدئ|ceasefire|truce/.test(
    lower,
  );
  const asksSecurityOrBorders =
    /حدود|أمن|امن|جيش|قوات|عسكر|دفاع|تحصين|صاروخ|حراسة|وضع ميداني/.test(lower);
  const asksEconomyOrTrade =
    /نفط|اقتصاد|تجارة|إعمار|اعمار|بنية|تمويل|سوق|مشاريع|استثمار/.test(lower);
  const asksAllianceTalk = /تحالف|حلف|شراك|تعاون|تنسيق/.test(lower);

  const parsedInlinePrice = extractExplicitDealPriceFromText(cleanMsg);
  const explicitPrice =
    proposedPrice > 0 ? Math.round(proposedPrice) : parsedInlinePrice > 0 ? parsedInlinePrice : 0;

  const hasExplicitSellOrDealIntent =
    isExplicitDealRequest ||
    explicitPrice > 0 ||
    /أبيع|ابيع|نبيع|بيع|أشتري|نشتري|شراء|صفقة|اتفاقية مالية|عقد رسمي|تحديد السعر|أقترح سعر|أعرض عليكم/.test(
      lower,
    );

  // 1. Confirmation of an already-negotiated pending offer waiting for commander approval
  const isConfirmingPending =
    Boolean(pendingProposal && pendingProposal.stage === 'awaiting_confirm') &&
    !hasExplicitSellOrDealIntent &&
    /^(نعم|موافق|أوافق|اوافق|أقبل|اقبل|أؤكد|اؤكد|تأكيد|تاكيد|تم|اعتمد|اتفقنا|yes|confirm|ok)/.test(
      lower,
    );

  if (isConfirmingPending && pendingProposal) {
    return {
      replyText: `رئيس ${nation.nameAr}: ممتاز سيادة القائد، تم اعتماد "${pendingProposal.label}" بمبلغ ${pendingProposal.amount.toLocaleString()}$ بشكل رسمي. يمكنك الآن الضغط على زر التحويل لاستلام المبلغ فوراً في رصيدك.`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: /تحالف|دفاع/.test(pendingProposal.label),
      makePeace: nation.atWar ? true : false,
      confirmPendingProposal: true,
      proposal: {
        label: pendingProposal.label,
        amount: pendingProposal.amount,
        isCounterOffer: Boolean(pendingProposal.isCounterOffer),
      },
    };
  }

  // 2. Hostile threats without peace intent -> firm diplomatic rejection (no deals)
  if (isHostile && !wantsPeaceTalk) {
    return {
      replyText: `رئيس ${nation.nameAr}: نرفض لغة التهديد والوعيد. قوات ${nation.nameAr} متأهبة لحماية سيادتها، وإذا كنت ترغب في حوار دبلوماسي محترم أو تفاوض حقيقي فباب الحوار مفتوح.`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: false,
      makePeace: false,
      confirmPendingProposal: false,
      proposal: null,
    };
  }

  // 3. Explicit Deal / Sale Negotiation (ONLY when player actually proposes a deal or price)
  if (hasExplicitSellOrDealIntent) {
    const title = dealLabel && dealLabel.trim() ? dealLabel.trim() : 'الاتفاقية الثنائية';
    if (explicitPrice <= 0) {
      return {
        replyText: `رئيس ${nation.nameAr}: نرحب ببحث موضوع "${cleanMsg.slice(0, 50)}"، لكن لتقييم الطلب أرجو تحديد السعر المطلوب بالدولار ($) بوضوح قبل أي اتفاق.`,
        dealAccepted: false,
        transferAmount: 0,
        makeAllied: false,
        makePeace: false,
        confirmPendingProposal: false,
        proposal: null,
      };
    }

    const cleanPrice = Math.max(50, explicitPrice);

    if (nation.atWar && !wantsPeaceTalk && cleanPrice > maxFairBudget * 0.6) {
      const counter = Math.round(Math.min(maxFairBudget * 0.55, cleanPrice * 0.6));
      return {
        replyText: `رئيس ${nation.nameAr}: في ظل حالة التوتر الراهنة، السعر ${cleanPrice.toLocaleString()}$ مرتفع جداً لـ "${title}". عرضنا المقابل هو ${counter.toLocaleString()}$ مع تهدئة فورية — هل تؤكد هذا السعر؟`,
        dealAccepted: true,
        transferAmount: counter,
        makeAllied: false,
        makePeace: true,
        confirmPendingProposal: false,
        proposal: {
          label: title,
          amount: counter,
          isCounterOffer: true,
        },
      };
    }

    if (cleanPrice > maxFairBudget) {
      const counterOffer = Math.round(maxFairBudget * 0.85);
      return {
        replyText: `رئيس ${nation.nameAr}: المبلغ ${cleanPrice.toLocaleString()}$ يتجاوز السقف المالي لخزينتنا بخصوص "${title}". نستطيع عرض ${counterOffer.toLocaleString()}$ فقط — إذا وافقت فأكّد السعر لإتمام التحويل.`,
        dealAccepted: true,
        transferAmount: counterOffer,
        makeAllied: false,
        makePeace: false,
        confirmPendingProposal: false,
        proposal: {
          label: title,
          amount: counterOffer,
          isCounterOffer: true,
        },
      };
    }

    return {
      replyText: `رئيس ${nation.nameAr}: درسنا عرضك لـ "${title}" بمبلغ ${cleanPrice.toLocaleString()}$ وهو مقبول لدينا مبدئياً. يرجى تأكيد السعر والصفقة من طرفك قبل تحويل المبلغ.`,
      dealAccepted: true,
      transferAmount: cleanPrice,
      makeAllied: asksAllianceTalk || /تحالف|دفاع/.test(title) || nation.allied,
      makePeace: nation.atWar ? true : false,
      confirmPendingProposal: false,
      proposal: {
        label: title,
        amount: cleanPrice,
        isCounterOffer: false,
      },
    };
  }

  // 4. Greetings & Casual Check-ins -> Natural reply ONLY (Zero deals, Zero transfers)
  if (isGreeting) {
    if (nation.atWar) {
      return {
        replyText: `رئيس ${nation.nameAr}: وعليكم السلام. رغم التوتر العسكري القائم بيننا، أستمع إليك على هذا الخط المباشر؛ ما الذي تود مناقشته؟`,
        dealAccepted: false,
        transferAmount: 0,
        makeAllied: false,
        makePeace: false,
        confirmPendingProposal: false,
        proposal: null,
      };
    }
    return {
      replyText: nation.allied
        ? `رئيس ${nation.nameAr}: وعليكم السلام ورحمة الله يا سيادة القائد، أهلاً وسهلاً بك. علاقاتنا في ${nation.nameAr} ممتازة مع العراق؛ تفضل، كيف يمكننا المضي قدماً اليوم؟`
        : `رئيس ${nation.nameAr}: وعليكم السلام ورحمة الله سيادة القائد، أهلاً بك. يسعدني سماع صوتك والتحدث معك في أي ملف يهم البلدين.`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: false,
      makePeace: false,
      confirmPendingProposal: false,
      proposal: null,
    };
  }

  // 5. Peace / Ceasefire dialogue (no automatic money grant!)
  if (wantsPeaceTalk) {
    if (nation.atWar) {
      return {
        replyText: `رئيس ${nation.nameAr}: نرحب بطرحكم لوقف التصعيد وتهدئة الجبهات. نحن مستعدون لإعلان وقف إطلاق النار فور التزام الجانبين بسحب الآليات من خطوط التماس.`,
        dealAccepted: false,
        transferAmount: 0,
        makeAllied: false,
        makePeace: true,
        confirmPendingProposal: false,
        proposal: null,
      };
    }
    return {
      replyText: `رئيس ${nation.nameAr}: السلام والاستقرار بيننا قائمان ولله الحمد، وسنواصل العمل للحفاظ على هدوء الحدود واحترام السيادة المتبادلة.`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: false,
      makePeace: false,
      confirmPendingProposal: false,
      proposal: null,
    };
  }

  // 6. Security / Military / Border dialogue (Zero auto-deals)
  if (asksSecurityOrBorders) {
    return {
      replyText: nation.atWar
        ? `رئيس ${nation.nameAr}: الأوضاع الميدانية متوترة على الحدود، لكن إن أردت طرح تفاهم لتأمين المعابر أو تسوية محددة فنحن مستعدون للاستماع.`
        : `رئيس ${nation.nameAr}: بخصوص الملف الأمني والحدود، قواتنا في ${nation.nameAr} تحافظ على الانضباط والهدوء التام بالتنسيق مع حرس الحدود، ويسعدنا سماع ملاحظاتك حول "${cleanMsg.slice(0, 42)}".`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: false,
      makePeace: false,
      confirmPendingProposal: false,
      proposal: null,
    };
  }

  // 7. Economy / Trade / Oil conversation without price (invites negotiation, zero auto-transfer)
  if (asksEconomyOrTrade) {
    return {
      replyText: `رئيس ${nation.nameAr}: ملف الاقتصاد والتبادل التجاري مهم جداً لـ ${nation.nameAr}. إذا كان لديك عرض بيع أو مشروع محدد في "${cleanMsg.slice(0, 42)}"، افتح خانة طرح الصفقة وحدّد السعر لنناقشه بالتفصيل.`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: false,
      makePeace: false,
      confirmPendingProposal: false,
      proposal: null,
    };
  }

  // 8. Alliance conversation (explicit signing establishes strategic alliance; casual mention discusses terms)
  if (asksAllianceTalk) {
    const wantsFormalSigning =
      /(توقيع|إعلان|اعلان|عقد|اتفاق|تأسيس)\s+(التحالف|تحالف|حلف)|أطلب التحالف الرسمي|نريد إعلان التحالف|نوقع تحالف/.test(
        lower,
      );
    if (wantsFormalSigning && !nation.atWar) {
      return {
        replyText: `رئيس ${nation.nameAr}: نرحب بإعلان التحالف الاستراتيجي وتوحيد التنسيق الدفاعي المشترك بين ${nation.nameAr} والعراق منذ هذه اللحظة.`,
        dealAccepted: false,
        transferAmount: 0,
        makeAllied: true,
        makePeace: false,
        confirmPendingProposal: false,
        proposal: null,
      };
    }
    return {
      replyText: nation.allied
        ? `رئيس ${nation.nameAr}: تحالفنا الاستراتيجي راسخ بالفعل يا سيادة القائد، وأي تنسيق جديد حول "${cleanMsg.slice(0, 42)}" مرحّب به في أي وقت.`
        : `رئيس ${nation.nameAr}: فكرة التعاون والتحالف مع العراق تستحق النقاش الجاد. ما هي شروطك أو البنود التي تقترحها لنبني عليها اتفاقاً واضحاً؟`,
      dealAccepted: false,
      transferAmount: 0,
      makeAllied: false,
      makePeace: false,
      confirmPendingProposal: false,
      proposal: null,
    };
  }

  // 9. General free-text dialogue directly referencing the user's message (Zero auto-deals)
  const topicSnippet = cleanMsg.length > 52 ? `${cleanMsg.slice(0, 52)}...` : cleanMsg;
  return {
    replyText: `رئيس ${nation.nameAr}: فهمت حديثك حول "${topicSnippet}". من جانبنا في ${nation.nameAr} نتابع هذا الملف باهتمام، أخبرني برأيك أو تفاصيل ما تقترحه لنتحاور بشأنه.`,
    dealAccepted: false,
    transferAmount: 0,
    makeAllied: false,
    makePeace: false,
    confirmPendingProposal: false,
    proposal: null,
  };
}
