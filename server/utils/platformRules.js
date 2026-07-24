/**
 * Platform metadata shared by the Post model and validation logic.
 *
 * NOTE: The client keeps an equivalent copy in
 * client/src/utils/platformRules.js so the UI can show live counts without
 * a round trip. Keep the two in sync — the server copy is the source of
 * truth for what's actually enforced.
 */
export const PLATFORMS = ['instagram', 'facebook', 'linkedin', 'x', 'threads'];

export const PLATFORM_RULES = {
  instagram: { label: 'Instagram', maxChars: 2200, maxHashtags: 30 },
  facebook: { label: 'Facebook', maxChars: 63206, maxHashtags: null },
  linkedin: { label: 'LinkedIn', maxChars: 3000, maxHashtags: null },
  x: { label: 'X (Twitter)', maxChars: 280, maxHashtags: null },
  threads: { label: 'Threads', maxChars: 500, maxHashtags: null },
};

export const POST_STATUSES = ['draft', 'scheduled', 'published'];

/**
 * Validates a post's shared content against every selected platform's
 * rules. Returns { valid, errors } where errors is keyed by platform.
 */
export function validatePostForPlatforms({ content, platforms }) {
  const errors = {};

  if (!platforms || platforms.length === 0) {
    errors._general = 'Select at least one platform';
  }

  if (!content || !content.trim()) {
    errors._general = errors._general || 'Post content cannot be empty';
  }

  (platforms || []).forEach((platform) => {
    const rule = PLATFORM_RULES[platform];
    if (!rule) {
      errors[platform] = 'Unknown platform';
      return;
    }
    if ((content || '').length > rule.maxChars) {
      errors[platform] = `Exceeds ${rule.label}'s ${rule.maxChars}-character limit`;
    }
    if (rule.maxHashtags) {
      const hashtagCount = ((content || '').match(/#\w+/g) || []).length;
      if (hashtagCount > rule.maxHashtags) {
        errors[platform] = `Exceeds ${rule.label}'s ${rule.maxHashtags}-hashtag limit`;
      }
    }
  });

  return { valid: Object.keys(errors).length === 0, errors };
}
