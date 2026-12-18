import assert from "node:assert/strict";
import test from "node:test";
import validateGithubUsername from "../src/middleware/validateGithubUsername.js";

function createResponse() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function mockFetch(t, implementation) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = implementation;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
}

test("allows existing GitHub usernames and caches successful lookups", async (t) => {
  let fetchCount = 0;
  mockFetch(t, async (url, options) => {
    fetchCount += 1;
    assert.equal(
      url,
      "https://api.github.com/users/github-user-check-existing",
    );
    assert.equal(options.headers["User-Agent"], "github-badge-generator");
    return { ok: true, status: 200 };
  });

  for (const username of [
    "github-user-check-existing",
    "GITHUB-USER-CHECK-EXISTING",
  ]) {
    const req = { params: { username } };
    let nextCalled = false;
    await validateGithubUsername(
      req,
      createResponse(),
      () => {
        nextCalled = true;
      },
    );
    assert.equal(nextCalled, true);
    assert.equal(req.params.username, username);
  }

  assert.equal(fetchCount, 1);
});

test("returns 404 for usernames not found on GitHub", async (t) => {
  mockFetch(t, async () => ({ ok: false, status: 404 }));
  const response = createResponse();

  await validateGithubUsername(
    { params: { username: "github-user-check-missing" } },
    response,
    () => assert.fail("next should not be called for a missing username"),
  );

  assert.equal(response.statusCode, 404);
  assert.equal(response.body.success, false);
});

test("rejects malformed usernames without calling GitHub", async (t) => {
  mockFetch(t, async () => {
    assert.fail("GitHub should not be called for malformed usernames");
  });
  const response = createResponse();

  await validateGithubUsername(
    { params: { username: "invalid--username-" } },
    response,
    () => assert.fail("next should not be called for an invalid username"),
  );

  assert.equal(response.statusCode, 400);
});

test("returns 503 when GitHub cannot verify a username", async (t) => {
  mockFetch(t, async () => {
    throw new Error("network unavailable");
  });
  const response = createResponse();

  await validateGithubUsername(
    { params: { username: "github-user-check-upstream" } },
    response,
    () => assert.fail("next should not be called when GitHub is unavailable"),
  );

  assert.equal(response.statusCode, 503);
});
