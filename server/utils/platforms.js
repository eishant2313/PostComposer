/**
 * Canonical list of supported platforms and their content rules.
 * Mirrored on the client (client/src/utils/platforms.js) for live validation
 * — this server copy is the source of truth enforced on every write, since
 * client-side checks alone can always be bypassed.
 */
export const PLATFORMS = ['instagram', 'facebook', 'linkedin', 'x', 'threads'];

export const PLATFORM_RULES = {
  instagram: { label: 'Instagram', charLimit: 2200, requiresMedia: true, maxMedia: 10 },
  facebook: { label: 'Facebook', charLimit: 63206, requiresMedia: false, maxMedia: 10 },
  linkedin: { label: 'LinkedIn', charLimit: 3000, requiresMedia: false, maxMedia: 9 },
  x: { label: 'X (Twitter)', charLimit: 280, requiresMedia: false, maxMedia: 4 },
  threads: { label: 'Threads', charLimit: 500, requiresMedia: false, maxMedia: 10 },
};

/**
 * Validates one platform variant's content against that platform's rules.
 * Returns a list of human-readable error messages (empty = valid).
 */
export function validateVariant(variant) {
  const rules = PLATFORM_RULES[variant.platform];
  const errors = [];

  if (!rules) {
    errors.push(`Unsupported platform: ${variant.platform}`);
    return errors;
  }

  const content = (variant.content || '').trim();
  if (!content && (!variant.mediaUrls || variant.mediaUrls.length === 0)) {
    errors.push(`${rules.label}: content or media is required`);
  }

  if (content.length > rules.charLimit) {
    errors.push(
      `${rules.label}: content exceeds ${rules.charLimit} character limit (${content.length})`
    );
  }

  if (rules.requiresMedia && (!variant.mediaUrls || variant.mediaUrls.length === 0)) {
    errors.push(`${rules.label}: at least one media item is required`);
  }

  if (variant.mediaUrls && variant.mediaUrls.length > rules.maxMedia) {
    errors.push(`${rules.label}: maximum ${rules.maxMedia} media items allowed`);
  }

  return errors;
}
