const Article = require('../models/Article');
const Category = require('../models/Category');

// @desc    Get published articles with search, category filtering & pagination
// @route   GET /api/articles
// @access  Public
exports.getArticles = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 6;
    const startIndex = (page - 1) * limit;

    // Filter criteria: only published articles visible publicly
    const query = { status: 'published' };

    // Filter by Category Slug
    if (req.query.category && req.query.category !== 'all') {
      const categoryDoc = await Category.findOne({ slug: req.query.category });
      if (categoryDoc) {
        query.category = categoryDoc._id;
      }
    }

    // Keyword Search
    if (req.query.search && req.query.search.trim()) {
      query.$or = [
        { title: { $regex: req.query.search.trim(), $options: 'i' } },
        { excerpt: { $regex: req.query.search.trim(), $options: 'i' } },
      ];
    }

    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .populate('category', 'name slug icon')
      .populate('author', 'name role avatar')
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: articles.length,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
      data: articles,
    });
  } catch (error) {
    console.error('[getArticles Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single published article by slug
// @route   GET /api/articles/:slug
// @access  Public
exports.getArticleBySlug = async (req, res) => {
  try {
    const article = await Article.findOne({
      slug: req.params.slug,
      status: 'published',
    })
      .populate('category', 'name slug icon description')
      .populate('author', 'name role avatar bio twitter linkedin github')
      .populate('tags', 'name slug');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured articles
// @route   GET /api/articles/featured
// @access  Public
exports.getFeaturedArticles = async (req, res) => {
  try {
    const articles = await Article.find({
      status: 'published',
      isFeatured: true,
    })
      .populate('category', 'name slug')
      .populate('author', 'name role avatar')
      .sort({ publishedAt: -1 })
      .limit(4);

    res.status(200).json({ success: true, count: articles.length, data: articles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get related articles by category
// @route   GET /api/articles/:slug/related
// @access  Public
exports.getRelatedArticles = async (req, res) => {
  try {
    const currentArticle = await Article.findOne({ slug: req.params.slug });
    if (!currentArticle) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const related = await Article.find({
      _id: { $ne: currentArticle._id },
      category: currentArticle.category,
      status: 'published',
    })
      .populate('category', 'name slug')
      .populate('author', 'name role avatar')
      .limit(3);

    res.status(200).json({ success: true, count: related.length, data: related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Previous and Next navigation articles
// @route   GET /api/articles/:slug/navigation
// @access  Public
exports.getArticleNavigation = async (req, res) => {
  try {
    const current = await Article.findOne({ slug: req.params.slug, status: 'published' });
    if (!current) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const prev = await Article.findOne({
      status: 'published',
      publishedAt: { $lt: current.publishedAt || current.createdAt },
    })
      .sort({ publishedAt: -1 })
      .select('title slug');

    const next = await Article.findOne({
      status: 'published',
      publishedAt: { $gt: current.publishedAt || current.createdAt },
    })
      .sort({ publishedAt: 1 })
      .select('title slug');

    res.status(200).json({ success: true, data: { prev, next } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ==========================================================================
   ADMIN CONTROLLER ENDPOINTS (PROTECTED VIA JWT AUTH)
   ========================================================================== */

// @desc    Get all articles (including drafts & scheduled) for admin CMS table
// @route   GET /api/admin/articles
// @access  Private (Admin)
exports.getAdminArticles = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const query = {};

    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    if (req.query.search && req.query.search.trim()) {
      query.title = { $regex: req.query.search.trim(), $options: 'i' };
    }

    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .populate('category', 'name slug')
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
      data: articles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single article by ID (for admin editing)
// @route   GET /api/admin/articles/:id
// @access  Private (Admin)
exports.getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('author', 'name email')
      .populate('tags', 'name slug');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new article
// @route   POST /api/admin/articles
// @access  Private (Admin)
exports.createArticle = async (req, res) => {
  try {
    const article = await Article.create(req.body);
    res.status(201).json({ success: true, data: article });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update article
// @route   PUT /api/admin/articles/:id
// @access  Private (Admin)
exports.updateArticle = async (req, res) => {
  try {
    const article = await Article.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete article
// @route   DELETE /api/admin/articles/:id
// @access  Private (Admin)
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    await article.deleteOne();
    res.status(200).json({ success: true, message: 'Article deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard metrics (Total, Published, Draft, Scheduled counts)
// @route   GET /api/admin/dashboard/stats
// @access  Private (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    const total = await Article.countDocuments();
    const published = await Article.countDocuments({ status: 'published' });
    const draft = await Article.countDocuments({ status: 'draft' });
    const scheduled = await Article.countDocuments({ status: 'scheduled' });
    const categoriesCount = await Category.countDocuments();
    const authorsCount = await Author.countDocuments();

    // Recent 5 articles for activity feed
    const recentArticles = await Article.find()
      .populate('category', 'name')
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        total,
        published,
        draft,
        scheduled,
        categoriesCount,
        authorsCount,
      },
      recentArticles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
