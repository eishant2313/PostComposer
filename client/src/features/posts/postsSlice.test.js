import reducer, {
  setContent,
  togglePlatform,
  addMediaUrl,
  removeMediaUrl,
  resetComposer,
  loadPostIntoComposer,
  selectComposer,
  selectComposerValidation,
} from './postsSlice';

describe('postsSlice reducer', () => {
  it('togglePlatform adds then removes a platform', () => {
    let state = reducer(undefined, togglePlatform('x'));
    expect(state.composer.platforms).toEqual(['x']);

    state = reducer(state, togglePlatform('linkedin'));
    expect(state.composer.platforms).toEqual(['x', 'linkedin']);

    state = reducer(state, togglePlatform('x'));
    expect(state.composer.platforms).toEqual(['linkedin']);
  });

  it('setContent updates the composer content', () => {
    const state = reducer(undefined, setContent('Hello world'));
    expect(state.composer.content).toBe('Hello world');
  });

  it('addMediaUrl de-duplicates identical URLs', () => {
    let state = reducer(undefined, addMediaUrl('https://example.com/a.png'));
    state = reducer(state, addMediaUrl('https://example.com/a.png'));
    expect(state.composer.mediaUrls).toEqual(['https://example.com/a.png']);
  });

  it('removeMediaUrl removes only the matching URL', () => {
    let state = reducer(undefined, addMediaUrl('https://example.com/a.png'));
    state = reducer(state, addMediaUrl('https://example.com/b.png'));
    state = reducer(state, removeMediaUrl('https://example.com/a.png'));
    expect(state.composer.mediaUrls).toEqual(['https://example.com/b.png']);
  });

  it('loadPostIntoComposer hydrates the form from a fetched post', () => {
    const state = reducer(
      undefined,
      loadPostIntoComposer({
        _id: 'p1',
        title: 'Launch day',
        content: 'We shipped it!',
        platforms: ['instagram', 'facebook'],
        mediaUrls: [],
        status: 'draft',
        scheduledAt: null,
      })
    );
    expect(state.composer.id).toBe('p1');
    expect(state.composer.platforms).toEqual(['instagram', 'facebook']);
  });

  it('resetComposer returns to a blank slate', () => {
    let state = reducer(undefined, setContent('some text'));
    state = reducer(state, togglePlatform('x'));
    state = reducer(state, resetComposer());
    expect(state.composer.content).toBe('');
    expect(state.composer.platforms).toEqual([]);
  });
});

describe('selectComposerValidation (memoized cross-platform validation)', () => {
  const buildRoot = (composerOverrides) => ({
    posts: {
      composer: {
        id: null,
        title: '',
        content: '',
        platforms: [],
        mediaUrls: [],
        status: 'draft',
        scheduledAt: null,
        ...composerOverrides,
      },
    },
  });

  it('is invalid with no platforms selected', () => {
    const { valid, errors } = selectComposerValidation(buildRoot({ content: 'Hello' }));
    expect(valid).toBe(false);
    expect(errors._general).toMatch(/select at least one platform/i);
  });

  it('is invalid with empty content', () => {
    const { valid, errors } = selectComposerValidation(buildRoot({ platforms: ['x'] }));
    expect(valid).toBe(false);
    expect(errors._general).toMatch(/cannot be empty/i);
  });

  it("flags content over X's 280-character limit but not LinkedIn's 3000-character limit", () => {
    const longContent = 'a'.repeat(281);
    const { valid, errors } = selectComposerValidation(
      buildRoot({ content: longContent, platforms: ['x', 'linkedin'] })
    );
    expect(valid).toBe(false);
    expect(errors.x).toMatch(/280/);
    expect(errors.linkedin).toBeUndefined();
  });

  it('is valid when content fits every selected platform', () => {
    const { valid, errors } = selectComposerValidation(
      buildRoot({ content: 'Short and sweet.', platforms: ['x', 'threads'] })
    );
    expect(valid).toBe(true);
    expect(errors).toEqual({});
  });

  it('memoizes: calling twice with the same composer state returns the same object reference', () => {
    const root = buildRoot({ content: 'Same input', platforms: ['x'] });
    const first = selectComposerValidation(root);
    const second = selectComposerValidation(root);
    expect(first).toBe(second); // reference equality proves the selector didn't recompute
  });
});

describe('selectComposer', () => {
  it('returns the composer slice of state', () => {
    const root = { posts: { composer: { content: 'hi', platforms: [] } } };
    expect(selectComposer(root)).toEqual({ content: 'hi', platforms: [] });
  });
});
