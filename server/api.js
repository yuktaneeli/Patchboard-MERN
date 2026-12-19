import express from 'express'
import { ObjectId } from 'mongodb'

export function createApp(collection) {
  const app = express()
  app.use(express.json({limit:'8kb'}))
  app.use(express.static('public'))

  app.get('/api/issues', async (_,res) => {
    res.json(await collection.find().sort({_id:-1}).toArray())
  })

  app.post('/api/issues', async (req,res) => {
    const {title,device,priority} = req.body ?? {}
    const valid = (value,max) => typeof value === 'string' && value.trim() && value.trim().length <= max
    if (!valid(title,100) || !valid(device,40) || !['High','Medium','Low'].includes(priority))
      return res.status(400).json({error:'Enter a fix, device and valid priority.'})
    const issue = {title:title.trim(),device:device.trim(),priority,done:false}
    const result = await collection.insertOne(issue)
    res.status(201).json({...issue,_id:result.insertedId})
  })

  app.patch('/api/issues/:id', async (req,res) => {
    const {done} = req.body ?? {}
    if (!ObjectId.isValid(req.params.id) || typeof done !== 'boolean')
      return res.status(400).json({error:'Invalid issue ID or status.'})
    const updated = await collection.findOneAndUpdate(
      {_id:new ObjectId(req.params.id)}, {$set:{done}}, {returnDocument:'after'})
    if (!updated) return res.status(404).json({error:'Issue missing. Refresh the page.'})
    res.json(updated)
  })

  app.use((err,req,res,next) => {
    if (err.status === 400 || err.status === 413)
      return res.status(err.status).json({error:'Invalid or oversized request.'})
    res.status(500).json({error:'Storage unavailable. Try again.'})
  })
  return app
}
