const KEY = 'shiguang-ui-prefs-v1';

export const defaultUiPrefs = () => ({
  guide: { status: null, textTouched: false, readDone: false, backupPrompted: false, selectionHintShown: false },
  sampleIds: []
});

export function loadUiPrefs() {
  const base = defaultUiPrefs();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    const guide = saved && typeof saved.guide === 'object' && saved.guide ? saved.guide : {};
    return {
      guide: {
        status: ['active', 'done', 'skipped'].includes(guide.status) ? guide.status : null,
        textTouched: guide.textTouched === true,
        readDone: guide.readDone === true,
        backupPrompted: guide.backupPrompted === true,
        selectionHintShown: guide.selectionHintShown === true
      },
      sampleIds: Array.isArray(saved?.sampleIds) ? saved.sampleIds.filter(id => typeof id === 'string') : []
    };
  } catch {
    return base;
  }
}

export function saveUiPrefs(prefs) {
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {}
}

// 仅用于旧数据的迁移识别：同时匹配标题、页面名和示例文案，不只看名称。
export function looksLikeSampleAlbum(album) {
  if (!album || album.title !== '日子里的小欢喜' || album.subtitle !== '好好吃饭，慢慢生活。') return false;
  const names = ['封面', '一桌烟火', '日常留白', '写给未来'];
  if (!Array.isArray(album.pages) || album.pages.length !== names.length) return false;
  if (!album.pages.every((p, i) => p && p.name === names[i] && Array.isArray(p.elements))) return false;
  const has = (pageIndex, value) => album.pages[pageIndex].elements.some(e => e.type === 'text' && typeof e.text === 'string' && e.text.includes(value));
  return has(0, '日常的切片 · 一本示例相册') && has(1, '示例文案 · 请替换为你的故事') && has(2, '示例文案，可替换');
}
