import { CHARACTERS, Character } from '../../../shared/components/character-icons.data';

const ALL_CHARACTERS: Character[] = CHARACTERS.flatMap((p) => [p.male, p.female]);
const CHAR_MAP = new Map(ALL_CHARACTERS.map((c) => [c.id, c]));

export function resolveAvatar(avatarUrl: string | null): { image: string } | null {
  if (!avatarUrl) return null;
  if (avatarUrl.startsWith('char:')) {
    const char = CHAR_MAP.get(avatarUrl.slice(5));
    return char ? { image: char.image } : null;
  }
  if (avatarUrl.startsWith('data:image')) {
    return { image: avatarUrl };
  }
  return null;
}
