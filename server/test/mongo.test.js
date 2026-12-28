import {before,after,test} from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {MongoMemoryServer} from 'mongodb-memory-server-core';
import {createApp} from '../app.js';
import {mongoStore} from '../store.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
let mongo,server,base,alice,bob,postId;
const jwtSecret='mongo-test-secret-at-least-32-bytes-long';
function start(){const app=createApp({store:mongoStore,jwtSecret,rateLimits:false});server=app.listen(0);base='http://127.0.0.1:'+server.address().port+'/api';}
async function call(path,method='GET',body,token){const headers={};if(body!==undefined)headers['Content-Type']='application/json';if(token)headers.Authorization='Bearer '+token;const r=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,body:await r.json()};}
before(async()=>{mongo=await MongoMemoryServer.create({binary:{version:'7.0.24'}});await mongoose.connect(mongo.getUri());await Promise.all([User.init(),Post.init()]);start();});
after(async()=>{if(server?.listening)await new Promise(resolve=>server.close(resolve));await mongoose.disconnect();await mongo?.stop();});
test('MongoDB registration, password hashing, shared posts, unique likes and comments',async()=>{
 const a=await call('/auth/register','POST',{name:'Alice',email:'alice@example.test',password:'MongoDemo123!'});assert.equal(a.status,201);alice=a.body.token;
 const b=await call('/auth/register','POST',{name:'Bob',email:'bob@example.test',password:'MongoDemo123!'});assert.equal(b.status,201);bob=b.body.token;
 assert.equal((await call('/auth/register','POST',{name:'Other',email:'ALICE@example.test',password:'MongoDemo123!'})).status,409);
 const stored=await User.findOne({email:'alice@example.test'});assert.notEqual(stored.passwordHash,'MongoDemo123!');
 const post=await call('/posts','POST',{text:'MongoDB-backed campus update'},alice);assert.equal(post.status,201);postId=post.body.id;assert.ok(await Post.findById(postId));
 const visible=await call('/posts','GET',undefined,bob);assert.equal(visible.body[0].author.name,'Alice');
 await Promise.all(Array.from({length:5},()=>call('/posts/'+postId+'/like','PUT',{liked:true},bob)));
 let doc=await Post.findById(postId);assert.equal(doc.likes.length,1);
 await call('/posts/'+postId+'/like','PUT',{liked:true},alice);await call('/posts/'+postId+'/like','PUT',{liked:false},bob);doc=await Post.findById(postId);assert.equal(doc.likes.length,1);
 const c=await call('/posts/'+postId+'/comments','POST',{text:'Comment from Bob'},bob);assert.equal(c.status,201);assert.equal(c.body.comments[0].author.name,'Bob');assert.equal(c.body.comments[0].text,'Comment from Bob');
});
test('MongoDB data remains after API restart and database reconnect',async()=>{
 await new Promise(resolve=>server.close(resolve));const uri=mongo.getUri();await mongoose.disconnect();await mongoose.connect(uri);start();
 const feed=await call('/posts','GET',undefined,bob);assert.equal(feed.status,200);assert.equal(feed.body[0].id,postId);assert.equal(feed.body[0].comments[0].text,'Comment from Bob');assert.equal(feed.body[0].likes.length,1);
});
test('MongoDB invalid targets, malformed auth and readiness fail cleanly',async()=>{
 assert.equal((await call('/posts/not-an-id/like','PUT',{liked:true},bob)).status,404);
 assert.equal((await call('/posts/not-an-id/comments','POST',{text:'Hi'},bob)).status,404);
 const bad=await fetch(base+'/posts',{headers:{Authorization:'Bearer '+bob+' extra'}});assert.equal(bad.status,401);
 const uri=mongo.getUri();await mongoose.disconnect();assert.equal((await call('/health')).status,503);await mongoose.connect(uri);assert.equal((await call('/health')).status,200);
});
