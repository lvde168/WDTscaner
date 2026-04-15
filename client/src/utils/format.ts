import type { CarrierCounts, StatsSummary } from '@shared/types';

export function getOrderTargetTotal(input: {
  stockPieces: number | null;
  forecastPieces: number | null;
}) {
  if (typeof input.stockPieces === 'number' && input.stockPieces > 0) {
    return input.stockPieces;
  }

  if (typeof input.forecastPieces === 'number' && input.forecastPieces > 0) {
    return input.forecastPieces;
  }

  return 0;
}

export function formatShortDate(value: string): string {
  const date = new Date(value);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export function compactCarrierCounts(counts: CarrierCounts) {
  return [
    { label: 'F', value: counts.FedEx },
    { label: 'U', value: counts.UPS },
    { label: 'P', value: counts.USPS },
  ].filter((item) => item.value > 0);
}

export function expandedCarrierCounts(stats: StatsSummary) {
  return [
    { label: 'FedEx', value: stats.carrierCounts.FedEx },
    { label: 'UPS', value: stats.carrierCounts.UPS },
    { label: 'USPS', value: stats.carrierCounts.USPS },
  ];
}
