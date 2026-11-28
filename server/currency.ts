import type { Currency, ExchangeRate } from '../shared/types.ts';

export function getCurrencyDecimals(currency: Currency): 2 | 3 {
  return currency === 'TND' ? 3 : 2;
}

export function getMinorFactor(currency: Currency): number {
  return currency === 'TND' ? 1000 : 100;
}

export function convertMinorAmount(
  amountMinor: number,
  fromCurrency: Currency,
  toCurrency: Currency,
  rates: ExchangeRate[]
): number {
  if (fromCurrency === toCurrency) {
    return amountMinor;
  }
  const fromRate = rates.find((r) => r.currencyCode === fromCurrency)?.rateFromEur ?? 1;
  const toRate = rates.find((r) => r.currencyCode === toCurrency)?.rateFromEur ?? 1;

  const fromFactor = getMinorFactor(fromCurrency);
  const toFactor = getMinorFactor(toCurrency);

  // Convert from source minor units -> EUR major -> target minor units with single rounding step
  const amountInEur = amountMinor / fromFactor / fromRate;
  const convertedMajor = amountInEur * toRate;
  return Math.round(convertedMajor * toFactor);
}

export function formatMinorCurrency(amountMinor: number, currency: Currency, locale = 'fr-FR'): string {
  const decimals = getCurrencyDecimals(currency);
  const major = amountMinor / getMinorFactor(currency);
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

export async function fetchLiveExchangeRatesFromEur(): Promise<Partial<Record<Currency, number>> | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://open.er-api.com/v6/latest/EUR', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };
    if (data.result !== 'success' || !data.rates) return null;
    const cad = Number(data.rates.CAD);
    const tnd = Number(data.rates.TND);
    const usd = Number(data.rates.USD);
    if (!Number.isFinite(cad) || !Number.isFinite(tnd) || !Number.isFinite(usd)) {
      return null;
    }
    return {
      EUR: 1,
      CAD: Number(cad.toFixed(4)),
      TND: Number(tnd.toFixed(4)),
      USD: Number(usd.toFixed(4)),
    };
  } catch {
    return null;
  }
}
