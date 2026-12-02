const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

// Fix for Windows querySrv DNS resolution on MongoDB Atlas clusters
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch (e) {
  console.log('[DNS note]: Using default system DNS');
}

dotenv.config({ path: __dirname + '/../.env' });

const User = require('../models/User');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Article = require('../models/Article');

const seedData = async () => {
  try {
    console.log('[Connecting to MongoDB for Seeding...]');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Connected to Database]');

    // Clear existing data
    console.log('[Purging existing collections...]');
    await User.deleteMany();
    await Category.deleteMany();
    await Author.deleteMany();
    await Article.deleteMany();

    // 1. Create Default Admin User
    console.log('[Creating Administrator User...]');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@techpulse.com',
      password: 'admin123', // Will be hashed by userSchema.pre('save')
      role: 'superadmin',
    });
    console.log(`✓ Admin created: ${adminUser.email} (Password: admin123)`);

    // 2. Create the 7 Official Categories
    console.log('[Creating 7 Core Technology Categories...]');
    const categories = await Category.create([
      {
        name: 'Software Development',
        slug: 'software-development',
        icon: '💻',
        description: 'Architecture, design patterns, algorithms, and clean coding best practices.',
      },
      {
        name: 'Artificial Intelligence & Machine Learning',
        slug: 'artificial-intelligence-machine-learning',
        icon: '🤖',
        description: 'Neural networks, generative AI, LLM fine-tuning, and machine learning pipelines.',
      },
      {
        name: 'Web and Mobile App Development',
        slug: 'web-and-mobile-app-development',
        icon: '🌐',
        description: 'Modern full-stack web engineering, React frameworks, and cross-platform mobile apps.',
      },
      {
        name: 'Cloud Computing',
        slug: 'cloud-computing',
        icon: '☁️',
        description: 'Cloud native infrastructure, serverless architectures, Kubernetes, and DevOps.',
      },
      {
        name: 'Cybersecurity',
        slug: 'cybersecurity',
        icon: '🔒',
        description: 'Enterprise security, identity management, zero-trust architectures, and encryption.',
      },
      {
        name: 'Technology & Innovation',
        slug: 'technology-and-innovation',
        icon: '💡',
        description: 'Emerging tech breakthroughs, quantum computing, IoT, and edge infrastructure.',
      },
      {
        name: 'Industry Insights',
        slug: 'industry-insights',
        icon: '📊',
        description: 'SaaS market trends, engineering leadership, tech team scaling, and corporate strategy.',
      },
    ]);
    console.log(`✓ Created ${categories.length} categories.`);

    // 3. Create Authors
    console.log('[Creating Technology Authors...]');
    const authors = await Author.create([
      {
        name: 'Rahul Sharma',
        email: 'rahul@techpulse.com',
        role: 'Staff Software Architect',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        bio: 'Over 12 years designing high-throughput distributed microservices and micro-frontends. Specializes in Node.js event-loop optimization and React internals.',
        twitter: 'https://twitter.com/rahulsharma',
        linkedin: 'https://linkedin.com/in/rahulsharma',
        github: 'https://github.com/rahulsharma',
      },
      {
        name: 'Priya Sundaram',
        email: 'priya@techpulse.com',
        role: 'Principal AI Scientist',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
        bio: 'PhD in Computer Science. Researches retrieval-augmented generation (RAG), vector indexing algorithms, and enterprise AI safety guardrails.',
        twitter: 'https://twitter.com/priyasundaram',
        linkedin: 'https://linkedin.com/in/priyasundaram',
        github: 'https://github.com/priyasundaram',
      },
      {
        name: 'Karthik Raja',
        email: 'karthik@techpulse.com',
        role: 'Security Engineering Lead',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        bio: 'Specialist in Kubernetes zero-trust mesh architectures, mutual TLS authentication, and cryptographic token verification pipelines.',
        twitter: 'https://twitter.com/karthikraja',
        linkedin: 'https://linkedin.com/in/karthikraja',
        github: 'https://github.com/karthikraja',
      },
    ]);
    console.log(`✓ Created ${authors.length} authors.`);

    // Map categories by slug for convenience
    const allCats = await Category.find();
    const catMap = {};
    allCats.forEach((c) => {
      catMap[c.slug] = c._id;
    });

    // Helper to find category ID safely
    const getCatId = (keyword) => {
      const match = allCats.find((c) => c.slug.includes(keyword) || c.name.toLowerCase().includes(keyword));
      return match ? match._id : allCats[0]._id;
    };

    // 4. Create Initial Published Articles
    console.log('[Creating Published Articles...]');
    const articles = await Article.create([
      {
        title: 'Architecting Scalable Micro-Frontends with React and Webpack Module Federation',
        slug: 'architecting-scalable-micro-frontends-react',
        excerpt:
          'How modern enterprise engineering teams decouple massive monolithic single-page applications into independently deployable, modular React domains.',
        content: `<h2>1. The Problem with Large Frontend Monoliths</h2><p>As frontend codebases swell past 500,000 lines of code, CI/CD pipeline durations soar, release coordination becomes painful, and teams frequently block one another during release cuts.</p><p>Micro-frontends solve this by extending microservices principles into the browser layer.</p><h2>2. Webpack Module Federation in Practice</h2><p>Module Federation enables dynamic runtime sharing of dependency chunks without compiling everything into a single artifact.</p>`,
        featuredImage:
          'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
        category: getCatId('software'),
        author: authors[0]._id,
        status: 'published',
        isFeatured: true,
        readTime: 7,
        publishedAt: new Date('2026-11-15T09:00:00Z'),
        seo: {
          metaTitle: 'Micro-Frontends with React and Module Federation',
          metaDescription: 'Complete architecture guide to decoupling React SPAs with Webpack Module Federation.',
        },
      },
      {
        title: 'Building Production-Ready Retrieval-Augmented Generation (RAG) Systems with Vector Databases',
        slug: 'building-production-ready-rag-systems',
        excerpt:
          'A practical guide to implementing hybrid semantic search, context window chunking, and embedding reranking for enterprise LLM applications.',
        content: `<h2>1. Why Vector Embeddings Need Hybrid Search</h2><p>Pure vector cosine distance often fails on domain-specific keywords and serial numbers. Production RAG pipelines blend sparse BM25 keyword search with dense embedding vectors.</p><h2>2. Reranking Pipelines</h2><p>Cross-encoders evaluate the top 50 retrieved chunks to guarantee contextual relevance before prompting the LLM.</p>`,
        featuredImage:
          'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
        category: getCatId('artificial'),
        author: authors[1]._id,
        status: 'published',
        isFeatured: true,
        readTime: 9,
        publishedAt: new Date('2026-11-12T14:30:00Z'),
        seo: {
          metaTitle: 'Production-Ready RAG Architectures with Vector Databases',
          metaDescription: 'Implement enterprise retrieval-augmented generation with vector embeddings and rerankers.',
        },
      },
      {
        title: 'Zero-Trust Cloud Security: Implementing Mutual TLS and Ephemeral JWT Tokens in Express.js',
        slug: 'zero-trust-cloud-security-express-jwt',
        excerpt:
          'Fortify your Node.js microservices against man-in-the-middle exploits by enforcing strict service-to-service identity checks and cryptographic key rotation.',
        content: `<h2>1. Beyond Perimeter Firewalls</h2><p>Zero-trust mandates that no network packet inside a virtual private cloud is trusted implicitly. Every request must present valid mTLS client certificates.</p><h2>2. Short-Lived Token Lifecycles</h2><p>Tokens should expire within 15 minutes, paired with encrypted refresh cookies stored in Redis.</p>`,
        featuredImage:
          'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
        category: getCatId('cyber'),
        author: authors[2]._id,
        status: 'published',
        isFeatured: true,
        readTime: 6,
        publishedAt: new Date('2026-11-10T11:15:00Z'),
        seo: {
          metaTitle: 'Zero-Trust Cloud Security in Node.js & Express',
          metaDescription: 'Secure your microservices with mutual TLS and ephemeral JWT token architectures.',
        },
      },
      {
        title: 'Optimizing Node.js Event Loop Throughput: Diagnosing Blocked Threads and Memory Leaks',
        slug: 'optimizing-nodejs-event-loop-throughput',
        excerpt:
          'Deep dive into Node.js libuv threadpool performance, profiling heap dumps with Chrome DevTools, and resolving high latency micro-spikes.',
        content: `<h2>1. Understanding the 6 Event Loop Phases</h2><p>From timers and pending callbacks to poll and check phases, synchronous blocking in any phase starves network throughput across all connections.</p><h2>2. Heap Dump Analysis</h2><p>Using v8 heap profiling snapshots to isolate uncollected closure references.</p>`,
        featuredImage:
          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
        category: getCatId('software'),
        author: authors[0]._id,
        status: 'published',
        isFeatured: false,
        readTime: 8,
        publishedAt: new Date('2026-11-08T16:45:00Z'),
      },
      {
        title: 'The Evolution of Cross-Platform Engineering: Comparing React Native Fabric and Flutter 3',
        slug: 'react-native-fabric-vs-flutter-3',
        excerpt:
          'An in-depth benchmark analysis of JSI bridgeless rendering, Hermes garbage collection cycles, and native GPU rendering pipelines.',
        content: `<h2>1. Bridgeless JSI Architecture</h2><p>JavaScript Interface (JSI) replaces legacy JSON serialized asynchronous bridges with direct C++ memory pointers, allowing 120 FPS animations on mobile devices.</p>`,
        featuredImage:
          'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=800&q=80',
        category: getCatId('mobile'),
        author: authors[1]._id,
        status: 'published',
        isFeatured: false,
        readTime: 6,
        publishedAt: new Date('2026-11-05T08:20:00Z'),
      },
      {
        title: 'Multi-Region Kubernetes Deployments: Achieving Active-Active High Availability on AWS and Azure',
        slug: 'multi-region-kubernetes-deployments',
        excerpt:
          'Design blueprints for global traffic management with Route53, cross-cluster mesh orchestration using Istio, and state replication challenges.',
        content: `<h2>1. Geo-DNS Routing Strategies</h2><p>Latency-based DNS routing with health-check automatic failover guarantees 99.999% uptime across catastrophic cloud data-center outages.</p>`,
        featuredImage:
          'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
        category: getCatId('cloud'),
        author: authors[2]._id,
        status: 'published',
        isFeatured: false,
        readTime: 10,
        publishedAt: new Date('2026-11-01T12:00:00Z'),
      },
    ]);
    console.log(`✓ Created ${articles.length} published articles.`);

    console.log('\n[🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!]');
    process.exit(0);
  } catch (error) {
    console.error('\n[❌ Database Seeding Error]:', error);
    process.exit(1);
  }
};

seedData();
