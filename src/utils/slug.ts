/**
 * 헤딩 텍스트를 URL/HTML ID용 slug 문자열로 정규화합니다.
 * 한글, 영문, 숫자, 하이픈을 지원합니다.
 */
export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  return cleaned || 'heading';
}

/**
 * 문서 내 중복 헤딩이 있을 경우 -1, -2 접미사를 붙여 고유성을 보장하는 트래커입니다.
 */
export function createSlugTracker() {
  const counts = new Map<string, number>();

  return (text: string): string => {
    const base = slugify(text);
    const count = counts.get(base) || 0;
    counts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}
