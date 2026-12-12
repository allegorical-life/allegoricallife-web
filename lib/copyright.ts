/** "2026" in the first year, then "2026 – 2027", "2026 – 2028", and so on. */
export function copyrightYears(startYear: number, currentYear: number): string {
  return currentYear > startYear ? `${startYear} – ${currentYear}` : String(startYear);
}
