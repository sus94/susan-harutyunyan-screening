// "$1,234.50" -> 123450 (integer cents, so money comparisons are exact)
export const toCents = (text) => Math.round(Number(text.replace(/[^0-9.-]/g, "")) * 100);

export const PRICE_FORMAT = /^\$\d{1,3}(,\d{3})*\.\d{2}$/;
