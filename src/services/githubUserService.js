const usernameCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;

export class GithubLookupError extends Error {
  constructor(message) {
    super(message);
    this.name = "GithubLookupError";
  }
}

function cacheResult(username, exists) {
  const now = Date.now();

  for (const [cachedUsername, result] of usernameCache) {
    if (result.expiresAt <= now) {
      usernameCache.delete(cachedUsername);
    }
  }

  if (usernameCache.has(username)) {
    usernameCache.delete(username);
  } else if (usernameCache.size >= MAX_CACHE_ENTRIES) {
    usernameCache.delete(usernameCache.keys().next().value);
  }

  usernameCache.set(username, { exists, expiresAt: now + CACHE_TTL_MS });
}

export async function githubUsernameExists(username) {
  const cacheKey = username.toLowerCase();
  const cachedResult = usernameCache.get(cacheKey);

  if (cachedResult && cachedResult.expiresAt > Date.now()) {
    return cachedResult.exists;
  }

  if (cachedResult) {
    usernameCache.delete(cacheKey);
  }

  let response;
  try {
    response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "github-badge-generator",
        },
        signal: AbortSignal.timeout(5000),
      },
    );
  } catch {
    throw new GithubLookupError("Could not reach the GitHub API.");
  }

  if (response.status === 404) {
    cacheResult(cacheKey, false);
    return false;
  }

  if (!response.ok) {
    throw new GithubLookupError(
      `GitHub API returned status ${response.status}.`,
    );
  }

  cacheResult(cacheKey, true);
  return true;
}
