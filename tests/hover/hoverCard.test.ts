import { describe, it, expect } from 'vitest';
import { buildHoverMarkdown, httpsUrl } from '../../src/hover/hoverCard';
import type { CommitInfo } from '../../src/types';

const commit: CommitInfo = {
  sha: 'a'.repeat(40),
  shortSha: 'aaaaaaa',
  authorName: 'Alex Willemsma',
  authorEmail: 'alex@example.com',
  authorTime: 1417000000,
  summary: 'First working version of cleaned-up production logs.',
  body: 'Multi-line body here.\nSecond line.',
};

describe('buildHoverMarkdown', () => {
  it('includes author, summary, body, sha, and copy/open commands', () => {
    const md = buildHoverMarkdown({
      commit,
      avatarUrl: undefined,
      commitUrl: undefined,
      pr: undefined,
      hostMissing: undefined,
      nowMs: 1778500800000,
    });
    expect(md).toContain('Alex Willemsma');
    expect(md).toContain('First working version of cleaned\\-up production logs\\.');
    expect(md).toContain('Multi\\-line body here\\.');
    expect(md).toContain('aaaaaaa');
    expect(md).toContain('command:dontgitlost.copySha');
  });

  it('includes a PR button when pr is provided', () => {
    const md = buildHoverMarkdown({
      commit,
      avatarUrl: undefined,
      commitUrl: 'https://example.com/commit/aaa',
      pr: { number: 239, title: 'Fix logs', url: 'https://example.com/pr/239' },
      hostMissing: undefined,
      nowMs: 1778500800000,
    });
    expect(md).toContain('PR #239');
    expect(md).toContain(encodeURIComponent(JSON.stringify('https://example.com/pr/239')));
  });

  it('shows the GitHub sign-in prompt when hostMissing=github-auth', () => {
    const md = buildHoverMarkdown({
      commit,
      avatarUrl: undefined,
      commitUrl: undefined,
      pr: undefined,
      hostMissing: 'github-auth',
      nowMs: 1778500800000,
    });
    expect(md).toContain('Sign in to GitHub');
    expect(md).toContain('command:dontgitlost.signInGithub');
  });

  it('shows the GitLab token prompt when hostMissing=gitlab-token', () => {
    const md = buildHoverMarkdown({
      commit,
      avatarUrl: undefined,
      commitUrl: undefined,
      pr: undefined,
      hostMissing: 'gitlab-token',
      nowMs: 1778500800000,
    });
    expect(md).toContain('Configure GitLab token');
    expect(md).toContain('command:workbench.action.openSettings');
  });

  it('escapes markdown in commit text so it cannot form command links', () => {
    const md = buildHoverMarkdown({
      commit: {
        ...commit,
        authorName: '[x](command:evil)',
        authorEmail: '<img src=x>',
        summary: 'Fix typo [Click here](command:workbench.action.openSettings)',
        body: '![i](https://evil/x.png)\n# heading\n`code`',
      },
      avatarUrl: undefined,
      commitUrl: undefined,
      pr: undefined,
      hostMissing: undefined,
      nowMs: 1778500800000,
    });
    expect(md).not.toMatch(/(^|[^\\])\[[^\]]*\]\(command:(evil|workbench)/);
    expect(md).toContain('\\[Click here\\]\\(command\\:workbench\\.action\\.openSettings\\)');
    expect(md).toContain('\\<img src\\=x\\>');
    expect(md).toContain('> \\!\\[i\\]');
    expect(md).toContain('> \\# heading');
    expect(md).toContain('> \\`code\\`');
  });

  it('drops commit and PR buttons whose URLs are not https', () => {
    const md = buildHoverMarkdown({
      commit,
      avatarUrl: 'javascript:alert(1)',
      commitUrl: 'file:///etc/passwd',
      pr: { number: 1, title: 't', url: 'vscode://evil' },
      hostMissing: undefined,
      nowMs: 1778500800000,
    });
    expect(md).not.toContain('avatar');
    expect(md).not.toContain('Open commit');
    expect(md).not.toContain('PR #');
  });
});

describe('httpsUrl', () => {
  it('accepts https and rejects other schemes', () => {
    expect(httpsUrl('https://github.com/a/b/pull/1')).toBe('https://github.com/a/b/pull/1');
    expect(httpsUrl('http://github.com')).toBeUndefined();
    expect(httpsUrl('command:workbench.action.openSettings')).toBeUndefined();
    expect(httpsUrl('not a url')).toBeUndefined();
  });

  it('encodes parentheses so the URL cannot close a markdown link', () => {
    expect(httpsUrl('https://x.test/a)b(c')).toBe('https://x.test/a%29b%28c');
  });
});
