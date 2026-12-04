import * as vscode from 'vscode';

export type TokenHost = 'gitlab' | 'bitbucket';

interface TokenSpec {
  label: string;
  secretKey: string;
  legacySetting: string; // dontgitlost.host.* setting the token used to live in
  prompt: string;
  placeHolder: string;
}

const TOKENS: Record<TokenHost, TokenSpec> = {
  gitlab: {
    label: 'GitLab token',
    secretKey: 'dontgitlost.gitlabToken',
    legacySetting: 'host.gitlabToken',
    prompt: 'GitLab personal access token (scope: read_api). Leave empty to remove the stored token.',
    placeHolder: 'glpat-…',
  },
  bitbucket: {
    label: 'Bitbucket app password',
    secretKey: 'dontgitlost.bitbucketToken',
    legacySetting: 'host.bitbucketToken',
    prompt: 'Bitbucket app password as username:apppassword (scopes: account:read, pullrequest:read). Leave empty to remove the stored password.',
    placeHolder: 'username:apppassword',
  },
};

export class AuthBroker {
  constructor(private secrets: vscode.SecretStorage) {}

  async getGithubToken(silent: boolean): Promise<string | undefined> {
    return (await this.getGithubSession(silent))?.accessToken;
  }

  async getGithubSession(silent: boolean): Promise<vscode.AuthenticationSession | undefined> {
    try {
      return await vscode.authentication.getSession('github', ['repo'], { createIfNone: !silent, silent });
    } catch {
      return undefined; // sign-in cancelled or failed
    }
  }

  // Signs in to GitHub, or says so if a usable session already exists.
  async signInGithub(): Promise<void> {
    const existing = await this.getGithubSession(true);
    if (existing) {
      vscode.window.showInformationMessage(`Don't Git Lost: already signed in to GitHub as ${existing.account.label}.`);
      return;
    }
    const session = await this.getGithubSession(false);
    if (session) {
      vscode.window.showInformationMessage(`Don't Git Lost: signed in to GitHub as ${session.account.label}.`);
    }
  }

  async getGitlabToken(): Promise<string | undefined> {
    return (await this.secrets.get(TOKENS.gitlab.secretKey)) || undefined;
  }

  async getBitbucketToken(): Promise<string | undefined> {
    return (await this.secrets.get(TOKENS.bitbucket.secretKey)) || undefined;
  }

  // Asks for a token and stores it in SecretStorage; an empty value removes it.
  async promptForToken(host: TokenHost): Promise<void> {
    const spec = TOKENS[host];
    const value = await vscode.window.showInputBox({
      title: `Don't Git Lost: ${spec.label}`,
      prompt: spec.prompt,
      placeHolder: spec.placeHolder,
      password: true,
      ignoreFocusOut: true,
    });
    if (value === undefined) return; // cancelled
    const token = value.trim();
    if (token) {
      await this.secrets.store(spec.secretKey, token);
      vscode.window.showInformationMessage(`Don't Git Lost: ${spec.label} saved.`);
    } else {
      await this.secrets.delete(spec.secretKey);
      vscode.window.showInformationMessage(`Don't Git Lost: ${spec.label} removed.`);
    }
  }

  // Tokens used to be plain-text user settings. Move any found there into
  // SecretStorage and clear the setting. Only the user-level value is read:
  // workspace values come from the repo and are never trusted with tokens.
  async migrateLegacySettings(): Promise<void> {
    const config = vscode.workspace.getConfiguration('dontgitlost');
    const moved: string[] = [];
    for (const spec of Object.values(TOKENS)) {
      const legacy = config.inspect<string>(spec.legacySetting)?.globalValue?.trim();
      if (!legacy) continue;
      if (!(await this.secrets.get(spec.secretKey))) {
        await this.secrets.store(spec.secretKey, legacy);
      }
      await config.update(spec.legacySetting, undefined, vscode.ConfigurationTarget.Global);
      moved.push(spec.label);
    }
    if (moved.length) {
      vscode.window.showInformationMessage(
        `Don't Git Lost: moved your ${moved.join(' and ')} from settings.json to VS Code's secure storage.`,
      );
    }
  }
}
