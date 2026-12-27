require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Document = require('../models/Document');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany({
      email: { $in: ['alice@collabdocs.dev', 'bob@collabdocs.dev'] },
    });

    const alice = await User.create({
      name: 'Alice Johnson',
      email: 'alice@collabdocs.dev',
      password: 'password123',
    });

    const bob = await User.create({
      name: 'Bob Smith',
      email: 'bob@collabdocs.dev',
      password: 'password123',
    });

    await Document.deleteMany({ owner: { $in: [alice._id, bob._id] } });

    await Document.create([
      {
        title: 'Q1 Product Roadmap',
        content:
          '<h1>Q1 Product Roadmap</h1><p>Key milestones for <strong>CollabDocs</strong> launch:</p><ul><li><p>Rich text editing with auto-save</p></li><li><p>Role-based document sharing</p></li><li><p>Markdown &amp; TXT import</p></li></ul>',
        owner: alice._id,
        collaborators: [{ user: bob._id, role: 'editor' }],
      },
      {
        title: 'Engineering Onboarding Guide',
        content:
          '<h2>Welcome to the Team</h2><p>Please review our <u>architecture overview</u> and coding standards before your first PR.</p>',
        owner: alice._id,
        collaborators: [{ user: bob._id, role: 'viewer' }],
      },
      {
        title: 'Sprint Retrospective Notes',
        content:
          '<h2>Sprint 14 Retro</h2><ol><li><p>What went well: Clean API delivery</p></li><li><p>Action items: Expand E2E test coverage</p></li></ol>',
        owner: bob._id,
        collaborators: [],
      },
    ]);

    console.log('Seeded 2 demo users and 3 sample documents.');
    console.log('Demo Account 1: alice@collabdocs.dev / password123');
    console.log('Demo Account 2: bob@collabdocs.dev / password123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
