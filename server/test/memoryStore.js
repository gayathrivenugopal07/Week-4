// Test-only store. Production uses MongoDB in server/store.js.
import { randomUUID } from 'node:crypto';

export function createMemoryStore() {
  const users = [];
  const posts = [];
  const author = id => {
    const user = users.find(item => item.id === id);
    return { id, name: user.name };
  };
  function postById(id) { return posts.find(post => post.id === id); }
  return {
    async findUserByEmail(email) { return users.find(user => user.email === email) || null; },
    async createUser(data) {
      const user = { id: randomUUID(), ...data };
      users.push(user);
      return user;
    },
    async findUserById(id) { return users.find(user => user.id === id) || null; },
    async listPosts() { return structuredClone(posts); },
    async createPost(userId, text) {
      const post = { id: randomUUID(), author: author(userId), text, createdAt: new Date().toISOString(), likes: [], comments: [] };
      posts.unshift(post);
      return structuredClone(post);
    },
    async setLike(id, userId, liked) {
      const post = postById(id);
      if (!post) return null;
      post.likes = post.likes.filter(id => id !== userId);
      if (liked) post.likes.push(userId);
      return structuredClone(post);
    },
    async addComment(id, userId, text) {
      const post = postById(id);
      if (!post) return null;
      post.comments.push({ id: randomUUID(), author: author(userId), text, createdAt: new Date().toISOString() });
      return structuredClone(post);
    }
  };
}
