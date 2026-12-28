import React, { useState, useEffect } from 'react';
import { api } from './api.js';

const TOKEN_KEY = 'campus_feed_token';

function Avatar({ name }) {
  return <span className="avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>;
}

function dateLabel(date) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  }).format(new Date(date));
}

function AuthForm({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [fields, setFields] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const session = await api(register ? '/auth/register' : '/auth/login', {
        method: 'POST', body: register ? fields : { email: fields.email, password: fields.password }
      });
      onLogin(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  function field(key) {
    return { value: fields[key], onChange: e => setFields(old => ({ ...old, [key]: e.target.value })) };
  }

  return (
    <main className="auth-layout">
      <section className="intro">
        <span className="intro-icon" aria-hidden="true">C</span>
        <h1>A little more connected.</h1>
        <p>Campus Feed is a simple place to share an update, cheer on classmates and join a conversation.</p>
        <div className="intro-preview">
          <div className="person"><Avatar name="Campus" /><div><strong>Campus community</strong><small>Start a conversation</small></div></div>
          <p>What's new with you today?</p>
        </div>
      </section>
      <section className="card auth-card">
        <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
        <p className="muted">{register ? 'Join the community in a few steps.' : 'Log in to see what everyone is sharing.'}</p>
        <form onSubmit={submit}>
          {register && <label>Full name<input {...field('name')} maxLength={60} autoComplete="name" required /></label>}
          <label>Email address<input {...field('email')} type="email" autoComplete="email" required /></label>
          <label>Password<input {...field('password')} type="password" minLength={register ? 8 : undefined}
            autoComplete={register ? 'new-password' : 'current-password'} required /></label>
          {register && <small>Use at least 8 characters.</small>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={busy}>{busy ? 'Please wait...' : register ? 'Create account' : 'Log in'}</button>
        </form>
        <p className="switch">{register ? 'Already registered?' : 'New to Campus Feed?'} <button className="link" onClick={() => { setRegister(!register); setError(''); setFields({ name: '', email: '', password: '' }); }} disabled={busy}>
          {register ? 'Log in' : 'Create an account'}
        </button></p>
      </section>
    </main>
  );
}

function PostCard({ post, user, onLike, onComment }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showComments, setShowComments] = useState(post.comments.length > 0);
  const liked = post.likes.includes(user.id);

  async function action(fn) {
    setBusy(true);
    setError('');
    try { await fn(); } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    action(async () => { await onComment(post.id, text); setText(''); });
  }

  return (
    <article className="card post">
      <header className="person"><Avatar name={post.author.name}/><div><strong>{post.author.name}</strong><small>{dateLabel(post.createdAt)}</small></div></header>
      <p className="post-text">{post.text}</p>
      <div className="post-actions">
        <button className={'action ' + (liked ? 'liked' : '')} aria-pressed={liked} disabled={busy}
          onClick={() => action(() => onLike(post.id, !liked))}>{liked ? '♥' : '♡'} {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}</button>
        <button className="action" aria-expanded={showComments} onClick={() => setShowComments(old => !old)}>
          <span aria-hidden="true">▤</span> {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
        </button>
      </div>
      {showComments && <div className="comment-area">
        {post.comments.map(comment => <div key={comment.id} className="comment">
          <Avatar name={comment.author.name}/><div><strong>{comment.author.name}</strong><p>{comment.text}</p></div>
        </div>)}
        <form className="comment-form" onSubmit={submit}>
          <input aria-label="Write a comment" placeholder="Write a comment..." value={text} onChange={e => setText(e.target.value)} maxLength={300}/>
          <button className="primary" disabled={busy || !text.trim()}>Send</button>
        </form>
      </div>}
      {error && <p className="error" role="alert">{error}</p>}
    </article>
  );
}

function Feed({ user, request }) {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try { setPosts(await request('/posts')); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const post = await request('/posts', { method: 'POST', body: { text } });
      setPosts(old => [post, ...old]);
      setText('');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function update(path, method, body) {
    const updated = await request(path, { method, body });
    setPosts(old => old.map(post => post.id === updated.id ? updated : post));
  }

  return <main className="feed-layout">
    <aside className="sidebar">
      <section className="card profile">
        <Avatar name={user.name}/><h2>{user.name}</h2><p className="muted">Campus Feed member</p>
        <div className="stat"><strong>{posts.filter(p => p.author.id === user.id).length}</strong><span>Your recent posts</span></div>
      </section>
      <section className="card sidebar-note"><h3>Community reminder</h3><p>Be kind, keep posts respectful and avoid sharing private information.</p></section>
    </aside>
    <section className="feed">
      <div className="feed-heading"><div><h1>News feed</h1><p className="muted">See what your community is sharing.</p></div><button className="secondary" onClick={load} disabled={loading || busy}>Reload</button></div>
      <form className="card composer" onSubmit={create}>
        <div className="composer-row"><Avatar name={user.name}/><textarea aria-label="Write a post" placeholder={'What’s on your mind, ' + user.name.split(' ')[0] + '?'} value={text} onChange={e => setText(e.target.value)} maxLength={500}/></div>
        <div className="composer-bottom"><small>{text.length}/500 characters</small><button className="primary" disabled={busy || !text.trim()}>{busy ? 'Posting...' : 'Share post'}</button></div>
      </form>
      {error && <p className="error card" role="alert">{error}</p>}
      {loading ? <p className="card muted" role="status">Loading your feed...</p> :
        posts.length === 0 ? <p className="card muted">No posts yet. Share the first update!</p> :
        posts.map(post => <PostCard key={post.id} post={post} user={user}
          onLike={(id, liked) => update('/posts/' + id + '/like', 'PUT', { liked })}
          onComment={(id, comment) => update('/posts/' + id + '/comments', 'POST', { text: comment })}/>)}
    </section>
  </main>;
}

export default function App() {
  const [token, setToken] = useState(() => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } });
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));
  const [sessionError, setSessionError] = useState('');

  function logOut() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* In-memory login still works if storage is blocked. */ }
    setToken(null); setUser(null);
  }

  async function request(path, options = {}) {
    try { return await api(path, { ...options, token }); }
    catch (err) { if (err.status === 401) logOut(); throw err; }
  }

  useEffect(() => {
    if (!token) { setChecking(false); return; }
    api('/auth/me', { token }).then(setUser).catch(err => {
      setSessionError(err.status === 401 ? 'Please log in again.' : 'Could not verify the session. Log in again.');
      logOut();
    }).finally(() => setChecking(false));
  }, []);

  function onLogin(session) {
    try { localStorage.setItem(TOKEN_KEY, session.token); } catch { /* Session lasts until refresh when storage is unavailable. */ }
    setToken(session.token); setUser(session.user); setSessionError('');
  }

  return <>
    <header className="topbar"><div className="nav-inner">
      <div className="brand"><span className="brand-mark" aria-hidden="true">C</span> Campus Feed</div>
      {user && <div className="nav-user"><span>{user.name}</span><button className="secondary" onClick={logOut}>Log out</button></div>}
    </div></header>
    {checking ? <p className="loading" role="status">Checking session...</p> : user ? <Feed key={user.id} user={user} request={request}/> : <>
      {sessionError && <p className="session-error error" role="alert">{sessionError}</p>}
      <AuthForm onLogin={onLogin}/>
    </>}
    <footer>Campus Feed &middot; MERN Capstone Project</footer>
  </>;
}
