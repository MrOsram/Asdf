const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function faDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}
