import { MongoClient } from 'mongodb'
import { createApp } from './api.js'

const db = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',
  {serverSelectionTimeoutMS:5000})
try {
  await db.connect()
  createApp(db.db('patchboard').collection('issues')).listen(3000,'127.0.0.1',
    () => console.log('Open http://127.0.0.1:3000'))
} catch {
  console.error('Cannot connect to MongoDB. Check the service and MONGODB_URI.')
  await db.close()
  process.exitCode = 1
}
