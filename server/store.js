import mongoose from 'mongoose';
import User from './models/User.js';
import Post from './models/Post.js';

// Convert database documents into the small JSON format used by the React app.
const publicAuthor = (user) => ({
  id: user?._id?.toString() || '',
  name: user?.name || 'Unknown user'
});

function formatPost(post) {
  return {
    id: post._id.toString(),
    author: publicAuthor(post.author),
    text: post.text,
    likes: post.likes.map(String),
    comments: post.comments.map(comment => ({
      id: comment._id.toString(),
      author: publicAuthor(comment.author),
      text: comment.text,
      createdAt: comment.createdAt
    })),
    createdAt: post.createdAt
  };
}

function populate(query) {
  return query.populate('author', 'name').populate('comments.author', 'name').lean();
}

export const mongoStore = {
  isReady() { return mongoose.connection.readyState === 1; },
  async findUserByEmail(email) {
    const user = await User.findOne({ email }).lean();
    return user && { id: String(user._id), name: user.name, email: user.email, passwordHash: user.passwordHash };
  },

  async createUser(data) {
    const user = await User.create(data);
    return { id: String(user._id), name: user.name, email: user.email };
  },

  async findUserById(id) {
    if (!mongoose.isValidObjectId(id)) return null;
    const user = await User.findById(id).select('name email').lean();
    return user && { id: String(user._id), name: user.name, email: user.email };
  },

  async listPosts() {
    const posts = await populate(Post.find().sort({ createdAt: -1, _id: -1 }).limit(100));
    return posts.map(formatPost);
  },

  async createPost(userId, text) {
    const post = await Post.create({ author: userId, text });
    return formatPost(await populate(Post.findById(post._id)));
  },

  async setLike(postId, userId, liked) {
    if (!mongoose.isValidObjectId(postId)) return null;
    const update = liked ? { $addToSet: { likes: userId } } : { $pull: { likes: userId } };
    const post = await populate(Post.findByIdAndUpdate(postId, update, { new: true }));
    return post && formatPost(post);
  },

  async addComment(postId, userId, text) {
    if (!mongoose.isValidObjectId(postId)) return null;
    const post = await populate(Post.findByIdAndUpdate(
      postId, { $push: { comments: { author: userId, text } } },
      { new: true, runValidators: true }
    ));
    return post && formatPost(post);
  }
};
