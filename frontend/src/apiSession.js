import axios from 'axios';

let pendingRefresh;
let onSessionChange = () => {};

export function observeSession(callback) {
  onSessionChange = callback;
}

export function getStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem('userInfo'));
    return session?.refreshToken ? session : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  if (session) localStorage.setItem('userInfo', JSON.stringify(session));
  else localStorage.removeItem('userInfo');
}

function refreshSession(session) {
  if (!pendingRefresh) {
    pendingRefresh = axios.post('/api/users/refresh', { refreshToken: session.refreshToken })
      .then(({ data }) => {
        if (getStoredSession()?.refreshToken !== session.refreshToken) return getStoredSession();
        saveSession(data);
        onSessionChange(data);
        return data;
      })
      .catch((error) => {
        if (error.response?.status === 401 && getStoredSession()?.refreshToken === session.refreshToken) {
          saveSession(null);
          onSessionChange(null);
        }
        throw error;
      })
      .finally(() => { pendingRefresh = undefined; });
  }
  return pendingRefresh;
}

axios.interceptors.request.use(async (request) => {
  if (!request.url?.startsWith('/api/') || !request.headers.get('Authorization')) return request;
  let session = getStoredSession();
  if (session?.refreshToken && session.expiresAt * 1000 <= Date.now() + 30000) {
    session = await refreshSession(session);
  }
  if (session?.token) request.headers.set('Authorization', 'Bearer ' + session.token);
  return request;
});
