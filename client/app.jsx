import React, {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './app.css'

async function request(path='',method='GET',data) {
  const response = await fetch('/api/issues'+path,{
    method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
  })
  const result = await response.json()
  if (!response.ok) throw Error(result.error)
  return result
}

function App() {
  const [items,setItems] = useState([])
  const [filter,setFilter] = useState('Open')
  const [search,setSearch] = useState('')
  const [busy,setBusy] = useState(true)
  const [error,setError] = useState('')
  const [ready,setReady] = useState(false)
  const [errors,setErrors] = useState({title:'',device:''})
  const [counts,setCounts] = useState({title:0,device:0})

  async function run(action) {
    setBusy(true)
    setError('')
    try { await action() }
    catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  useEffect(()=>{
    run(async ()=>{
      setItems(await request())
      setReady(true)
    })
  },[])

  function add(event) {
    event.preventDefault()
    const form = event.currentTarget
    // Reset errors
    setErrors({title:'',device:''})
    // Validate
    const {title,device} = Object.fromEntries(new FormData(form))
    let valid = true
    if (!title.trim()) {
      setErrors(prev=>({...prev,title:'Fix is required'}))
      valid = false
    } else if (title.trim().length > 100) {
      setErrors(prev=>({...prev,title:'Max 100 characters'}))
      valid = false
    }
    if (!device.trim()) {
      setErrors(prev=>({...prev,device:'Device is required'}))
      valid = false
    } else if (device.trim().length > 40) {
      setErrors(prev=>({...prev,device:'Max 40 characters'}))
      valid = false
    }
    if (!valid) return
    run(async ()=>{
      const created = await request('','POST',{title:title.trim(),device:device.trim(),priority:form.priority.value,done:false})
      setErrors({title:'',device:''})
      setCounts(prev=>({...prev,title:0,device:0}))
      setItems([created,...items])
      setFilter('Open')
      form.reset()
    })
  }
  function toggle(item) {
    run(async ()=>{
      const saved = await request('/'+item._id,'PATCH',{done:!item.done})
      setItems(items.map(i=>i._id===saved._id?saved:i))
    })
  }
  const q = search.trim().toLowerCase()
  const found = items.filter(i=>!q || i.title.toLowerCase().includes(q) || i.device.toLowerCase().includes(q))
  const open = found.filter(i=>!i.done)
  const groups = {Open:open,'High priority':open.filter(i=>i.priority==='High'),Resolved:found.filter(i=>i.done)}
  return <main>
    <header><b>◈ &nbsp;Patchboard</b><small>LOCAL WORKSPACE</small></header>
    <h1>Security fixes</h1>
    <p>Track what needs attention across your devices.</p>
    <form onSubmit={add} noValidate>
      <div className="field">
        <label>Fix<input name="title" required maxLength="100" placeholder="Update browser" onChange={e=>{setCounts(prev=>({...prev,title:e.target.value.length})); setErrors(prev=>({...prev,title:''}))}}/></label>
        {errors.title && <div className="error">{errors.title}</div>}
        <span className="counter">{counts.title}/100</span>
      </div>
      <div className="field">
        <label>Device<input name="device" required maxLength="40" placeholder="Lab laptop" onChange={e=>{setCounts(prev=>({...prev,device:e.target.value.length})); setErrors(prev=>({...prev,device:''}))}}/></label>
        {errors.device && <div className="error">{errors.device}</div>}
        <span className="counter">{counts.device}/40</span>
      </div>
      <div className="field">
        <label>Priority<select name="priority" defaultValue="Medium"><option>High</option><option>Medium</option><option>Low</option></select></label>
      </div>
      <button disabled={busy||!ready}>+ Add fix</button>
    </form>
    {error && <p role="alert">{error} {!ready && <button onClick={()=>location.reload()}>Retry</button>}</p>}
    {ready ? <>
      <div className="search">
        <label>Search<input name="q" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search device or title"/></label>
        {search && <button type="button" onClick={()=>setSearch('')}>Clear</button>}
      </div>
      <nav>{Object.keys(groups).map(key=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{key} · {groups[key].length}</button>)}</nav>
      <section>{groups[filter].map(i=><article key={i._id}>
        <span className={i.priority}>{i.priority}</span>
        <div><strong>{i.title}</strong><p>{i.device}</p></div>
        <button disabled={busy} onClick={()=>toggle(i)}>{i.done?'Reopen':'Resolve'}</button>
      </article>)}
      {!groups[filter].length && <footer>{!items.length?'Add your first fix above.':q?'No matching issues found.':'No fixes in this view.'}</footer>}</section>
    </> : !error && <p>Loading…</p>}
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
