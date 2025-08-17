import Post from '../models/Post.js';

const createPost = async (req, res) => {
  const { title, content } = req.body;
  const post = new Post({
    title,
    content,
    author: req.user._id,
  });
  const createdPost = await post.save();
  res.status(201).json(createdPost);
};

const getPosts = async (req, res) => {
  const posts = await Post.find({}).populate('author', 'username');
  res.json({ posts});
};

const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'username');
  if (post) {
    res.json(post);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
};

const updatePost = async (req, res) => {
  const { title, content } = req.body;
  const post = await Post.findById(req.params.id);
  if (post && post.author.toString() === req.user._id.toString()) {
    post.title = title || post.title;
    post.content = content || post.content;
    const updatedPost = await post.save();
    res.json(updatedPost);
  } else {
    res.status(404).json({ message: 'Post not found or unauthorized' });
  }
};

const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (post && post.author.toString() === req.user._id.toString()) {
    await Post.deleteOne({ _id: post._id });
    res.json({ message: 'Post removed' });
  } else {
    res.status(404).json({ message: 'Post not found or unauthorized' });
  }
};

const likePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (post) {
    if (post.likes.includes(req.user._id)) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
      await post.save();
      return res.status(200).json({ message: 'Post unliked' });
    } else {
      post.likes.push(req.user._id);
      await post.save();
      return res.status(200).json({ message: 'Post liked' });
    }
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
};

export { createPost, getPosts, getPostById, updatePost, deletePost, likePost };