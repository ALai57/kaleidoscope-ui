import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { useQueryClient } from '@tanstack/react-query';

export interface AuthConfig {
  domain: string;
  clientId: string;
  audience: string;
}

export interface AuthUserProfile {
  firstName?: string;
  lastName?: string;
  email?: string;
  realm_access?: { roles: string[] };
}

export interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | undefined;
  userProfile: AuthUserProfile | null;
  login: () => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

// The post-login return target round-trips through the Auth0 transaction, so treat
// it as untrusted. Accept only same-origin relative paths (a single leading slash,
// not "//" which is protocol-relative → external); otherwise fall back to "/".
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string') return '/';
  if (!value.startsWith('/') || value.startsWith('//')) return '/';
  return value;
}

function buildUserProfile(user: Record<string, unknown>): AuthUserProfile {
  const profile: AuthUserProfile = {};
  if (typeof user['given_name'] === 'string') profile.firstName = user['given_name'];
  if (typeof user['family_name'] === 'string') profile.lastName = user['family_name'];
  if (typeof user['email'] === 'string') profile.email = user['email'];
  const ra = user['realm_access'];
  if (ra !== null && typeof ra === 'object' && 'roles' in ra) {
    profile.realm_access = ra as { roles: string[] };
  }
  return profile;
}

interface AuthContextBridgeProps {
  children: React.ReactNode;
}

const AuthContextBridge: React.FC<AuthContextBridgeProps> = ({ children }) => {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout: auth0Logout, getAccessTokenSilently } =
    useAuth0();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | undefined>(undefined);

  // Clear the token during render when the session is lost, rather than calling
  // setState in the effect below (react-hooks/set-state-in-effect).
  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated);
  if (isAuthenticated !== wasAuthenticated) {
    setWasAuthenticated(isAuthenticated);
    if (!isAuthenticated) setToken(undefined);
  }

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    getAccessTokenSilently()
      .then((newToken) => {
        if (!cancelled) setToken(newToken);
      })
      .catch(() => {
        if (!cancelled) setToken(undefined);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, getAccessTokenSilently]);

  // The token resolves asynchronously *after* isAuthenticated flips true (e.g. on
  // the redirect back from Auth0, or a returning session that revalidates on load).
  // Auth-dependent queries put the token in their queryFn closure, not the queryKey,
  // so any that fired during that gap fetched anonymously — public data only — and
  // won't refetch on their own. When the token actually changes, reset those
  // queries so they fetch again with it available.
  //
  // resetQueries (not invalidate/refetchQueries) is deliberate: the offending
  // fetch is typically still *in flight* when the token lands, and both
  // invalidateQueries and refetchQueries dedupe against an in-flight request and
  // get swallowed — the query resolves once, tokenless, and never refetches.
  // resetQueries clears the query to its initial state, which makes the mounted
  // observer kick off a fresh fetch (abandoning the stale in-flight one).
  //
  // This runs in its own effect — after the token-state commit — so consumers have
  // already re-rendered with the new token in their queryFn closures before we
  // reset; resetting inside the token-fetch callback would race that re-render and
  // fetch with the stale (tokenless) closure.
  const prevToken = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (token === prevToken.current) return;
    prevToken.current = token;
    void queryClient.resetQueries();
  }, [token, queryClient]);

  const userProfile: AuthUserProfile | null = user
    ? buildUserProfile(user as Record<string, unknown>)
    : null;

  const login = useCallback(() => {
    loginWithRedirect({
      appState: {
        returnTo: window.location.pathname + window.location.search + window.location.hash,
      },
    });
  }, [loginWithRedirect]);

  const logout = useCallback(() => {
    auth0Logout({ logoutParams: { returnTo: window.location.origin } });
  }, [auth0Logout]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, token, userProfile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

interface AuthProviderProps {
  authConfig: AuthConfig;
  children: React.ReactNode;
}

// After Auth0 redirects back, return the user to the page they logged in from
// (stashed in appState.returnTo by login()). The data router lives below this
// provider, so we reach it via a dynamic import of its module instance — a static
// import would form a cycle (App → AppShell → useAuth → AuthProvider). replace:true
// keeps the Auth0 callback URL (?code&state) out of history.
export async function onRedirectCallback(appState?: { returnTo?: string }): Promise<void> {
  const { router } = await import('../App');
  void router.navigate(safeReturnTo(appState?.returnTo), { replace: true });
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ authConfig, children }) => {
  return (
    <Auth0Provider
      domain={authConfig.domain}
      clientId={authConfig.clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: authConfig.audience,
      }}
      // Keep the user logged in across refreshes, new tabs, and browser restarts
      // instead of re-prompting every visit. The SDK defaults (cacheLocation:
      // 'memory' + iframe silent auth) lose the session on reload and depend on the
      // Auth0 session *cookie* — a third-party cookie that Safari ITP and Chrome
      // block, which is what forces the repeated logins. Refresh tokens recover the
      // session via a direct /oauth/token call (no iframe, no third-party cookie),
      // and localStorage persists that refresh token across restarts.
      //
      // The session *length* (target: 2 weeks) is NOT set here — it is governed by
      // the Auth0 application's Refresh Token Expiration (absolute/inactivity) and
      // the backend's token lifetime. These flags only enable persistence; set the
      // 14-day window in the Auth0 tenant settings.
      useRefreshTokens={true}
      cacheLocation="localstorage"
      onRedirectCallback={onRedirectCallback}
    >
      <AuthContextBridge>{children}</AuthContextBridge>
    </Auth0Provider>
  );
};
