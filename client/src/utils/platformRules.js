import { FaInstagram, FaFacebook, FaLinkedin, FaXTwitter, FaThreads } from 'react-icons/fa6';

/**
 * NOTE: Character limits here MUST stay in sync with
 * server/utils/platformRules.js — the server is the source of truth for
 * what's actually enforced; this copy lets the Composer show live counts
 * without a network round trip on every keystroke.
 */
export const PLATFORM_RULES = {
  instagram: {
    key: 'instagram',
    label: 'Instagram',
    icon: FaInstagram,
    colorClass: 'text-platform-instagram',
    bgClass: 'bg-platform-instagram',
    hex: '#E1306C',
    maxChars: 2200,
    maxHashtags: 30,
  },
  facebook: {
    key: 'facebook',
    label: 'Facebook',
    icon: FaFacebook,
    colorClass: 'text-platform-facebook',
    bgClass: 'bg-platform-facebook',
    hex: '#1877F2',
    maxChars: 63206,
    maxHashtags: null,
  },
  linkedin: {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: FaLinkedin,
    colorClass: 'text-platform-linkedin',
    bgClass: 'bg-platform-linkedin',
    hex: '#0A66C2',
    maxChars: 3000,
    maxHashtags: null,
  },
  x: {
    key: 'x',
    label: 'X (Twitter)',
    icon: FaXTwitter,
    colorClass: 'text-platform-x',
    bgClass: 'bg-platform-x',
    hex: '#0F1419',
    maxChars: 280,
    maxHashtags: null,
  },
  threads: {
    key: 'threads',
    label: 'Threads',
    icon: FaThreads,
    colorClass: 'text-platform-threads',
    bgClass: 'bg-platform-threads',
    hex: '#4A4A4A', // pure black is illegible as a chart segment against a white background
    maxChars: 500,
    maxHashtags: null,
  },
};

export const ALL_PLATFORMS = Object.values(PLATFORM_RULES);
export const PLATFORM_KEYS = Object.keys(PLATFORM_RULES);

export const POST_STATUSES = Object.freeze({
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  PUBLISHED: 'published',
});

/**
 * Validates shared post content against every selected platform's rules.
 * Mirrors server/utils/platformRules.js#validatePostForPlatforms so the
 * Composer can show inline errors before hitting the API.
 */
export function validatePostForPlatforms({ content, platforms }) {
  const errors = {};

  if (!platforms || platforms.length === 0) {
    errors._general = 'Select at least one platform';
  }
  if (!content || !content.trim()) {
    errors._general = errors._general || 'Post content cannot be empty';
  }

  (platforms || []).forEach((key) => {
    const rule = PLATFORM_RULES[key];
    if (!rule) return;
    if ((content || '').length > rule.maxChars) {
      errors[key] = `Exceeds ${rule.label}'s ${rule.maxChars.toLocaleString()}-character limit`;
    }
    if (rule.maxHashtags) {
      const hashtagCount = ((content || '').match(/#\w+/g) || []).length;
      if (hashtagCount > rule.maxHashtags) {
        errors[key] = `Exceeds ${rule.label}'s ${rule.maxHashtags}-hashtag limit`;
      }
    }
  });

  return { valid: Object.keys(errors).length === 0, errors };
}
