import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'postcomposer_token';
const MOCK_STORAGE_KEY = 'postcomposer_mock_db';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 5000,
});

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Seed mock database in localStorage for offline / standalone web demo
function getMockDb() {
  const existing = localStorage.getItem(MOCK_STORAGE_KEY);
  if (existing) {
    try { return JSON.parse(existing); } catch {}
  }
  const defaultDb = {
    users: [
      { id: 'usr_admin', name: 'Eishant Bansal (Admin)', email: 'admin@postcomposer.dev', role: 'admin', isActive: true, createdAt: new Date().toISOString() },
      { id: 'usr_editor', name: 'Alex Morgan (Editor)', email: 'editor@postcomposer.dev', role: 'editor', isActive: true, createdAt: new Date().toISOString() },
      { id: 'usr_viewer', name: 'Sam Reader (Viewer)', email: 'viewer@postcomposer.dev', role: 'viewer', isActive: true, createdAt: new Date().toISOString() },
    ],
    posts: [
      {
        id: 'pst_1',
        title: 'PostComposer Platform Launch',
        content: 'Excited to announce PostComposer — a multi-platform social media scheduler built for creators and teams! 🚀 #socialmedia #launch',
        platforms: ['instagram', 'facebook', 'linkedin', 'twitter'],
        mediaUrls: ['https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&auto=format&fit=crop'],
        status: 'published',
        scheduledAt: null,
        publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        author: 'usr_admin',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'pst_2',
        title: 'Weekly Content Strategy Tips',
        content: '5 key metrics to track when evaluating your weekly social engagement strategy. Thread below 👇',
        platforms: ['linkedin', 'twitter', 'threads'],
        mediaUrls: [],
        status: 'scheduled',
        scheduledAt: new Date(Date.now() + 86400000 * 3).toISOString(),
        author: 'usr_editor',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'pst_3',
        title: 'Draft: Product Design Sneak Peek',
        content: 'First look at our upcoming dark mode UI design update!',
        platforms: ['instagram', 'threads'],
        mediaUrls: ['https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop'],
        status: 'draft',
        scheduledAt: null,
        author: 'usr_admin',
        createdAt: new Date().toISOString(),
      },
    ],
  };
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(defaultDb));
  return defaultDb;
}

function saveMockDb(db) {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(db));
}

// Handle mock responses when backend is unreachable or offline
function handleMockRequest(config) {
  const method = config.method.toLowerCase();
  const url = config.url.replace(/^\/api/, '');
  const db = getMockDb();
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const currentUser = db.users.find(u => u.id === 'usr_admin') || db.users[0];

  // Auth endpoints
  if (url === '/auth/login' && method === 'post') {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
    const user = db.users.find(u => u.email === body.email) || {
      id: 'usr_' + Date.now(),
      name: body.email ? body.email.split('@')[0] : 'Demo User',
      email: body.email || 'demo@postcomposer.dev',
      role: body.email?.includes('admin') ? 'admin' : 'editor',
      isActive: true,
    };
    return { data: { status: 'success', data: { user, token: 'mock-jwt-token-' + user.id } } };
  }

  if (url === '/auth/register' && method === 'post') {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
    const newUser = {
      id: 'usr_' + Date.now(),
      name: body.name || 'New Member',
      email: body.email || 'user@postcomposer.dev',
      role: 'editor',
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveMockDb(db);
    return { data: { status: 'success', data: { user: newUser, token: 'mock-jwt-token-' + newUser.id } } };
  }

  if (url === '/auth/me' && method === 'get') {
    if (!token) throw { response: { status: 401, data: { message: 'Unauthorized' } } };
    return { data: { status: 'success', data: { user: currentUser } } };
  }

  if (url === '/auth/logout' && method === 'post') {
    return { data: { status: 'success' } };
  }

  // Posts / Drafts / Calendar endpoints
  if (url.startsWith('/posts')) {
    if (method === 'get' && url === '/posts') {
      let result = [...db.posts];
      const params = config.params || {};
      if (params.status) {
        result = result.filter(p => p.status === params.status);
      }
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(p => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
      }
      return {
        data: {
          status: 'success',
          data: {
            posts: result,
            total: result.length,
            page: 1,
            limit: 20,
            pages: 1,
          },
        },
      };
    }

    if (method === 'post' && url === '/posts') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      const newPost = {
        ...body,
        id: 'pst_' + Date.now(),
        createdAt: new Date().toISOString(),
        author: currentUser.id,
      };
      db.posts.unshift(newPost);
      saveMockDb(db);
      return { data: { status: 'success', data: { post: newPost } } };
    }

    const postMatch = url.match(/\/posts\/([^\/]+)$/);
    if (postMatch) {
      const postId = postMatch[1];
      if (method === 'get') {
        const post = db.posts.find(p => p.id === postId) || db.posts[0];
        return { data: { status: 'success', data: { post } } };
      }
      if (method === 'put') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
        const index = db.posts.findIndex(p => p.id === postId);
        if (index !== -1) {
          db.posts[index] = { ...db.posts[index], ...body };
          saveMockDb(db);
          return { data: { status: 'success', data: { post: db.posts[index] } } };
        }
      }
      if (method === 'delete') {
        db.posts = db.posts.filter(p => p.id !== postId);
        saveMockDb(db);
        return { data: { status: 'success' } };
      }
    }

    const dupMatch = url.match(/\/posts\/([^\/]+)\/duplicate$/);
    if (dupMatch && method === 'post') {
      const source = db.posts.find(p => p.id === dupMatch[1]);
      const dup = {
        ...(source || db.posts[0]),
        id: 'pst_' + Date.now(),
        title: (source?.title || 'Untitled') + ' (Copy)',
        status: 'draft',
        createdAt: new Date().toISOString(),
      };
      db.posts.unshift(dup);
      saveMockDb(db);
      return { data: { status: 'success', data: { post: dup } } };
    }
  }

  // Analytics endpoints
  if (url.startsWith('/analytics')) {
    const totalPosts = db.posts.length;
    const byStatus = {
      draft: db.posts.filter(p => p.status === 'draft').length,
      scheduled: db.posts.filter(p => p.status === 'scheduled').length,
      published: db.posts.filter(p => p.status === 'published').length,
      failed: 0,
    };
    const byPlatform = {
      instagram: 14,
      facebook: 18,
      linkedin: 22,
      twitter: 31,
      threads: 9,
    };
    return {
      data: {
        status: 'success',
        data: {
          totalPosts,
          byStatus,
          byPlatform,
          upcomingScheduledCount: byStatus.scheduled,
          postsOverTime: [
            { date: 'Mon', posts: 4 },
            { date: 'Tue', posts: 7 },
            { date: 'Wed', posts: 5 },
            { date: 'Thu', posts: 9 },
            { date: 'Fri', posts: 12 },
            { date: 'Sat', posts: 8 },
            { date: 'Sun', posts: 6 },
          ],
        },
      },
    };
  }

  // Users endpoints
  if (url.startsWith('/users')) {
    if (method === 'get') {
      return { data: { status: 'success', data: { users: db.users, total: db.users.length, page: 1, limit: 20, pages: 1 } } };
    }
    if (method === 'post') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      const newUser = {
        id: 'usr_' + Date.now(),
        name: body.name || 'Invited User',
        email: body.email,
        role: body.role || 'editor',
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      db.users.push(newUser);
      saveMockDb(db);
      return { data: { status: 'success', data: { user: newUser } } };
    }
    const roleMatch = url.match(/\/users\/([^\/]+)\/role$/);
    if (roleMatch && method === 'put') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      const user = db.users.find(u => u.id === roleMatch[1]);
      if (user) user.role = body.role;
      saveMockDb(db);
      return { data: { status: 'success', data: { user } } };
    }
    const statusMatch = url.match(/\/users\/([^\/]+)\/status$/);
    if (statusMatch && method === 'put') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      const user = db.users.find(u => u.id === statusMatch[1]);
      if (user) user.isActive = body.isActive;
      saveMockDb(db);
      return { data: { status: 'success', data: { user } } };
    }
  }

  // Default fallback mock response
  return { data: { status: 'success', data: {} } };
}

// Normalize error shape & fallback to Mock DB on network failure
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';

    if (isNetworkError) {
      console.warn('[PostComposer] Real API backend offline/unreachable. Falling back to Demo Mode.');
      try {
        const mockRes = handleMockRequest(error.config);
        return mockRes;
      } catch (mockErr) {
        return Promise.reject(mockErr);
      }
    }

    const message =
      error.response?.data?.message || error.message || 'Something went wrong';

    if (status === 401) {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }

    return Promise.reject({ status, message });
  }
);

export default api;
