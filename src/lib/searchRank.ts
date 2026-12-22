const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .trim();

function wordScore(word: string, candidate: string) {
  if (word === candidate) return 10;
  if (candidate.startsWith(word)) return 8;
  if (candidate.includes(word)) return 6;
  if (word.length < 4 || candidate.length < word.length) return 0;
  let cursor = 0;
  for (const letter of candidate) if (letter === word[cursor]) cursor++;
  return cursor === word.length && candidate.length - word.length <= 5 ? 3 : 0;
}

export function rankEntries<T>(
  query: string,
  entries: readonly T[],
  getText: (item: T) => [string, string],
) {
  const term = normalize(query);
  if (!term) return [...entries];
  const words = term.split(/\s+/);
  return entries
    .map((item) => {
      const [title, body] = getText(item).map(normalize);
      const titles = title.split(/\s+/);
      const bodyWords = body.split(/\s+/);
      const scores = words.map((word) =>
        Math.max(
          0,
          ...titles.map((candidate) => wordScore(word, candidate) * 3),
          ...bodyWords.map((candidate) => wordScore(word, candidate)),
        ),
      );
      const boost = title === term ? 100 : title.includes(term) ? 45 : 0;
      return {
        item,
        score: scores.every(Boolean)
          ? scores.reduce((a, b) => a + b, boost)
          : 0,
      };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.item);
}
