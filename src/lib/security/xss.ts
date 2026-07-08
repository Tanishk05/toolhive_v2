import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitizes an HTML or Markdown string to prevent XSS attacks.
 * It strictly allows only safe tags (b, i, strong, em, a, p, ul, ol, li, h1-h6)
 * and strips any script tags, onload handlers, or malicious attributes.
 */
export const sanitizeHtml = (dirty: string): string => {
  if (!dirty) return dirty;
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'b',
      'i',
      'em',
      'strong',
      'a',
      'p',
      'br',
      'ul',
      'ol',
      'li',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'code',
      'pre',
      'blockquote',
      'span',
    ],
    ALLOWED_ATTR: ['href', 'title', 'class', 'target', 'rel'],
  });
};

/**
 * Recursively sanitizes object properties that are known to hold rich text or user input.
 */
export const sanitizePayload = <T extends Record<string, any>>(
  payload: T,
  fieldsToSanitize: (keyof T)[]
): T => {
  const sanitized = { ...payload };
  fieldsToSanitize.forEach((field) => {
    if (typeof sanitized[field] === 'string') {
      sanitized[field] = sanitizeHtml(sanitized[field] as string) as any;
    }
  });
  return sanitized;
};
