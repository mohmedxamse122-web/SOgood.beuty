import type { HelpNeed } from './clinic';
import type { Lang } from '../i18n/dictionaries';

type Tip = Record<Lang, string>;

export type ConcernGuide = {
  need: HelpNeed;
  title: Tip;
  tips: Tip[];
  shelf: Tip;
};

/** Calm desk → shelf guidance (works even when catalog is empty) */
export const CONCERN_GUIDES: Record<HelpNeed, ConcernGuide> = {
  face: {
    need: 'face',
    title: {
      so: 'Wajiga · tallaabooyin deggan',
      en: 'Face · a calm start',
      fr: 'Visage · un départ calme',
      ar: 'الوجه · بداية هادئة',
    },
    tips: [
      {
        so: 'Maya biyo kulul — biyo diiran oo nadiif ah.',
        en: 'Skip hot water — lukewarm rinse only.',
        fr: 'Évitez l’eau chaude — tiède seulement.',
        ar: 'تجنّب الماء الساخن — فاتر فقط.',
      },
      {
        so: 'Hal cream cusub isku day — sug 5–7 maalmood.',
        en: 'Try one new cream at a time — wait 5–7 days.',
        fr: 'Un nouveau soin à la fois — attendez 5–7 jours.',
        ar: 'جرّب كريمًا واحدًا — انتظر ٥–٧ أيام.',
      },
      {
        so: 'Qor waxa aad dareemayso — miiska wuu maqlaa.',
        en: 'Note what you feel — the desk listens.',
        fr: 'Notez ce que vous sentez — le comptoir écoute.',
        ar: 'دوّن ما تشعر به — المكتب يستمع.',
      },
    ],
    shelf: {
      so: 'Marka khaanadaha furmaan: raadi nadiifinta jilicsan + moisturizer fudud.',
      en: 'When shelves open: look for a gentle cleanse + light moisturizer.',
      fr: 'Quand les rayons ouvrent : nettoyage doux + hydratant léger.',
      ar: 'عند فتح الرفوف: تنظيف لطيف + مرطب خفيف.',
    },
  },
  hair: {
    need: 'hair',
    title: {
      so: 'Timaha · daryeel deggan',
      en: 'Hair · quiet care',
      fr: 'Cheveux · soin calme',
      ar: 'الشعر · عناية هادئة',
    },
    tips: [
      {
        so: 'Ha ku qasbin timaha qoyan — ka fogee xargaha adag.',
        en: 'Don’t force wet hair — ease out tangles gently.',
        fr: 'Ne forcez pas les cheveux mouillés — démêlez doucement.',
        ar: 'لا تجبر الشعر المبلل — فكّ بلطف.',
      },
      {
        so: 'Saliid yar oo ku filan — buuxin maaha.',
        en: 'A little oil goes far — not a heavy coat.',
        fr: 'Un peu d’huile suffit — pas trop.',
        ar: 'قليل من الزيت يكفي — ليس طبقة ثقيلة.',
      },
      {
        so: 'Sawirka timahaaga keen miiska — waxay caawisaa.',
        en: 'Bring a photo of your hair — it helps the desk.',
        fr: 'Apportez une photo — ça aide le comptoir.',
        ar: 'أحضر صورة لشعرك — تساعد المكتب.',
      },
    ],
    shelf: {
      so: 'Marka alaabtu timaado: shampoo jilicsan + mask toddobaadkiiba.',
      en: 'When products land: gentle shampoo + weekly mask.',
      fr: 'Quand les produits arrivent : shampooing doux + masque hebdo.',
      ar: 'عند وصول المنتجات: شامبو لطيف + ماسك أسبوعي.',
    },
  },
  hairline: {
    need: 'hairline',
    title: {
      so: 'Xariiqda timaha · taxadar',
      en: 'Hairline · gentle focus',
      fr: 'Ligne des cheveux · douceur',
      ar: 'خط الشعر · تركيز لطيف',
    },
    tips: [
      {
        so: 'Ha jiidin xariiqda — farsamada jilicsan.',
        en: 'Don’t pull the hairline — soft styles only.',
        fr: 'Ne tirez pas la ligne — coiffures douces.',
        ar: 'لا تشدّ خط الشعر — تسريحات لطيفة.',
      },
      {
        so: 'Masaajid fudud 1 daqiiqo — maalin kasta.',
        en: 'Light massage 1 minute — daily if you can.',
        fr: 'Massage léger 1 minute — chaque jour si possible.',
        ar: 'تدليك خفيف دقيقة — يوميًا إن أمكن.',
      },
      {
        so: 'Miiska wuxuu eegaa — ma jiro cadaadis.',
        en: 'The desk looks with you — no pressure.',
        fr: 'Le comptoir regarde avec vous — sans pression.',
        ar: 'المكتب ينظر معك — بلا ضغط.',
      },
    ],
    shelf: {
      so: 'Marka khaanadaha diyaar yihiin: serum xariiq + sun care fudud.',
      en: 'When shelves are ready: hairline serum + light sun care.',
      fr: 'Quand les rayons sont prêts : sérum ligne + soin soleil léger.',
      ar: 'عند جاهزية الرفوف: سيروم خط الشعر + وقاية شمس خفيفة.',
    },
  },
  other: {
    need: 'other',
    title: {
      so: 'Wax kale · waan ku dhageysanaynaa',
      en: 'Something else · we’re listening',
      fr: 'Autre chose · on écoute',
      ar: 'شيء آخر · نحن نستمع',
    },
    tips: [
      {
        so: 'Qor si cad — xitaa haddii ay yar tahay.',
        en: 'Write it plainly — even if it feels small.',
        fr: 'Écrivez simplement — même si c’est petit.',
        ar: 'اكتبها بوضوح — حتى لو بدت بسيطة.',
      },
      {
        so: 'Keen liis dawooyinka aad isticmaasho haddii aad haysato.',
        en: 'Bring a short list of products you already use.',
        fr: 'Apportez une courte liste de vos soins actuels.',
        ar: 'أحضر قائمة قصيرة بمنتجاتك الحالية.',
      },
      {
        so: 'Galitaanka waa bilaash — wadahadal deggan.',
        en: 'The visit is free — a calm conversation.',
        fr: 'La visite est gratuite — une conversation calme.',
        ar: 'الزيارة مجانية — حديث هادئ.',
      },
    ],
    shelf: {
      so: 'Marka dukaanku furmo: waxaan kuu tilmaami doonaa wax ku habboon.',
      en: 'When the shop opens: we’ll point you to what fits.',
      fr: 'Quand la boutique ouvre : on vous orientera.',
      ar: 'عند فتح المتجر: سنوجّهك لما يناسبك.',
    },
  },
};

export function guideFor(need: HelpNeed) {
  return CONCERN_GUIDES[need] ?? CONCERN_GUIDES.other;
}

export function tipText(tip: Tip, lang: Lang) {
  return tip[lang] || tip.en;
}
