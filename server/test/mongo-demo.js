// Local test/demo only. Temporary MongoDB is removed when this process exits.
import {MongoMemoryServer} from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createApp} from '../app.js';
import {mongoStore} from '../store.js';
import User from '../models/User.js';
const db=await MongoMemoryServer.create({binary:{version:'7.0.24'}});
await mongoose.connect(db.getUri());await User.init();
const app=createApp({store:mongoStore,jwtSecret:randomBytes(32).toString('hex'),staticDir:fileURLToPath(new URL('../../client/dist',import.meta.url))});
const port=Number(process.env.PORT||5000);
const server=app.listen(port,'0.0.0.0',()=>console.log(`Temporary real MongoDB demo on port ${port}; data resets on shutdown.`));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(async()=>{await mongoose.disconnect();await db.stop();process.exit(0);}));
