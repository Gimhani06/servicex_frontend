const STORAGE_KEY = 'servicex_user_index_v1';

export function getDisplayUserLabel(
  userId?: string | null,
  explicitName?: string | null,
  prefix = 'User'
): string {
  const trimmedName = explicitName?.trim();
  if (trimmedName) return trimmedName;

  const cleanId = userId?.trim();
  if (!cleanId) return prefix;

  let map: Record<string, number> = {};
  try {
    map = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Record<string, number>;
  } catch {
    map = {};
  }

  if (map[cleanId] === undefined) {
    const nextIndex = Object.values(map).reduce((max, n) => (n > max ? n : max), 0) + 1;
    map[cleanId] = nextIndex;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors
    }
  }

  return `${prefix} ${map[cleanId]}`;
}

export function formatShortDebugId(userId?: string | null): string {
  const cleanId = userId?.trim() || '';
  if (!cleanId) return 'N/A';
  return cleanId.length <= 8 ? cleanId : `${cleanId.slice(0, 8)}...`;
}