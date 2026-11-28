// Small formatting helpers shared by every view: money, discount maths and check times.
// The discount is always computed from the two prices on the deal, never stored, so the
// percentage a shopper sees can never disagree with the prices beside it.

export const usd = (n) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (deal) => Math.round((1 - deal.price / deal.was) * 100);

export const saved = (deal) => deal.was - deal.price;

// "Checked Sat 28 Nov 2026, 01:14 UTC" — the time the price was read, in the open.
export const checkedWhen = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }) + ' UTC';

// Verdict levels, best first: a recorded low, a deep confirmed cut, a real but modest cut.
export const verdictRank = { low: 0, strong: 1, fair: 2 };
export const verdictLabel = {
  low: 'Lowest seen',
  strong: 'Real deal',
  fair: 'Fair price',
};
