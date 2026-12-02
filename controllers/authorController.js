const Author = require('../models/Author');
const Article = require('../models/Article');

// @desc    Get all authors
// @route   GET /api/authors
// @access  Public
exports.getAuthors = async (req, res) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: authors.length, data: authors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get author by ID
// @route   GET /api/authors/:id
// @access  Public
exports.getAuthorById = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    res.status(200).json({ success: true, data: author });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new author
// @route   POST /api/admin/authors
// @access  Private (Admin)
exports.createAuthor = async (req, res) => {
  try {
    const author = await Author.create(req.body);
    res.status(201).json({ success: true, data: author });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update author
// @route   PUT /api/admin/authors/:id
// @access  Private (Admin)
exports.updateAuthor = async (req, res) => {
  try {
    const author = await Author.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    res.status(200).json({ success: true, data: author });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete author
// @route   DELETE /api/admin/authors/:id
// @access  Private (Admin)
exports.deleteAuthor = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }

    const articleCount = await Article.countDocuments({ author: author._id });
    if (articleCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete author. Associated with ${articleCount} articles.`,
      });
    }

    await author.deleteOne();
    res.status(200).json({ success: true, message: 'Author removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
