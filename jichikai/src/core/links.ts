/** リンクにしてよい URL か（http(s) かサイト内のパスだけ）。 */
const SAFE_HREF = /^(?:https?:\/\/|\/(?![\/\\]))/i;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

export const cleanHref = (value: string): string => String(value || "").replace(/[\t\n\r]/g, "").trim();

export const isSafeHref = (value: string): boolean => {
  const text = cleanHref(value);
  return !CONTROL_CHARS.test(text) && SAFE_HREF.test(text);
};

export const safeHref = (value: string): string => (isSafeHref(value) ? cleanHref(value) : "#");
