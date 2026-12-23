const test = require('node:test');
const assert = require('node:assert/strict');
const { can, rbac } = require('../middleware/rbac');
const { validate, schemas } = require('../middleware/validate');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('RBAC grants valid role permissions and blocks unauthorized roles', () => {
  assert.equal(can('student', 'book_class'), true);
  assert.equal(can('student', 'delete_user'), false);
  assert.equal(can('admin', 'delete_user'), true);
});

test('RBAC rejects Object.prototype keys without throwing TypeError', () => {
  for (const protoKey of ['toString', 'constructor', '__proto__', 'valueOf']) {
    assert.equal(can(protoKey, 'book_class'), false);
    const req = { user: { role: protoKey } };
    const res = mockRes();
    let nextCalled = false;
    rbac('book_class')(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
  }
});

test('Validation blocks self-assigning admin role and strips unknown fields', () => {
  const adminAttempt = {
    body: { email: 'attacker@example.com', password: 'password123', role: 'admin' },
  };
  const res1 = mockRes();
  let next1 = false;
  validate(schemas.emailSignIn)(adminAttempt, res1, () => {
    next1 = true;
  });
  assert.equal(next1, false);
  assert.equal(res1.statusCode, 422);

  const studentReq = {
    body: {
      email: 'student@example.com',
      password: 'password123',
      role: 'student',
      isAdmin: true,
    },
  };
  const res2 = mockRes();
  let next2 = false;
  validate(schemas.emailSignIn)(studentReq, res2, () => {
    next2 = true;
  });
  assert.equal(next2, true);
  assert.equal(studentReq.body.isAdmin, undefined);
  assert.equal(studentReq.body.role, 'student');
});

test('User profile validation blocks javascript:/data: photoURL schemes and allows https:', () => {
  for (const dangerousUrl of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>']) {
    const req = { body: { displayName: 'Student', photoURL: dangerousUrl } };
    const res = mockRes();
    let nextCalled = false;
    validate(schemas.userProfile)(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 422);
  }

  const validReq = { body: { displayName: 'Student', photoURL: 'https://example.com/avatar.png' } };
  const validRes = mockRes();
  let validNext = false;
  validate(schemas.userProfile)(validReq, validRes, () => {
    validNext = true;
  });
  assert.equal(validNext, true);
  assert.equal(validReq.body.photoURL, 'https://example.com/avatar.png');
});
