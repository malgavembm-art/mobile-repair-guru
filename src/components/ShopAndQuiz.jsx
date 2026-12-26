import React, { useState, useEffect } from 'react'
import { ClipboardList, Plus, Trash2, CheckCircle2, Flame, Trophy, RotateCcw } from 'lucide-react'
import { HEAT_GUIDE, QUIZ_QUESTIONS } from '../data/componentsData'

const STORAGE_KEY = 'mrg_job_cards_v1'
const STATUS_LIST = ['Pending', 'Ready', 'Delivered']
const STATUS_LABELS = {
  Pending: 'पेंडिंग',
  Ready: 'तैयार',
  Delivered: 'डिलीवर'
}

export function JobCardTracker() {
  const [jobs, setJobs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    } catch {
      return []
    }
  })
  const [customer, setCustomer] = useState('')
  const [model, setModel] = useState('')
  const [problem, setProblem] = useState('')
  const [price, setPrice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs))
    } catch {}
  }, [jobs])

  const addJob = (e) => {
    e.preventDefault()
    if (!customer.trim() || !model.trim()) return
    const newJob = {
      id: Date.now(),
      customer: customer.trim(),
      model: model.trim(),
      problem: problem.trim() || 'जनरल चेकअप',
      price: price.trim() || '0',
      status: 'Pending',
      date: new Date().toLocaleDateString('hi-IN')
    }
    setJobs([newJob, ...jobs])
    setCustomer('')
    setModel('')
    setProblem('')
    setPrice('')
  }

  const cycleStatus = (id) => {
    setJobs(
      jobs.map((j) => {
        if (j.id !== id) return j
        const next = STATUS_LIST[(STATUS_LIST.indexOf(j.status) + 1) % STATUS_LIST.length]
        return { ...j, status: next }
      })
    )
  }

  const deleteJob = (id) => setJobs(jobs.filter((j) => j.id !== id))

  return (
    <div>
      <form className="tool-card" onSubmit={addJob}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <ClipboardList size={16} color="#38bdf8" /> नया कस्टमर जॉब कार्ड जोड़ें
        </div>
        <div className="input-row">
          <input className="input-field" placeholder="कस्टमर का नाम" value={customer} onChange={(e) => setCustomer(e.target.value)} />
          <input className="input-field" placeholder="फोन मॉडल" value={model} onChange={(e) => setModel(e.target.value)} />
        </div>
        <div className="input-row">
          <input className="input-field" placeholder="प्रॉब्लम (जैसे No Charging)" value={problem} onChange={(e) => setProblem(e.target.value)} />
          <input className="input-field" type="number" placeholder="चार्ज ₹" value={price} onChange={(e) => setPrice(e.target.value)} style={{ maxWidth: 110 }} />
        </div>
        <button type="submit" className="speak-btn" style={{ marginTop: 10 }}>
          <Plus size={18} /> जॉब कार्ड सेव करें
        </button>
      </form>

      {jobs.length === 0 ? (
        <div className="tool-card" style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
          अभी कोई जॉब कार्ड नहीं है। ऊपर से नया कस्टमर रिकॉर्ड जोड़ें — यह ऑफलाइन आपके फोन में सेव रहेगा।
        </div>
      ) : (
        jobs.map((job) => (
          <div className="tool-card" key={job.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                {job.customer} • <span style={{ color: '#38bdf8' }}>{job.model}</span>
              </div>
              <button
                type="button"
                onClick={() => deleteJob(job.id)}
                className="close-btn"
                style={{ width: 30, height: 30 }}
                aria-label="Delete"
              >
                <Trash2 size={14} color="#f87171" />
              </button>
            </div>
            <div style={{ fontSize: 12.5, color: '#cbd5e1' }}>समस्या: {job.problem}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <span style={{ fontSize: 12, color: '#34d399', fontWeight: 700 }}>₹{job.price} • {job.date}</span>
              <button
                type="button"
                onClick={() => cycleStatus(job.id)}
                className="pill active"
                style={{
                  background: job.status === 'Delivered' ? '#34d399' : job.status === 'Ready' ? '#fbbf24' : '#38bdf8',
                  color: '#03101d',
                  border: 'none'
                }}
              >
                {STATUS_LABELS[job.status]}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export function HeatGuideSection() {
  return (
    <div>
      <div className="section-title" style={{ marginTop: 4 }}>
        <Flame size={16} color="#fbbf24" /> SMD हीट और सोल्डरिंग टेम्परेचर गाइड
      </div>
      {HEAT_GUIDE.map((item) => (
        <div className="tool-card" key={item.part}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{item.part}</div>
          <div style={{ display: 'flex', gap: 10, fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
            <span style={{ color: '#fbbf24' }}>हीट: {item.temp}</span>
            <span style={{ color: '#38bdf8' }}>एयर: {item.air}</span>
          </div>
          <div style={{ fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.5 }}>{item.tip}</div>
        </div>
      ))}
    </div>
  )
}

export function RepairQuiz() {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = QUIZ_QUESTIONS[idx]

  const pick = (i) => {
    if (selected !== null) return
    setSelected(i)
    if (i === current.answer) setScore((s) => s + 1)
  }

  const next = () => {
    if (idx + 1 >= QUIZ_QUESTIONS.length) {
      setDone(true)
    } else {
      setIdx(idx + 1)
      setSelected(null)
    }
  }

  const reset = () => {
    setIdx(0)
    setSelected(null)
    setScore(0)
    setDone(false)
  }

  if (done) {
    return (
      <div className="tool-card" style={{ textAlign: 'center', padding: 24 }}>
        <Trophy size={40} color="#fbbf24" style={{ marginBottom: 10 }} />
        <h3 style={{ fontSize: 18, marginBottom: 6 }}>क्विज़ पूरा हुआ!</h3>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#34d399', marginBottom: 12 }}>
          आपका स्कोर: {score} / {QUIZ_QUESTIONS.length}
        </div>
        <button className="speak-btn" onClick={reset}>
          <RotateCcw size={18} /> फिर से खेलें
        </button>
      </div>
    )
  }

  return (
    <div className="tool-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>
        <span>सवाल {idx + 1} / {QUIZ_QUESTIONS.length}</span>
        <span>स्कोर: {score}</span>
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, lineHeight: 1.5 }}>{current.q}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {current.options.map((opt, i) => {
          let bg = 'var(--bg)'
          let border = 'var(--border)'
          if (selected !== null) {
            if (i === current.answer) {
              bg = 'rgba(52,211,153,0.18)'
              border = '#34d399'
            } else if (i === selected) {
              bg = 'rgba(248,113,113,0.18)'
              border = '#f87171'
            }
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => pick(i)}
              style={{
                textAlign: 'left',
                padding: '11px 14px',
                borderRadius: 12,
                background: bg,
                border: `1px solid ${border}`,
                color: '#e2e8f0',
                fontSize: 13.5,
                cursor: 'pointer'
              }}
            >
              {opt}
            </button>
          )
        })}
      </div>
      {selected !== null && (
        <div className="detail-block" style={{ marginTop: 12, marginBottom: 0 }}>
          <div className="detail-label" style={{ color: selected === current.answer ? '#34d399' : '#fbbf24' }}>
            <CheckCircle2 size={14} /> {selected === current.answer ? 'बिल्कुल सही!' : 'व्याख्या:'}
          </div>
          <div className="detail-text">{current.explain}</div>
          <button className="speak-btn" onClick={next}>
            {idx + 1 >= QUIZ_QUESTIONS.length ? 'परिणाम देखें' : 'अगला सवाल'}
          </button>
        </div>
      )}
    </div>
  )
}
