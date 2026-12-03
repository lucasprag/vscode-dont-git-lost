import type { CommitInfo, PrInfo } from '../types';
import { formatAgo } from '../blame/annotation';

export type HostMissing = 'github-auth' | 'gitlab-token' | 'bitbucket-token';

export interface HoverInput {
  commit: CommitInfo;
  avatarUrl: string | undefined;
  commitUrl: string | undefined;
  pr: PrInfo | undefined;
  hostMissing: HostMissing | undefined;
  nowMs: number;
}

export function buildHoverMarkdown(input: HoverInput): string {
  const { commit, avatarUrl, commitUrl, pr, hostMissing, nowMs } = input;
  const parts: string[] = [];

  const avatar = avatarUrl && httpsUrl(avatarUrl);
  if (avatar) {
    parts.push(`![avatar](${avatar}|width=32)  **${escape(commit.authorName)}**  \n${escape(commit.authorEmail)}`);
  } else {
    parts.push(`**${escape(commit.authorName)}**  \n${escape(commit.authorEmail)}`);
  }

  parts.push(`**${escape(commit.summary)}**`);
  if (commit.body.trim()) {
    const body = commit.body.trim().split('\n').map((l) => `> ${escape(l)}`).join('\n');
    parts.push(body);
  }

  const date = new Date(commit.authorTime * 1000).toUTCString();
  parts.push(`\`${commit.shortSha}\` • ${date} (${formatAgo(commit.authorTime, nowMs)})`);

  const buttons: string[] = [];
  buttons.push(`[$(clippy) Copy SHA](command:dontgitlost.copySha?${encodeArg(commit.sha)})`);
  if (commitUrl && httpsUrl(commitUrl)) {
    buttons.push(`[$(link-external) Open commit](command:dontgitlost.openUrl?${encodeArg(commitUrl)})`);
  }
  if (pr && httpsUrl(pr.url)) {
    buttons.push(`[$(git-pull-request) PR #${escape(String(pr.number))}](command:dontgitlost.openUrl?${encodeArg(pr.url)})`);
  }
  parts.push(buttons.join(' &nbsp; '));

  if (hostMissing === 'github-auth') {
    parts.push(`\n[$(sign-in) Sign in to GitHub](command:dontgitlost.signInGithub)`);
  } else if (hostMissing === 'gitlab-token') {
    parts.push(`\n[$(gear) Configure GitLab token](command:workbench.action.openSettings?${encodeArg('dontgitlost.host.gitlabToken')})`);
  } else if (hostMissing === 'bitbucket-token') {
    parts.push(`\n[$(gear) Configure Bitbucket token](command:workbench.action.openSettings?${encodeArg('dontgitlost.host.bitbucketToken')})`);
  }

  return parts.join('\n\n');
}

function encodeArg(value: string): string {
  return encodeURIComponent(JSON.stringify(value));
}

// Commit text comes from whoever wrote the commit and the card is trusted, so
// backslash-escape every ASCII punctuation character: nothing in it can form a
// link, image, code span, HTML tag or block marker.
function escape(s: string): string {
  return s.replace(/[!-\/:-@[-`{-~]/g, '\\$&');
}

// Returns the URL re-serialized if it is https, so host API responses cannot
// smuggle other schemes or a `)` that closes the markdown link early.
export function httpsUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return undefined;
    return url.href.replace(/\(/g, '%28').replace(/\)/g, '%29');
  } catch {
    return undefined;
  }
}
