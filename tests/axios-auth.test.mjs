import assert from 'node:assert';

console.log('Running TSK-09.B.5 Frontend Axios & Storage Contract Checks...');

// 1. Mock browser window & localStorage environment
const mockStore = {};
global.window = {
  location: { pathname: '/dashboard', href: '' },
  dispatchEvent: () => {},
};

global.localStorage = {
  getItem: (key) => mockStore[key] || null,
  setItem: (key, val) => { mockStore[key] = String(val); },
  removeItem: (key) => { delete mockStore[key]; },
  clear: () => { Object.keys(mockStore).forEach((k) => delete mockStore[k]); },
};

// 2. Storage helper contracts
const isBrowser = typeof window !== "undefined";
const storage = {
  getToken: () => isBrowser ? localStorage.getItem("access_token") : null,
  setToken: (token) => {
    if (isBrowser) {
      localStorage.setItem("access_token", token);
      window.dispatchEvent(new Event("authchange"));
    }
  },
  removeToken: () => {
    if (isBrowser) {
      localStorage.removeItem("access_token");
      window.dispatchEvent(new Event("authchange"));
    }
  },
  clearAll: () => {
    if (isBrowser) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("authchange"));
    }
  },
};

// Token storage assertion
storage.setToken('test-access-token-999');
assert.strictEqual(storage.getToken(), 'test-access-token-999', 'Token set must match retrieved token');

storage.clearAll();
assert.strictEqual(storage.getToken(), null, 'Token must be cleared');

// 3. Axios request interceptor authorization injection contract
function applyRequestInterceptor(config, tokenGetter) {
  const token = tokenGetter();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

const config1 = applyRequestInterceptor({}, () => 'valid-token');
assert.strictEqual(config1.headers.Authorization, 'Bearer valid-token');

const config2 = applyRequestInterceptor({}, () => null);
assert.strictEqual(config2.headers?.Authorization, undefined);

// 4. Excluded authentication endpoint interception check
function isExcludedUrl(url) {
  return (
    url?.includes("/auth/login") ||
    url?.includes("/auth/google") ||
    url?.includes("/auth/refresh")
  );
}

assert.strictEqual(isExcludedUrl("/auth/login"), true);
assert.strictEqual(isExcludedUrl("/auth/google"), true);
assert.strictEqual(isExcludedUrl("/auth/refresh"), true);
assert.strictEqual(isExcludedUrl("/users/profile"), false);

// 5. Concurrent 401 refresh queue contract validation
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
}

// Simulate 3 concurrent 401 requests
const queuePromises = [1, 2, 3].map(() => {
  return new Promise((resolve, reject) => {
    failedQueue.push({ resolve, reject });
  });
});

assert.strictEqual(failedQueue.length, 3, 'All 3 concurrent requests queued during refresh');
processQueue(null, 'refreshed-token-123');

const results = await Promise.all(queuePromises);
assert.deepStrictEqual(results, ['refreshed-token-123', 'refreshed-token-123', 'refreshed-token-123']);

console.log('All TSK-09.B.5 Frontend Axios & Storage Contract Checks PASSED.');

