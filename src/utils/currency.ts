import type { Currency, ExchangeRate, Language } from '../../shared/types.ts';

export function getCurrencyDecimals(currency: Currency): 2 | 3 {
  return currency === 'TND' ? 3 : 2;
}

export function getMinorFactor(currency: Currency): number {
  return currency === 'TND' ? 1000 : 100;
}

export function convertMinor(
  amountMinor: number,
  fromCurrency: Currency,
  toCurrency: Currency,
  rates: ExchangeRate[]
): number {
  if (fromCurrency === toCurrency) return amountMinor;
  const fromRate = rates.find((r) => r.currencyCode === fromCurrency)?.rateFromEur ?? 1;
  const toRate = rates.find((r) => r.currencyCode === toCurrency)?.rateFromEur ?? 1;
  const amountInEur = amountMinor / getMinorFactor(fromCurrency) / fromRate;
  return Math.round(amountInEur * toRate * getMinorFactor(toCurrency));
}

export function formatPrice(amountMinor: number, currency: Currency, language: Language): string {
  const decimals = getCurrencyDecimals(currency);
  const major = amountMinor / getMinorFactor(currency);
  const locale = language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-CA' : 'fr-FR';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(major);
  } catch {
    return `${major.toFixed(decimals)} ${currency}`;
  }
}
