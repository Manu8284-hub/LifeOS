import test from 'node:test';
import assert from 'node:assert/strict';
import { googleLogin, verifyGoogleIdentityToken } from '../controllers/authController.js';

const mockResponse = () => ({
  statusCode: 200,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test('Google login rejects a missing credential before attempting verification', async () => {
  const res = mockResponse();

  await googleLogin({ body: {} }, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /credential is required/i);
});

test('Google ID token verification checks the configured audience and verified email', async () => {
  let verificationOptions;
  const profile = {
    sub: 'google-subject-123',
    email: 'person@example.com',
    email_verified: true,
    name: 'Example User',
  };
  const oauthClient = {
    async verifyIdToken(options) {
      verificationOptions = options;
      return { getPayload: () => profile };
    },
  };

  const result = await verifyGoogleIdentityToken('google-id-token', 'web-client-id', oauthClient);

  assert.deepEqual(verificationOptions, {
    idToken: 'google-id-token',
    audience: 'web-client-id',
  });
  assert.equal(result.email, profile.email);
});

test('Google ID token verification rejects unverified email claims', async () => {
  const oauthClient = {
    async verifyIdToken() {
      return {
        getPayload: () => ({
          sub: 'google-subject-123',
          email: 'person@example.com',
          email_verified: false,
        }),
      };
    },
  };

  await assert.rejects(
    verifyGoogleIdentityToken('google-id-token', 'web-client-id', oauthClient),
    { statusCode: 401 }
  );
});

test('Google ID token verification requires a configured client ID', async () => {
  await assert.rejects(
    verifyGoogleIdentityToken('google-id-token', ''),
    { statusCode: 503 }
  );
});
