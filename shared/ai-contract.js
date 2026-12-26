const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const hex = value => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
const number = (value, min, max) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const textLength = value => Array.from(value).length;

export function validateLayout(result, request) {
  const fail = error => ({ ok: false, error });
  if (!object(request) || !Array.isArray(request.assets) || !['layout', 'layout_copy'].includes(request.mode)) return fail('布局请求无效');
  if (!object(request.notes) || typeof request.notes.facts !== 'string' || typeof request.notes.title !== 'string') return fail('文案信息无效');
  if (request.assets.some(asset => !object(asset) || typeof asset.assetId !== 'string' || !asset.assetId || !['photo', 'sticker'].includes(asset.kind) || !number(asset.width, 1, 20000) || !number(asset.height, 1, 20000) || !number(asset.aspect, .01, 100))) return fail('素材信息或尺寸无效');
  const assets = new Map(request.assets.map(asset => [asset.assetId, asset]));
  if (assets.size !== request.assets.length || assets.size < 1 || assets.size > 6) return fail('素材数量或标识无效');
  if (!object(result) || !object(result.page)) return fail('缺少 page 页面对象');
  const page = result.page;
  if (typeof page.name !== 'string' || !page.name.trim() || textLength(page.name.trim()) > 10 || !hex(page.background) || !Array.isArray(page.elements) || page.elements.length < 1 || page.elements.length > 10) return fail('页面名称、背景或元素数量无效');
  const used = new Set();
  const boxes = [];
  const elements = [];
  for (const item of page.elements) {
    if (!object(item) || !number(item.x, 40, 560) || !number(item.y, 40, 760) || !number(item.w, 10, 520) || !number(item.h, 10, 720) || !number(item.rotation, -180, 180)) return fail('元素位置或尺寸无效');
    const radians = item.rotation * Math.PI / 180;
    const width = Math.abs(item.w * Math.cos(radians)) + Math.abs(item.h * Math.sin(radians));
    const height = Math.abs(item.w * Math.sin(radians)) + Math.abs(item.h * Math.cos(radians));
    const box = { left: item.x + item.w / 2 - width / 2, right: item.x + item.w / 2 + width / 2, top: item.y + item.h / 2 - height / 2, bottom: item.y + item.h / 2 + height / 2, type: item.type };
    if (box.left < 40 - 1e-7 || box.right > 560 + 1e-7 || box.top < 40 - 1e-7 || box.bottom > 760 + 1e-7) return fail('旋转后的元素超出安全区域');
    if (boxes.some(other => {
      const overlap = box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top;
      if (!overlap) return false;
      if (box.type === 'text' || other.type === 'text') return true;
      if (box.type === 'photo' && other.type === 'photo') return true;
      if (box.type === 'sticker' && other.type === 'sticker') return true;
      return false;
    })) return fail('文字被遮挡，或照片、装饰之间重叠');
    const base = { type: item.type, x: item.x, y: item.y, w: item.w, h: item.h, rotation: item.rotation };
    if (item.type === 'text') {
      if (request.mode === 'layout') return fail('仅排版模式不能包含文字');
      if (typeof item.text !== 'string' || !item.text.trim() || item.text.length > 500 || /[\u0000-\u0009\u000b-\u001f\u007f]/.test(item.text) || !number(item.fontSize, 12, 48) || !['serif', 'sans', 'georgia'].includes(item.font) || !hex(item.color) || !['left', 'center', 'right'].includes(item.align)) return fail('文字内容或样式无效');
      if (!request.notes.facts.trim() && !/示例|请替换/.test(item.text) && item.text.trim() !== request.notes.title.trim()) return fail('没有事实依据时，文案必须标注为可替换示例');
      const capacity = Math.floor((item.w - 24) / (item.fontSize * 1.05));
      if (capacity < 1 || item.w < 40) return fail('文字框宽度不足');
      const lines = item.text.split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(Array.from(line).length / capacity)), 0);
      if (lines * item.fontSize * 1.7 * 1.2 > item.h || item.h < item.fontSize * 1.7 * 1.2) return fail('文字可能超出文字框');
      elements.push({ ...base, text: item.text, fontSize: item.fontSize, font: item.font, color: item.color.toLowerCase(), align: item.align });
    } else if (item.type === 'photo' || item.type === 'sticker') {
      const asset = assets.get(item.assetId);
      if (!asset || item.type !== asset.kind || used.has(item.assetId)) return fail('素材标识、类型或使用次数无效');
      if (item.type === 'sticker' && (item.w > 180 || item.h > 180)) return fail('装饰贴纸尺寸过大');
      const fit = item.fit ?? (item.type === 'sticker' ? 'contain' : 'cover');
      const posX = item.posX ?? 50, posY = item.posY ?? 50, border = item.border ?? (item.type === 'photo' ? 8 : 0), borderColor = item.borderColor ?? '#fffdf7';
      if (!['cover', 'contain'].includes(fit) || !number(posX, 0, 100) || !number(posY, 0, 100) || !number(border, 0, 20) || item.border !== undefined && border * 2 >= Math.min(item.w, item.h) || !hex(borderColor)) return fail('图片样式无效');
      used.add(item.assetId);
      elements.push({ ...base, assetId: item.assetId, fit, posX, posY, border, borderColor: borderColor.toLowerCase() });
    } else return fail('元素类型无效');
    boxes.push(box);
  }
  if (request.mode === 'layout_copy' && elements.filter(item => item.type === 'text').length < 2) return fail('文案模式需要标题和配文');
  if (used.size !== assets.size) return fail('必须且只能使用每个选中素材一次');
  return { ok: true, value: { name: page.name.trim(), background: page.background.toLowerCase(), elements } };
}
