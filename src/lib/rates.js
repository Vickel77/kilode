// ============================================================================
// EXCHANGE RATES (the strip at the very top of every page)
// ----------------------------------------------------------------------------
// Fetched from ExchangeRate-API's free, keyless feed, which updates once a
// day. These are mid-market rates: a reference, not the CBN's official rate or
// the street (parallel market) rate. The site checks the feed at most once an
// hour while it runs, so the strip follows the feed's daily update by itself.
//
// The feed's terms ask for a credit link, which the strip shows. If the feed
// cannot be reached, the strip is simply left out; it never shows made-up
// numbers.
// ============================================================================

const FEED = "https://open.er-api.com/v6/latest/USD";
export const RATES_SOURCE = { name: "ExchangeRate-API", url: "https://www.exchangerate-api.com" };

// Naira per one unit of each currency, in the order shown.
const PAIRS = ["USD", "GBP", "EUR"];

const FRESH_MS = 60 * 60_000; // check the feed at most once an hour
const RETRY_MS = 5 * 60_000; // after a failed check, try again in 5 minutes

let _rates = null;
let _until = 0;
let _lastGood = null;

export function getRates() {
  if (!_rates || Date.now() > _until) {
    _until = Date.now() + RETRY_MS;
    _rates = load().then((r) => {
      if (r) {
        _lastGood = r;
        _until = Date.now() + FRESH_MS;
      }
      return r || _lastGood;
    });
  }
  return _rates;
}

async function load() {
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(10_000) });
    const data = await res.json();
    const ngn = data?.rates?.NGN;
    if (data?.result !== "success" || !ngn) throw new Error("no naira rate in the feed");
    const pairs = PAIRS.filter((c) => data.rates[c]).map((code) => ({
      code,
      naira: Math.round(ngn / data.rates[code]).toLocaleString("en-GB"),
    }));
    const asOf = new Date(data.time_last_update_unix * 1000).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", timeZone: "Africa/Lagos",
    });
    return { pairs, asOf };
  } catch (err) {
    console.warn(`[rates] Exchange rates unavailable, hiding the strip (${err.message}).`);
    return null;
  }
}
