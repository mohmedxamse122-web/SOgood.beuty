import { CLINIC_TODAY } from '../data/clinic';

export type DeskStatus = {
  isOpen: boolean;
  /** Soft “live” waiting count for the desk board */
  waitingNow: number;
  labelKey: 'deskOpen' | 'deskClosed' | 'deskSoon';
  /** Minutes until open (if closed before) or until close (if open) */
  minutesUntil: number;
  arrives: string;
  leaves: string;
  session: string;
  room: string;
};

function parseHour(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

/** Afternoon desk window — makes the app feel like a real counter, not a catalog */
export function getDeskStatus(now = new Date()): DeskStatus {
  const mins = now.getHours() * 60 + now.getMinutes();
  const open = parseHour(CLINIC_TODAY.arrives);
  const close = parseHour(CLINIC_TODAY.leaves);

  // Gentle live pulse from clock (no server needed)
  const pulse = (now.getMinutes() % 5) - 2;
  const waitingNow = Math.max(0, CLINIC_TODAY.waitingNow + pulse);

  if (mins >= open && mins < close) {
    return {
      isOpen: true,
      waitingNow,
      labelKey: 'deskOpen',
      minutesUntil: close - mins,
      arrives: CLINIC_TODAY.arrives,
      leaves: CLINIC_TODAY.leaves,
      session: CLINIC_TODAY.session,
      room: CLINIC_TODAY.room,
    };
  }

  if (mins < open) {
    return {
      isOpen: false,
      waitingNow,
      labelKey: 'deskSoon',
      minutesUntil: open - mins,
      arrives: CLINIC_TODAY.arrives,
      leaves: CLINIC_TODAY.leaves,
      session: CLINIC_TODAY.session,
      room: CLINIC_TODAY.room,
    };
  }

  return {
    isOpen: false,
    waitingNow: 0,
    labelKey: 'deskClosed',
    minutesUntil: open + 24 * 60 - mins,
    arrives: CLINIC_TODAY.arrives,
    leaves: CLINIC_TODAY.leaves,
    session: CLINIC_TODAY.session,
    room: CLINIC_TODAY.room,
  };
}

export function formatMinutes(mins: number) {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}
