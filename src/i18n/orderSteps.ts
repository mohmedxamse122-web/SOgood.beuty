import type { Dict } from './dictionaries';
import { ORDER_STEPS } from '../theme';
import { normalizeStatus } from '../lib/orders';

/** Map stored order status → translated label */
export function translateOrderStep(step: string, t: Dict): string {
  switch (normalizeStatus(step)) {
    case 'Pending':
    case 'Order Received':
      return t.stepPending;
    case 'Confirmed':
      return t.stepConfirmed;
    case 'Processing':
    case 'Preparing':
      return t.stepProcessing;
    case 'Shipped':
      return t.stepShipped;
    case 'Out for Delivery':
      return t.stepOutForDelivery;
    case 'Delivered':
      return t.stepDelivered;
    case 'Cancelled':
      return t.stepCancelled;
    case 'Refunded':
      return t.stepRefunded;
    default:
      return step;
  }
}

export function translatedOrderSteps(t: Dict): string[] {
  return ORDER_STEPS.map((s) => translateOrderStep(s, t));
}
