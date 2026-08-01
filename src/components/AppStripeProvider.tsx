import { ReactElement, ReactNode } from 'react';
import { StripeProvider } from '@stripe/stripe-react-native';
import { PAYMENTS, isStripeConfigured } from '../lib/config';

/** Wraps the app when a publishable key is present. No-ops visually in Demo. */
export function AppStripeProvider({ children }: { children: ReactNode }) {
  if (!isStripeConfigured) {
    return <>{children}</>;
  }
  return (
    <StripeProvider
      publishableKey={PAYMENTS.stripePublishableKey}
      merchantIdentifier="merchant.com.sogood.beauty"
      urlScheme="sogood"
    >
      {children as ReactElement}
    </StripeProvider>
  );
}
