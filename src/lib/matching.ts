import type { Confidence, Item, MatchResult } from '@/types';

const normalize = (value: string | null | undefined): string[] =>
  (value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word: string) => word.length > 2);

const overlap = (left: string[], right: string[]): string[] => {
  const rightSet = new Set(right);
  return [...new Set(left.filter((word: string) => rightSet.has(word)))];
};

const confidenceFor = (score: number): Confidence => {
  if (score >= 78) return 'High potential match';
  if (score >= 52) return 'Possible match';
  return 'Weak match';
};

export const scoreMatch = (lost: Item, found: Item): MatchResult => {
  const shared: string[] = [];
  const differences: string[] = [];
  let score = 0;

  if (lost.category.toLowerCase() === found.category.toLowerCase()) {
    score += 25;
    shared.push('category');
  } else {
    differences.push('category differs');
  }

  if (lost.color && found.color && lost.color.toLowerCase() === found.color.toLowerCase()) {
    score += 17;
    shared.push('color');
  } else if (lost.color && found.color) {
    differences.push('color is uncertain');
  }

  if (lost.brand && found.brand && lost.brand.toLowerCase() === found.brand.toLowerCase()) {
    score += 16;
    shared.push('brand');
  }

  const words = overlap(
    normalize(`${lost.title} ${lost.description}`),
    normalize(`${found.title} ${found.description}`),
  );
  const meaningfulWords = words.filter((word: string) => !['item', 'found', 'lost', 'near', 'with'].includes(word));
  score += Math.min(22, meaningfulWords.length * 5.5);
  meaningfulWords.slice(0, 3).forEach((word: string) => shared.push(word));

  if (lost.location.toLowerCase().split(' · ')[0] === found.location.toLowerCase().split(' · ')[0]) {
    score += 12;
    shared.push('location');
  } else {
    differences.push('different area');
  }

  if (lost.event_date === found.event_date) {
    score += 8;
    shared.push('same day');
  } else {
    differences.push('different date');
  }

  const roundedScore = Math.min(98, Math.round(score));
  const confidence = confidenceFor(roundedScore);
  const evidence = shared.filter((value: string) => ['category', 'color', 'brand', 'location', 'same day'].includes(value));
  const explanation = evidence.length > 0
    ? `The reports align on ${evidence.join(', ')}${meaningfulWords.length ? `, with shared description clues like ${meaningfulWords.slice(0, 2).join(' and ')}` : ''}. Image similarity was not evaluated.`
    : 'The reports share a few general clues, but need human verification. Image similarity was not evaluated.';

  return {
    id: `${lost.id}-${found.id}`,
    lost_item_id: lost.id,
    found_item_id: found.id,
    score: roundedScore,
    confidence_category: confidence,
    explanation,
    shared_attributes: [...new Set(shared)].slice(0, 7),
    differences: differences.slice(0, 3),
    status: 'new',
    created_at: new Date().toISOString(),
    lostItem: lost,
    foundItem: found,
  };
};

export const discoverMatches = (items: Item[], lostItem?: Item): MatchResult[] => {
  const lostReports = lostItem ? [lostItem] : items.filter((item: Item) => item.item_type === 'lost');
  const foundReports = items.filter((item: Item) => item.item_type === 'found');

  return lostReports
    .flatMap((lost: Item) => foundReports.map((found: Item) => scoreMatch(lost, found)))
    .filter((match: MatchResult) => match.score >= 35)
    .sort((a: MatchResult, b: MatchResult) => b.score - a.score);
};
