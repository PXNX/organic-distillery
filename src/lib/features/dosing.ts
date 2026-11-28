/** Recipe amounts in the source material are written for four servings. */
export const BASE_SERVINGS = 4;

const NUMBER = '(\\d+(?:[.,]\\d+)?)';
const AMOUNT = new RegExp(`${NUMBER}(?:\\s*[–-]\\s*${NUMBER})?`);

const roundDrops = (value: number) => Math.max(1, Math.round(value));

const formatNumber = (value: number) => new Intl.NumberFormat('de-DE').format(value);

/**
 * Scales a drop amount such as "10–20 Tropfen" to `servings` people.
 * Non-numeric amounts (e.g. "Auffüllen") are returned untouched.
 */
export function scaleDrops(amount: string, servings: number): string {
	const match = amount.match(AMOUNT);
	if (!match) return amount;

	const factor = servings / BASE_SERVINGS;
	const first = roundDrops(Number(match[1]!.replace(',', '.')) * factor);
	const second =
		match[2] === undefined ? null : roundDrops(Number(match[2].replace(',', '.')) * factor);

	const scaled =
		second === null || second === first
			? formatNumber(first)
			: `${formatNumber(first)}–${formatNumber(second)}`;
	return amount.replace(AMOUNT, scaled);
}
