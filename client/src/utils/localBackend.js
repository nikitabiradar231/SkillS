const DB_STORAGE_KEY = 'skillswap_local_db_v1';

const SEED_USERS = [
  {
    _id: 'demo_mentor_1',
    id: 'demo_mentor_1',
    name: 'Aarav Sharma',
    email: 'aarav@skillswap.demo',
    password: 'demo',
    bio: 'Full-stack React & Node.js engineer helping learners build real-world web apps.',
    skills: [
      { name: 'React JS', price: 500 },
      { name: 'Node.js', price: 600 },
    ],
    skillsToLearn: ['Midnight Compact', 'UI/UX Design'],
    profilePic: '',
    walletAddress: '',
    upiId: 'aarav@upi',
  },
  {
    _id: 'demo_mentor_2',
    id: 'demo_mentor_2',
    name: 'Priya Nair',
    email: 'priya@skillswap.demo',
    password: 'demo',
    bio: 'Privacy-first dApp developer exploring Midnight Network & zero-knowledge apps.',
    skills: [
      { name: 'TypeScript', price: 450 },
      { name: 'Zero-Knowledge Proofs', price: 800 },
    ],
    skillsToLearn: ['Python', 'System Design'],
    profilePic: '',
    walletAddress: '',
    upiId: 'priya@upi',
  },
  {
    _id: 'demo_mentor_3',
    id: 'demo_mentor_3',
    name: 'Rohan Kulkarni',
    email: 'rohan@skillswap.demo',
    password: 'demo',
    bio: 'Product designer & Tailwind specialist focused on clean interfaces.',
    skills: [
      { name: 'UI/UX Design', price: 400 },
      { name: 'Tailwind CSS', price: 350 },
    ],
    skillsToLearn: ['React JS', 'WebRTC'],
    profilePic: '',
    walletAddress: '',
    upiId: 'rohan@upi',
  },
];

function createError(status, msg, config) {
  const err = new Error(msg);
  err.response = { status, data: { msg } };
  err.config = config;
  return err;
}

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Fall back to fresh seed
  }

  const initialDb = {
    users: SEED_USERS,
    requests: [],
    sessions: [],
    messages: [],
  };
  saveDb(initialDb);
  return initialDb;
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _removed, ...rest } = user;
  return { ...rest, id: rest._id };
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function normalizePath(config) {
  const raw = config.url || '';
  const base = config.baseURL || '';
  const path = raw.startsWith(base) ? raw.slice(base.length) : raw;
  return path.split('?')[0].replace(/\/+$/, '') || '/';
}

function getAuthUser(db, config) {
  const token = config.headers?.['x-auth-token'] || localStorage.getItem('token') || '';
  if (!token.startsWith('local-')) return null;
  const userId = token.slice('local-'.length);
  return db.users.find((u) => u._id === userId) || null;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function ok(data, config) {
  return { data, status: 200, statusText: 'OK', headers: {}, config };
}

function populateRequest(db, req) {
  const requester = sanitizeUser(db.users.find((u) => u._id === req.requester));
  const provider = sanitizeUser(db.users.find((u) => u._id === req.provider));
  return { ...req, requester, provider };
}

function populateSession(db, session) {
  const teacher = sanitizeUser(db.users.find((u) => u._id === session.teacher));
  const learner = sanitizeUser(db.users.find((u) => u._id === session.learner));
  return { ...session, teacher, learner };
}

/**
 * Frontend-only localStorage adapter implementing SkillSwap REST endpoints
 * when no external backend URL (VITE_API_URL) is configured.
 */
export async function handleLocalRequest(config) {
  const method = (config.method || 'get').toUpperCase();
  const path = normalizePath(config);
  const db = loadDb();

  // Auth routes
  if (method === 'POST' && path === '/auth/register') {
    const body = parseBody(config.data);
    const email = (body.email || '').trim().toLowerCase();
    const name = (body.name || '').trim();
    const password = body.password || '';

    if (!name || !email || !password) {
      throw createError(400, 'Please provide name, email, and password', config);
    }
    if (db.users.some((u) => u.email === email)) {
      throw createError(400, 'User already exists', config);
    }

    const newId = generateId('usr');
    const newUser = {
      _id: newId,
      id: newId,
      name,
      email,
      password,
      bio: '',
      skills: [],
      skillsToLearn: [],
      profilePic: '',
      walletAddress: '',
      upiId: '',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);
    return ok({ token: `local-${newId}`, user: sanitizeUser(newUser) }, config);
  }

  if (method === 'POST' && path === '/auth/login') {
    const body = parseBody(config.data);
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const user = db.users.find((u) => u.email === email);

    if (!user || user.password !== password) {
      throw createError(400, 'Invalid Credentials', config);
    }

    return ok({ token: `local-${user._id}`, user: sanitizeUser(user) }, config);
  }

  if (method === 'GET' && path === '/auth/me') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'No token, authorization denied', config);
    return ok(sanitizeUser(user), config);
  }

  // Skills & users routes
  if (method === 'GET' && path === '/skills/users') {
    return ok(db.users.map(sanitizeUser), config);
  }

  if (method === 'POST' && path === '/skills/request') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const body = parseBody(config.data);
    const reqRecord = {
      _id: generateId('req'),
      requester: user._id,
      provider: body.providerId,
      skill: body.skill,
      offeredSkill: body.offeredSkill || '',
      requestType: body.requestType || 'exchange',
      price: Number(body.price) || 0,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.requests.unshift(reqRecord);
    saveDb(db);
    return ok(populateRequest(db, reqRecord), config);
  }

  if (method === 'GET' && path === '/skills/requests/received') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const list = db.requests
      .filter((r) => r.provider === user._id)
      .map((r) => populateRequest(db, r));
    return ok(list, config);
  }

  if (method === 'GET' && path === '/skills/requests/sent') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const list = db.requests
      .filter((r) => r.requester === user._id)
      .map((r) => populateRequest(db, r));
    return ok(list, config);
  }

  const reqStatusMatch = path.match(/^\/skills\/request\/([^/]+)\/status$/);
  if (method === 'PUT' && reqStatusMatch) {
    const body = parseBody(config.data);
    const reqRecord = db.requests.find((r) => r._id === reqStatusMatch[1]);
    if (!reqRecord) throw createError(404, 'Request not found', config);
    reqRecord.status = body.status;
    saveDb(db);
    return ok(populateRequest(db, reqRecord), config);
  }

  const reqDeleteMatch = path.match(/^\/skills\/request\/([^/]+)$/);
  if (method === 'DELETE' && reqDeleteMatch) {
    db.requests = db.requests.filter((r) => r._id !== reqDeleteMatch[1]);
    saveDb(db);
    return ok({ msg: 'Request removed' }, config);
  }

  // Profile routes
  if (method === 'PUT' && path === '/profile') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const body = parseBody(config.data);
    if (body.name) user.name = body.name;
    if (body.bio !== undefined) user.bio = body.bio;
    if (body.skills) {
      user.skills = body.skills.map((s) => ({ name: s.name, price: Number(s.price) || 0 }));
    }
    if (body.skillsToLearn) {
      user.skillsToLearn = Array.isArray(body.skillsToLearn)
        ? body.skillsToLearn
        : String(body.skillsToLearn).split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (body.profilePic !== undefined) user.profilePic = body.profilePic;
    if (body.upiId !== undefined) user.upiId = body.upiId;
    saveDb(db);
    return ok(sanitizeUser(user), config);
  }

  if (method === 'PUT' && path === '/profile/wallet') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const body = parseBody(config.data);
    user.walletAddress = body.walletAddress || '';
    saveDb(db);
    return ok(sanitizeUser(user), config);
  }

  if (method === 'POST' && path === '/profile/upload') {
    const file = config.data instanceof FormData ? config.data.get('profilePic') : null;
    if (!file) throw createError(400, 'Please upload a file', config);
    const url = await readFileAsDataUrl(file);
    return ok({ url }, config);
  }

  const profileGetMatch = path.match(/^\/profile\/([^/]+)$/);
  if (method === 'GET' && profileGetMatch) {
    const target = db.users.find((u) => u._id === profileGetMatch[1]);
    if (!target) throw createError(404, 'User not found', config);
    return ok(sanitizeUser(target), config);
  }

  // Sessions routes
  if (method === 'POST' && path === '/sessions') {
    const body = parseBody(config.data);
    const reqRecord = db.requests.find((r) => r._id === body.requestId);
    if (!reqRecord) throw createError(404, 'Skill request not found', config);
    reqRecord.status = 'accepted';

    const session = {
      _id: generateId('ses'),
      teacher: reqRecord.provider,
      learner: reqRecord.requester,
      skill: reqRecord.skill,
      scheduledAt: body.scheduledAt,
      duration: Number(body.duration) || 60,
      totalDays: Number(body.totalDays) || 1,
      notes: body.notes || '',
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };
    db.sessions.unshift(session);
    saveDb(db);
    return ok(populateSession(db, session), config);
  }

  if (method === 'GET' && path === '/sessions') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const list = db.sessions
      .filter((s) => s.teacher === user._id || s.learner === user._id)
      .map((s) => populateSession(db, s));
    return ok(list, config);
  }

  const sessionMatch = path.match(/^\/sessions\/([^/]+)$/);
  if (method === 'PUT' && sessionMatch) {
    const body = parseBody(config.data);
    const session = db.sessions.find((s) => s._id === sessionMatch[1]);
    if (!session) throw createError(404, 'Session not found', config);
    session.status = body.status;
    saveDb(db);
    return ok(populateSession(db, session), config);
  }

  if (method === 'DELETE' && sessionMatch) {
    db.sessions = db.sessions.filter((s) => s._id !== sessionMatch[1]);
    saveDb(db);
    return ok({ msg: 'Session deleted' }, config);
  }

  // Messages routes
  if (method === 'POST' && path === '/messages') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const body = parseBody(config.data);
    const conversationId = [user._id, body.receiverId].sort().join('_');
    const msg = {
      _id: generateId('msg'),
      conversationId,
      sender: user._id,
      receiver: body.receiverId,
      content: body.content,
      createdAt: new Date().toISOString(),
    };
    db.messages.push(msg);
    saveDb(db);
    return ok(msg, config);
  }

  if (method === 'GET' && path === '/messages/conversations') {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const mine = db.messages
      .filter((m) => m.sender === user._id || m.receiver === user._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const seen = new Set();
    const conversations = [];
    for (const msg of mine) {
      const otherUserId = msg.sender === user._id ? msg.receiver : msg.sender;
      if (!seen.has(otherUserId)) {
        seen.add(otherUserId);
        conversations.push({
          otherUserId,
          lastMessage: msg.content,
          createdAt: msg.createdAt,
        });
      }
    }
    return ok(conversations, config);
  }

  const msgConvDelMatch = path.match(/^\/messages\/conversation\/([^/]+)$/);
  if (method === 'DELETE' && msgConvDelMatch) {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const conversationId = [user._id, msgConvDelMatch[1]].sort().join('_');
    db.messages = db.messages.filter((m) => m.conversationId !== conversationId);
    saveDb(db);
    return ok({ msg: 'Conversation deleted' }, config);
  }

  const msgIdMatch = path.match(/^\/messages\/([^/]+)$/);
  if (method === 'GET' && msgIdMatch) {
    const user = getAuthUser(db, config);
    if (!user) throw createError(401, 'Authorization denied', config);
    const conversationId = [user._id, msgIdMatch[1]].sort().join('_');
    const thread = db.messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    return ok(thread, config);
  }

  if (method === 'DELETE' && msgIdMatch) {
    db.messages = db.messages.filter((m) => m._id !== msgIdMatch[1]);
    saveDb(db);
    return ok({ msg: 'Message removed' }, config);
  }

  throw createError(404, `Route not found: ${method} ${path}`, config);
}
