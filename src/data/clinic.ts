/** Clinic visit desk — doctor details without publishing a personal name */

export type VisitSource = 'tiktok' | 'instagram' | 'facebook' | 'youtube' | 'friend' | 'other';

export type HelpNeed = 'face' | 'hair' | 'hairline' | 'other';

export type VisitIntake = {
  source: VisitSource;
  name: string;
  /** E.164 Somalia number (+252…) so the desk can call back */
  phone?: string;
  need: HelpNeed;
  problem: string;
};

export type VisitTicket = {
  code: string;
  free: boolean;
  createdAt: string;
  intake: VisitIntake;
  /** How many people are ahead in line when ticket was issued */
  waitingAhead: number;
  /** Queue position (1 = next) */
  position: number;
};

/** Live desk board for today’s afternoon session (no doctor personal name) */
export const CLINIC_TODAY = {
  title: 'Beauty clinic desk',
  session: 'Afternoon',
  arrives: '14:00',
  leaves: '18:00',
  /** Typical patients seen per day */
  customersPerDay: 22,
  /** People currently waiting (demo live number) */
  waitingNow: 4,
  examFocus: 'Skin & hair concerns — calm check, clear advice',
  room: 'Counter · Desk 1',
} as const;

export const VISIT_SOURCES: {
  id: VisitSource;
  labelSo: string;
  labelEn: string;
  labelFr: string;
  labelAr: string;
}[] = [
  { id: 'tiktok', labelSo: 'TikTok', labelEn: 'TikTok', labelFr: 'TikTok', labelAr: 'تيك توك' },
  {
    id: 'instagram',
    labelSo: 'Instagram',
    labelEn: 'Instagram',
    labelFr: 'Instagram',
    labelAr: 'إنستغرام',
  },
  {
    id: 'facebook',
    labelSo: 'Facebook',
    labelEn: 'Facebook',
    labelFr: 'Facebook',
    labelAr: 'فيسبوك',
  },
  { id: 'youtube', labelSo: 'YouTube', labelEn: 'YouTube', labelFr: 'YouTube', labelAr: 'يوتيوب' },
  {
    id: 'friend',
    labelSo: 'Saaxiib / qoys',
    labelEn: 'Friend / family',
    labelFr: 'Ami / famille',
    labelAr: 'صديق / عائلة',
  },
  { id: 'other', labelSo: 'Wax kale', labelEn: 'Other', labelFr: 'Autre', labelAr: 'أخرى' },
];

export const HELP_NEEDS: {
  id: HelpNeed;
  labelSo: string;
  labelEn: string;
  labelFr: string;
  labelAr: string;
}[] = [
  {
    id: 'face',
    labelSo: 'Maqaarka / wajiga',
    labelEn: 'Face / skin',
    labelFr: 'Visage / peau',
    labelAr: 'الوجه / البشرة',
  },
  { id: 'hair', labelSo: 'Timaha', labelEn: 'Hair', labelFr: 'Cheveux', labelAr: 'الشعر' },
  {
    id: 'hairline',
    labelSo: 'Xariiqda timaha',
    labelEn: 'Hairline',
    labelFr: 'Ligne des cheveux',
    labelAr: 'خط الشعر',
  },
  {
    id: 'other',
    labelSo: 'Wax kale',
    labelEn: 'Something else',
    labelFr: 'Autre chose',
    labelAr: 'شيء آخر',
  },
];

export function labelForSource(id: VisitSource, lang: string) {
  const row = VISIT_SOURCES.find((s) => s.id === id);
  if (!row) return id;
  if (lang === 'so') return row.labelSo;
  if (lang === 'fr') return row.labelFr;
  if (lang === 'ar') return row.labelAr;
  return row.labelEn;
}

export function labelForNeed(id: HelpNeed, lang: string) {
  const row = HELP_NEEDS.find((n) => n.id === id);
  if (!row) return id;
  if (lang === 'so') return row.labelSo;
  if (lang === 'fr') return row.labelFr;
  if (lang === 'ar') return row.labelAr;
  return row.labelEn;
}

export function makeTicketCode() {
  return `SG-${100 + Math.floor(Math.random() * 900)}`;
}
