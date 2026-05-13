export function normalizePlate(plate: string): string {
  return plate.replace(/\s+/g, "").toUpperCase();
}

export function maskPlate(plate: string): string {
  const cleaned = normalizePlate(plate);

  const match = cleaned.match(/^(\d{2})([A-ZÇĞİÖŞÜ]+)(\d+)$/);

  if (!match) {
    return "Geçersiz format";
  }

  return `${match[1]} *** ${match[3]}`;
}

export function isValidTurkishPlate(plate: string): boolean {
  const cleaned = normalizePlate(plate);
  return /^(\d{2})([A-ZÇĞİÖŞÜ]+)(\d+)$/.test(cleaned);
}