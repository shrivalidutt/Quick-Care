require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Issue = require('./models/Issue');
const Comment = require('./models/Comment');

const CATEGORIES = [
  'road_damage', 'streetlight', 'water_leak', 'garbage',
  'public_safety', 'drainage', 'tree_hazard', 'other',
];

const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

// Realistic locations around Pune & Mumbai
const LOCATIONS = [
  { coords: [73.8567, 18.5204], address: 'Shivajinagar, Pune' },
  { coords: [73.8478, 18.5308], address: 'FC Road, Pune' },
  { coords: [73.8803, 18.5074], address: 'Koregaon Park, Pune' },
  { coords: [73.9073, 18.5600], address: 'Viman Nagar, Pune' },
  { coords: [73.8553, 18.4655], address: 'Sinhagad Road, Pune' },
  { coords: [73.8077, 18.5089], address: 'Kothrud, Pune' },
  { coords: [73.9337, 18.5616], address: 'Kharadi, Pune' },
  { coords: [73.7898, 18.5913], address: 'Pimpri, Pune' },
  { coords: [73.8688, 18.5362], address: 'MG Road, Pune' },
  { coords: [73.8417, 18.5525], address: 'Model Colony, Pune' },
  { coords: [72.8777, 19.0760], address: 'CST, Mumbai' },
  { coords: [72.8296, 19.1397], address: 'Bandra West, Mumbai' },
  { coords: [72.8776, 19.0222], address: 'Colaba, Mumbai' },
  { coords: [72.8559, 19.1880], address: 'Andheri East, Mumbai' },
  { coords: [72.8358, 19.0596], address: 'Worli, Mumbai' },
  { coords: [73.8756, 18.5196], address: 'Camp Area, Pune' },
  { coords: [73.8122, 18.4600], address: 'Warje, Pune' },
  { coords: [73.9213, 18.5345], address: 'Hadapsar, Pune' },
  { coords: [73.7633, 18.6483], address: 'Nigdi, Pune' },
  { coords: [73.8912, 18.4745], address: 'Kondhwa, Pune' },
];

const ISSUE_TITLES = {
  road_damage: [
    'Large pothole on main road causing accidents',
    'Road surface cracked after heavy rain',
    'Broken speed breaker near school zone',
    'Road caved in near drainage line',
    'Uneven road surface after construction work',
  ],
  streetlight: [
    'Streetlight not working for 2 weeks',
    'Multiple streetlights out on residential lane',
    'Flickering streetlight causing disturbance',
    'Streetlight pole tilted dangerously',
    'New housing area has no streetlights installed',
  ],
  water_leak: [
    'Water main burst flooding entire street',
    'Continuous water leak from pipe junction',
    'Low water pressure in entire colony',
    'No water supply since morning',
    'Contaminated water coming through taps',
  ],
  garbage: [
    'Garbage overflowing from community bin',
    'Illegal dumping ground near residential area',
    'Garbage truck not coming for 3 days',
    'Construction debris blocking footpath',
    'Dead animal carcass not cleared',
  ],
  public_safety: [
    'Open manhole on busy footpath',
    'Missing railing on pedestrian bridge',
    'Abandoned vehicle blocking emergency lane',
    'Exposed electric wires near park',
    'Broken traffic signal at major junction',
  ],
  drainage: [
    'Blocked drain causing water logging',
    'Sewage overflow on main road',
    'Drain cover missing — dangerous for pedestrians',
    'Drainage line needs urgent cleaning',
    'Flooding in basement due to blocked storm drain',
  ],
  tree_hazard: [
    'Large tree branch about to fall on road',
    'Uprooted tree blocking entire lane',
    'Dead tree leaning on power line',
    'Overgrown vegetation blocking traffic visibility',
    'Fallen tree after storm not cleared',
  ],
  other: [
    'Public toilet in very poor condition',
    'Bus stop shelter roof damaged',
    'Park benches broken and unsafe',
    'Playground equipment rusty and dangerous',
    'Pedestrian crossing markings completely faded',
  ],
};

const DESCRIPTIONS_SUFFIX = [
  'This has been an issue for several weeks now and nobody seems to care. Please look into this urgently.',
  'Multiple residents have complained about this. We need immediate action from the authorities.',
  'This is causing major inconvenience to daily commuters. Request priority attention.',
  'Senior citizens and children are particularly affected by this issue. Please resolve ASAP.',
  'I have reported this before but no action was taken. Escalating again for urgent attention.',
];

const COMMENT_TEXTS = [
  'I have the same issue in my area. When will this be fixed?',
  'Thank you for reporting this. I have seen this problem too.',
  'This has been going on for months. The authorities need to act now.',
  'I spoke with the local ward office, they said they will look into it.',
  'Any update on this? It seems to be getting worse.',
  'The repair team came yesterday but the work is incomplete.',
  'This is a serious safety hazard. Someone could get hurt.',
  'I appreciate the quick response from the team. Hope it gets resolved soon.',
  'Can we get more people to upvote this so it gets attention?',
  'Similar issue was resolved in the neighboring ward last week. Why not here?',
  'I have photos and videos if the authorities need more evidence.',
  'The situation has improved slightly but still needs work.',
  'Thank you to the team for resolving this! Great work.',
  'Partial fix done but the root cause is still there.',
  'Just passed by and the issue is still present. No progress visible.',
];

const ADMIN_NOTES = [
  'Assigned to field team for inspection. ETA: 2 days.',
  'Team has been dispatched. Will update once work begins.',
  'Issue verified on site. Added to priority queue.',
  'Work in progress. Expected completion by end of week.',
  'Resolved. Closing this ticket after verification.',
  'Duplicate of another report. Merging and tracking together.',
  'Forwarded to the relevant department for action.',
  'Budget approval pending. Will expedite.',
];

const random = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const seed = async () => {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Issue.deleteMany({}),
      Comment.deleteMany({}),
    ]);

    // --- Create Users ---
    console.log('👤 Creating users...');

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@quickcare.com',
      passwordHash: 'Admin@123',
      role: 'admin',
    });

    const adminUser2 = await User.create({
      name: 'Ramesh Kumar',
      email: 'ramesh@quickcare.com',
      passwordHash: 'Admin@123',
      role: 'admin',
    });

    const citizenData = [
      { name: 'Priya Sharma', email: 'priya@example.com' },
      { name: 'Amit Patel', email: 'amit@example.com' },
      { name: 'Neha Gupta', email: 'neha@example.com' },
      { name: 'Rahul Deshmukh', email: 'rahul@example.com' },
      { name: 'Sneha Iyer', email: 'sneha@example.com' },
      { name: 'Vikram Singh', email: 'vikram@example.com' },
      { name: 'Pooja Nair', email: 'pooja@example.com' },
      { name: 'Arjun Mehta', email: 'arjun@example.com' },
      { name: 'Kavita Reddy', email: 'kavita@example.com' },
      { name: 'Suresh Joshi', email: 'suresh@example.com' },
    ];

    const citizens = [];
    for (const c of citizenData) {
      const user = await User.create({
        name: c.name,
        email: c.email,
        passwordHash: 'User@123',
        role: 'citizen',
      });
      citizens.push(user);
    }

    const allUsers = [adminUser, adminUser2, ...citizens];
    console.log(`✅ Created ${allUsers.length} users`);

    // --- Create Issues ---
    console.log('📋 Creating issues...');
    const issues = [];

    for (let i = 0; i < 55; i++) {
      const category = random(CATEGORIES);
      const titles = ISSUE_TITLES[category];
      const title = random(titles);
      const loc = random(LOCATIONS);
      const status = random(STATUSES);
      const severity = random(SEVERITIES);
      const reporter = random(citizens);

      // Slightly randomize coordinates for variety
      const jitteredCoords = [
        loc.coords[0] + (Math.random() - 0.5) * 0.01,
        loc.coords[1] + (Math.random() - 0.5) * 0.01,
      ];

      const daysAgo = randomInt(1, 60);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);

      const issueData = {
        title,
        description: `${title}. ${random(DESCRIPTIONS_SUFFIX)}`,
        category,
        status,
        severity,
        location: {
          type: 'Point',
          coordinates: jitteredCoords,
        },
        address: loc.address,
        images: [],
        reporter: reporter._id,
        upvotes: citizens
          .filter(() => Math.random() > 0.6)
          .map((u) => u._id),
        createdAt,
        updatedAt: createdAt,
      };

      if (status === 'resolved') {
        const resolvedDaysAfter = randomInt(1, 14);
        issueData.resolvedAt = new Date(
          createdAt.getTime() + resolvedDaysAfter * 24 * 60 * 60 * 1000
        );
      }

      if (status === 'in_progress' || status === 'resolved') {
        issueData.assignedTo = random([adminUser, adminUser2])._id;
      }

      const issue = await Issue.create(issueData);
      issues.push(issue);
    }

    console.log(`✅ Created ${issues.length} issues`);

    // --- Create Comments ---
    console.log('💬 Creating comments...');
    let commentCount = 0;

    for (const issue of issues) {
      const numComments = randomInt(0, 5);
      for (let j = 0; j < numComments; j++) {
        const isAdmin = Math.random() > 0.7;
        const author = isAdmin
          ? random([adminUser, adminUser2])
          : random(citizens);
        const body = isAdmin ? random(ADMIN_NOTES) : random(COMMENT_TEXTS);

        const commentDate = new Date(issue.createdAt);
        commentDate.setHours(
          commentDate.getHours() + randomInt(1, 72)
        );

        await Comment.create({
          issue: issue._id,
          author: author._id,
          body,
          isAdminNote: isAdmin && Math.random() > 0.5,
          createdAt: commentDate,
          updatedAt: commentDate,
        });
        commentCount++;
      }
    }

    console.log(`✅ Created ${commentCount} comments`);

    console.log('\n🎉 Seed completed successfully!\n');
    console.log('Demo accounts:');
    console.log('  Admin:   admin@quickcare.com / Admin@123');
    console.log('  Citizen: priya@example.com / User@123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();
