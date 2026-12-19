import test from 'node:test'
import assert from 'node:assert/strict'
import { MongoClient,ObjectId } from 'mongodb'
import { createApp } from './api.js'

test('issue lifecycle and validation', async t=>{
  const client = new MongoClient(process.env.TEST_URI || 'mongodb://127.0.0.1:27017')
  const collection = client.db('patchboard_test').collection('test_'+new ObjectId())
  const server = createApp(collection).listen(0,'127.0.0.1')
  t.after(async ()=>{
    server.close()
    try { await collection.drop() } finally { await client.close() }
  })
  await new Promise(resolve=>server.once('listening',resolve))
  const url = 'http://127.0.0.1:'+server.address().port+'/api/issues'
  async function send(method,path,data,status) {
    const response = await fetch(url+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    assert.equal(response.status,status)
    return response.json()
  }
  const input = {title:' Update OS ',device:'Laptop',priority:'High'}
  for (const invalid of [{title:' '},{priority:'Other'},{device:'x'.repeat(41)}])
    await send('POST','',{...input,...invalid},400)
  const issue = await send('POST','',{...input,done:true},201)
  assert.equal(issue.title,'Update OS')
  assert.equal(issue.done,false)
  await send('PATCH','/bad',{done:true},400)
  await send('PATCH','/'+new ObjectId(),{done:true},404)
  await send('PATCH','/'+issue._id,{done:'false'},400)
  for (const done of [true,false]) {
    await send('PATCH','/'+issue._id,{done},200)
    assert.deepEqual(await send('GET','',undefined,200),[{...issue,done}])
  }
})
