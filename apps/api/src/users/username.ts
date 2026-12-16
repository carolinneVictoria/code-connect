/** Gera um handle `[a-z0-9._]` (máx. 20) a partir do nome; `attempt` > 0 acrescenta sufixo numérico. */
export function slugifyUsername(name: string, attempt = 0): string {
  const base =
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '.')
      .replace(/[^a-z0-9._]/g, '')
      .replace(/\.{2,}/g, '.')
      .replace(/^[._]+|[._]+$/g, '')
      .slice(0, 16) || 'user';
  return attempt === 0 ? base : `${base}${attempt + 1}`;
}
