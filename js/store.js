/* ============================================================
   Store — localStorage-backed complaint state management
   ============================================================ */

const ComplaintStore = (() => {
  const STORAGE_KEY = 'police_itcell_complaints';
  const SEEDED_KEY  = 'police_itcell_seeded';

  // ---------- Helpers ----------
  function generateId() {
    const year = new Date().getFullYear();
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `COMP-${year}-${rand}`;
  }

  function now() {
    return new Date().toISOString();
  }

  // ---------- Persistence ----------
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function save(complaints) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  }

  // ---------- CRUD ----------
  function addComplaint({ name, contact, description, category, tags, confidence }) {
    const complaints = load();
    const record = {
      id: generateId(),
      name,
      contact,
      description,
      category,
      tags: tags || [],
      confidence: confidence || 0,
      status: 'Pending',
      createdAt: now(),
    };
    complaints.unshift(record);
    save(complaints);
    return record;
  }

  function getAllComplaints() {
    return load().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function updateStatus(id, newStatus) {
    const complaints = load();
    const idx = complaints.findIndex(c => c.id === id);
    if (idx !== -1) {
      complaints[idx].status = newStatus;
      save(complaints);
      return complaints[idx];
    }
    return null;
  }

  function getStats() {
    const all = load();
    const total    = all.length;
    const pending  = all.filter(c => c.status === 'Pending').length;
    const inProgress = all.filter(c => c.status === 'In Progress').length;
    const resolved = all.filter(c => c.status === 'Resolved').length;

    // Category breakdown
    const byCategory = {};
    all.forEach(c => {
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    });

    // Daily volume (last 7 days)
    const dailyVolume = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const count = all.filter(c => c.createdAt.slice(0, 10) === key).length;
      dailyVolume.push({ date: key, label, count });
    }

    return { total, pending, inProgress, resolved, byCategory, dailyVolume };
  }

  function searchComplaints(query) {
    if (!query) return getAllComplaints();
    const q = query.toLowerCase();
    return getAllComplaints().filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  function filterComplaints({ category, status, query }) {
    let results = query ? searchComplaints(query) : getAllComplaints();
    if (category && category !== 'All') {
      results = results.filter(c => c.category === category);
    }
    if (status && status !== 'All') {
      results = results.filter(c => c.status === status);
    }
    return results;
  }

  // ---------- Seed Sample Data ----------
  function seedSampleData() {
    if (localStorage.getItem(SEEDED_KEY)) return;

    const samples = [
      {
        name: 'Arjun Mehta',
        contact: 'arjun.mehta@email.com',
        description: 'I received a phishing email with a malicious link asking for my bank account details and OTP. The email appeared to be from my bank.',
        category: 'Cybercrime',
        tags: ['phishing', 'bank account', 'OTP', 'malicious link'],
        confidence: 94,
        status: 'Pending',
        createdAt: _daysAgo(0, 10),
      },
      {
        name: 'Priya Sharma',
        contact: '9876543210',
        description: 'My laptop was stolen from the coffee shop while I was away for a moment. A thief snatched it from the table near the window.',
        category: 'Theft',
        tags: ['stolen', 'laptop', 'thief', 'snatched'],
        confidence: 91,
        status: 'In Progress',
        createdAt: _daysAgo(0, 8),
      },
      {
        name: 'Rahul Verma',
        contact: 'rahul.v@mail.com',
        description: 'I was cheated in an online money transaction. A person with a fake identity took Rs. 50,000 from me through a fraudulent scheme.',
        category: 'Fraud',
        tags: ['cheated', 'money transaction', 'fake identity', 'fraud'],
        confidence: 88,
        status: 'Pending',
        createdAt: _daysAgo(1, 14),
      },
      {
        name: 'Meena Kumari',
        contact: '9988776655',
        description: 'A car was speeding through the school zone ignoring the signal. No helmet on the bike rider following it. This is a daily occurrence.',
        category: 'Traffic Violation',
        tags: ['speeding', 'signal', 'helmet', 'school zone'],
        confidence: 85,
        status: 'Resolved',
        createdAt: _daysAgo(1, 9),
      },
      {
        name: 'Deepak Singh',
        contact: 'deepak.s@company.com',
        description: 'I am being stalked by an unknown person. They have been following me for weeks and have sent threatening messages. I feel harassed and unsafe.',
        category: 'Harassment',
        tags: ['stalking', 'harassment', 'threatened', 'unsafe'],
        confidence: 92,
        status: 'In Progress',
        createdAt: _daysAgo(2, 16),
      },
      {
        name: 'Anita Desai',
        contact: '8877665544',
        description: 'My 16-year-old son has been missing since yesterday evening. He disappeared after school and his whereabouts are unknown. He was last seen near the bus stop.',
        category: 'Missing Person',
        tags: ['missing', 'disappeared', 'whereabouts', 'son'],
        confidence: 90,
        status: 'Pending',
        createdAt: _daysAgo(2, 11),
      },
      {
        name: 'Vikram Patel',
        contact: 'vikram.p@gmail.com',
        description: 'Someone hacked my social media accounts and is posting inappropriate content. They also scammed my contacts asking for money through those accounts.',
        category: 'Cybercrime',
        tags: ['hacked', 'scam', 'social media', 'money'],
        confidence: 93,
        status: 'Pending',
        createdAt: _daysAgo(3, 15),
      },
      {
        name: 'Shalini Gupta',
        contact: '7766554433',
        description: 'My house was broke into last night. The thief stole jewelry and cash from the bedroom. The robbery happened while we were at a function.',
        category: 'Theft',
        tags: ['broke in', 'theft', 'robbery', 'jewelry'],
        confidence: 89,
        status: 'Resolved',
        createdAt: _daysAgo(3, 7),
      },
      {
        name: 'Karan Malhotra',
        contact: 'karan.m@outlook.com',
        description: 'I want to report continuous bullying and abuse at my workplace. My supervisor has been threatening me with termination if I speak up.',
        category: 'Harassment',
        tags: ['bullying', 'abuse', 'threatened', 'workplace'],
        confidence: 87,
        status: 'Pending',
        createdAt: _daysAgo(4, 13),
      },
      {
        name: 'Nandini Rao',
        contact: '6655443322',
        description: 'A car was involved in an accident near the main junction due to illegal parking on the road. The driver ran away from the scene.',
        category: 'Traffic Violation',
        tags: ['accident', 'parking', 'junction', 'ran away'],
        confidence: 82,
        status: 'In Progress',
        createdAt: _daysAgo(5, 10),
      },
      {
        name: 'Suresh Kumar',
        contact: 'suresh.k@email.com',
        description: 'My elderly mother has lost her way and has been missing for two days. She has dementia and may not remember her address. Last seen near the park.',
        category: 'Missing Person',
        tags: ['missing', 'lost', 'elderly', 'dementia'],
        confidence: 86,
        status: 'In Progress',
        createdAt: _daysAgo(5, 6),
      },
      {
        name: 'Pooja Nair',
        contact: '5544332211',
        description: 'I received an online scam call asking for my credit card details. They claimed to be from the bank and asked me to share my OTP for verification. My bank account was debited Rs. 25,000.',
        category: 'Cybercrime',
        tags: ['online', 'scam', 'OTP', 'bank account'],
        confidence: 95,
        status: 'Resolved',
        createdAt: _daysAgo(6, 12),
      },
    ];

    // Assign IDs
    samples.forEach(s => {
      s.id = generateId();
    });

    save(samples);
    localStorage.setItem(SEEDED_KEY, 'true');
  }

  function _daysAgo(days, hour) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour || 10, Math.floor(Math.random() * 60), 0, 0);
    return d.toISOString();
  }

  // ---------- Init ----------
  function init() {
    seedSampleData();
  }

  // ---------- Public API ----------
  return {
    init,
    addComplaint,
    getAllComplaints,
    updateStatus,
    getStats,
    searchComplaints,
    filterComplaints,
  };
})();
