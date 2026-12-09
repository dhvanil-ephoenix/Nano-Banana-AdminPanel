export function normalizeTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>();

  return tags
    .map((tag) => normalizeTag(tag))
    .filter((tag) => {
      if (!tag || seen.has(tag)) {
        return false;
      }

      seen.add(tag);
      return true;
    });
}

export function processTagsInput(input: string, existingTags: string[]): string[] {
  const trimmed = input.trim();
  if (!trimmed) return [];

  const commaSeparated = trimmed.replace(/#/g, ',');
  const tagsToAdd = commaSeparated
    .split(',')
    .map((tag) => normalizeTag(tag))
    .filter(Boolean);

  if (tagsToAdd.length === 0) return [];

  const existingTagSet = new Set(normalizeTags(existingTags));
  const addedInBatch = new Set<string>();

  return tagsToAdd.filter((tag) => {
    if (existingTagSet.has(tag) || addedInBatch.has(tag)) {
      return false;
    }

    addedInBatch.add(tag);
    return true;
  });
}
