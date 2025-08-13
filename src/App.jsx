import React, { useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'

function renderTree(node) {
  if (!node) return <span>(empty)</span>
  function Recur({ n }) {
    return (
      <li>
        {n.value}
        {(n.left || n.right) && (
          <ul className="tree">
            {n.left && <Recur n={n.left} />}
            {n.right && <Recur n={n.right} />}
          </ul>
        )}
      </li>
    )
  }
  return (
    <ul className="tree">
      <Recur n={node} />
    </ul>
  )
}

export default function App() {
  const [numbers, setNumbers] = useState('8, 3, 10, 1, 6, 14, 4, 7, 13')
  const [bst, setBst] = useState(null)
  const [balanced, setBalanced] = useState(null)
  const [status, setStatus] = useState('')
  const [history, setHistory] = useState([])

  async function submit() {
    setStatus('Processing…')
    try {
      const res = await fetch(`${API}/process-numbers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numbers })
      })
      const data = await res.json()
      setBst(data.bst)
      setBalanced(data.balancedBst)
      setStatus('Done.')
    } catch (e) {
      console.error(e)
      setStatus('Failed. Check console/backend.')
    }
  }

  async function loadPrev() {
    setStatus('Loading previous…')
    try {
      const res = await fetch(`${API}/previous-trees`)
      const items = await res.json()
      setHistory(items)
      setStatus('Loaded.')
    } catch (e) {
      console.error(e)
      setStatus('Failed loading previous.')
    }
  }

  return (
    <div>
      <h1>Binary Search Tree Builder</h1>
      <p className="muted">
        Enter numbers separated by commas or spaces.
      </p>
      <div className="row">
        <input value={numbers} onChange={e => setNumbers(e.target.value)} placeholder="Enter numbers…" />
        <button onClick={submit}>Submit</button>
        <button onClick={loadPrev}>Show Previous</button>
      </div>
      <div className="status">{status}</div>

      <h2>Result</h2>
      <div className="grid">
        <div className="card">
          <h3>Sequential-insert BST</h3>
          <div>{renderTree(bst)}</div>
          <pre>{bst ? JSON.stringify(bst, null, 2) : ''}</pre>
        </div>
        <div className="card">
          <h3>Balanced BST (bonus)</h3>
          <div>{renderTree(balanced)}</div>
          <pre>{balanced ? JSON.stringify(balanced, null, 2) : ''}</pre>
        </div>
      </div>

      <h2>Previous Trees</h2>
      <div className="grid">
        {history.length === 0 && <div className="muted">No previous trees (yet). Click "Show Previous".</div>}
        {history.map(item => (
          <div key={item.id || Math.random()} className="card">
            <h3>Input: {item.inputNumbers?.join(', ')}</h3>
            <div className="muted">{new Date(item.createdAt).toLocaleString()}</div>
            <hr />
            <div><strong>BST:</strong></div>
            <pre>{JSON.stringify(item.bst, null, 2)}</pre>
            <div><strong>Balanced BST:</strong></div>
            <pre>{JSON.stringify(item.balancedBst, null, 2)}</pre>
          </div>
        ))}
      </div>
    </div>
  )
}
