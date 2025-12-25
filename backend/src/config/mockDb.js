// In-memory mock database for testing without Supabase
class MockDatabase {
  constructor() {
    this.users = new Map();
    this.positions = new Map();
    this.dailyStats = new Map();
    this.alerts = new Map();
    this.watchlist = new Map();
    this.notifications = new Map();
    
    // Create a demo user
    const demoUserId = 'demo-user-123';
    this.users.set('demo@tradeshield.com', {
      id: demoUserId,
      email: 'demo@tradeshield.com',
      password: 'demo123',
      name: 'Demo Trader',
      virtual_balance: 1000000,
      is_broker_connected: false,
      created_at: new Date().toISOString(),
    });
  }

  // User operations
  async createUser(email, password, name) {
    if (this.users.has(email)) {
      return { data: null, error: { message: 'User already exists' } };
    }
    
    const user = {
      id: `user-${Date.now()}`,
      email,
      password,
      name,
      virtual_balance: 1000000,
      is_broker_connected: false,
      created_at: new Date().toISOString(),
    };
    
    this.users.set(email, user);
    return { data: { ...user, password: undefined }, error: null };
  }

  async getUser(email) {
    const user = this.users.get(email);
    if (!user) {
      return { data: null, error: { message: 'User not found' } };
    }
    return { data: user, error: null };
  }

  async getUserById(id) {
    for (const user of this.users.values()) {
      if (user.id === id) {
        return { data: { ...user, password: undefined }, error: null };
      }
    }
    return { data: null, error: { message: 'User not found' } };
  }

  async updateUser(id, updates) {
    for (const [email, user] of this.users.entries()) {
      if (user.id === id) {
        const updated = { ...user, ...updates };
        this.users.set(email, updated);
        return { data: { ...updated, password: undefined }, error: null };
      }
    }
    return { data: null, error: { message: 'User not found' } };
  }

  // Positions
  async getPositions(userId, status = 'OPEN') {
    const userPositions = this.positions.get(userId) || [];
    const filtered = userPositions.filter(p => p.status === status);
    return { data: filtered, error: null };
  }

  async createPosition(userId, position) {
    const userPositions = this.positions.get(userId) || [];
    const newPosition = { id: `pos-${Date.now()}`, ...position, user_id: userId };
    userPositions.push(newPosition);
    this.positions.set(userId, userPositions);
    return { data: newPosition, error: null };
  }

  // Daily stats
  async getDailyStats(userId, date) {
    const key = `${userId}-${date}`;
    const stats = this.dailyStats.get(key) || {
      user_id: userId,
      date,
      total_trades: 0,
      total_pnl: 0,
      target_hit_count: 0,
      stop_loss_count: 0,
      is_blocked: false,
    };
    return { data: stats, error: null };
  }

  // Alerts
  async getAlerts(userId) {
    return { data: this.alerts.get(userId) || [], error: null };
  }

  async createAlert(userId, alert) {
    const userAlerts = this.alerts.get(userId) || [];
    const newAlert = { id: `alert-${Date.now()}`, ...alert, user_id: userId };
    userAlerts.push(newAlert);
    this.alerts.set(userId, userAlerts);
    return { data: newAlert, error: null };
  }

  // Watchlist
  async getWatchlist(userId) {
    return { data: this.watchlist.get(userId) || [], error: null };
  }

  async addToWatchlist(userId, item) {
    const userWatchlist = this.watchlist.get(userId) || [];
    const newItem = { id: `watch-${Date.now()}`, ...item, user_id: userId, created_at: new Date().toISOString() };
    userWatchlist.push(newItem);
    this.watchlist.set(userId, userWatchlist);
    return { data: newItem, error: null };
  }

  // Generic query builder mock
  from(table) {
    return new MockQueryBuilder(this, table);
  }
}

class MockQueryBuilder {
  constructor(db, table) {
    this.db = db;
    this.table = table;
    this.filters = [];
    this.selectFields = '*';
    this.orderByField = null;
    this.limitCount = null;
  }

  select(fields = '*') {
    this.selectFields = fields;
    return this;
  }

  eq(field, value) {
    this.filters.push({ field, value, op: 'eq' });
    return this;
  }

  order(field, options) {
    this.orderByField = { field, ...options };
    return this;
  }

  limit(count) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  async insert(data) {
    return { data, error: null };
  }

  async update(data) {
    return { data, error: null };
  }

  async delete() {
    return { data: null, error: null };
  }

  async then(resolve) {
    resolve({ data: [], error: null });
  }
}

export const mockDb = new MockDatabase();
export default mockDb;
