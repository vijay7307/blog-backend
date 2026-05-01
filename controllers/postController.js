import mongoose from 'mongoose';
import Post from '../models/Post.js';

const authorSelect = '_id username email role';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const canManagePost = (post, user) =>
  post.author.toString() === String(user.id) || user.role === 'admin';

const populateAuthor = (query) => query.populate('author', authorSelect);

export const getPosts = async (_req, res) => {
  try {
    const posts = await populateAuthor(Post.find()).sort({ createdAt: -1 });

    return res.status(200).json({
      count: posts.length,
      posts,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch posts.',
      error: error.message,
    });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await populateAuthor(Post.findById(id));

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    return res.status(200).json({ post });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch the post.',
      error: error.message,
    });
  }
};

export const createPost = async (req, res) => {
  try {
    const title = (req.body.title || '').trim();
    const content = (req.body.content || '').trim();

    if (!title || !content) {
      return res.status(400).json({
        message: 'Title and content are required.',
      });
    }

    const post = await Post.create({
      title,
      content,
      author: req.user.id,
    });

    const createdPost = await populateAuthor(Post.findById(post._id));

    return res.status(201).json({
      message: 'Post created successfully.',
      post: createdPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to create the post.',
      error: error.message,
    });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const title = (req.body.title || '').trim();
    const content = (req.body.content || '').trim();

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    if (!title || !content) {
      return res.status(400).json({
        message: 'Title and content are required.',
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (!canManagePost(post, req.user)) {
      return res.status(403).json({
        message: 'You are not authorized to update this post.',
      });
    }

    post.title = title;
    post.content = content;

    await post.save();

    const updatedPost = await populateAuthor(Post.findById(id));

    return res.status(200).json({
      message: 'Post updated successfully.',
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to update the post.',
      error: error.message,
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (!canManagePost(post, req.user)) {
      return res.status(403).json({
        message: 'You are not authorized to delete this post.',
      });
    }

    await post.deleteOne();

    return res.status(200).json({
      message: 'Post deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to delete the post.',
      error: error.message,
    });
  }
};
