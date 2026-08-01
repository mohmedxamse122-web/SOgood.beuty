/** In-app path helper — shows where things are, step by step */

export type HelperStepId =
  | 'welcome'
  | 'auth'
  | 'home'
  | 'visit'
  | 'buy'
  | 'account';

export type HelperStep = {
  id: HelperStepId;
  /** Optional route to open when this step starts */
  href?: string;
  titleKey:
    | 'helperWelcomeTitle'
    | 'helperAuthTitle'
    | 'helperHomeTitle'
    | 'helperVisitTitle'
    | 'helperBuyTitle'
    | 'helperAccountTitle';
  bodyKey:
    | 'helperWelcomeBody'
    | 'helperAuthBody'
    | 'helperHomeBody'
    | 'helperVisitBody'
    | 'helperBuyBody'
    | 'helperAccountBody';
  hintKey:
    | 'helperWelcomeHint'
    | 'helperAuthHint'
    | 'helperHomeHint'
    | 'helperVisitHint'
    | 'helperBuyHint'
    | 'helperAccountHint';
};

export const HELPER_STEPS: HelperStep[] = [
  {
    id: 'welcome',
    href: '/(tabs)/home',
    titleKey: 'helperWelcomeTitle',
    bodyKey: 'helperWelcomeBody',
    hintKey: 'helperWelcomeHint',
  },
  {
    id: 'auth',
    href: '/(tabs)/home',
    titleKey: 'helperAuthTitle',
    bodyKey: 'helperAuthBody',
    hintKey: 'helperAuthHint',
  },
  {
    id: 'home',
    href: '/(tabs)/home',
    titleKey: 'helperHomeTitle',
    bodyKey: 'helperHomeBody',
    hintKey: 'helperHomeHint',
  },
  {
    id: 'visit',
    href: '/(tabs)/desk',
    titleKey: 'helperVisitTitle',
    bodyKey: 'helperVisitBody',
    hintKey: 'helperVisitHint',
  },
  {
    id: 'buy',
    href: '/cart',
    titleKey: 'helperBuyTitle',
    bodyKey: 'helperBuyBody',
    hintKey: 'helperBuyHint',
  },
  {
    id: 'account',
    href: '/(tabs)/profile',
    titleKey: 'helperAccountTitle',
    bodyKey: 'helperAccountBody',
    hintKey: 'helperAccountHint',
  },
];
