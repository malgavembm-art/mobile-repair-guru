import React, { useState, useMemo, useRef, useEffect } from 'react'
import {
  Cpu,
  Search,
  Mic,
  MicOff,
  Volume2,
  Home,
  Layers,
  GitBranch,
  Wrench,
  X,
  AlertTriangle,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Calculator,
  Bookmark,
  ClipboardList,
  Trophy,
  Flame
} from 'lucide-react'
import {
  CATEGORIES,
  COMPONENTS_DATA,
  CIRCUIT_FLOWS,
  FAULT_SOLUTIONS
} from './data/componentsData'
import ComponentVisual from './components/ComponentVisual'
import { JobCardTracker, HeatGuideSection, RepairQuiz } from './components/ShopAndQuiz'

function speakHindi(text) {
  if (typeof window === 'undefined') return
  if (window.AndroidVoice && typeof window.AndroidVoice.speak === 'function') {
    window.AndroidVoice.speak(text)
    return
  }
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'hi-IN'
  utter.rate = 0.96
  window.speechSynthesis.speak(utter)
}

function answerRepairQuestion(query) {
  const q = query.toLowerCase()
  const matchedComp = COMPONENTS_DATA.find(
    (c) =>
      q.includes(c.id) ||
      q.includes(c.name.toLowerCase().split(' ')[0]) ||
      q.includes(c.code.toLowerCase())
  )
  if (matchedComp) {
    return `${matchedComp.name}: ${matchedComp.function} टेस्टिंग तरीका: ${matchedComp.testing} खराब होने के लक्षण: ${matchedComp.symptoms}`
  }
  if (q.includes('डेड') || q.includes('dead') || q.includes('चालू नहीं')) {
    return 'फोन डेड होने पर सबसे पहले बैटरी वोल्टेज (कम से कम 3.6V) चेक करें। फिर बैटरी कनेक्टर पर शॉर्टिंग देखें और DC पावर सप्लाई से 4V लगाकर एम्पियर रीडिंग चेक करें।'
  }
  if (q.includes('चार्ज') || q.includes('charge') || q.includes('battery') || q.includes('बैटरी')) {
    return 'चार्जिंग प्रॉब्लम में पहले केबल और चार्जर बदलें। फिर टाइप-सी पोर्ट पर 5 वोल्ट इनपुट, OVP डायोड और चार्जिंग IC पर VPH_PWR लाइन चेक करें।'
  }
  if (q.includes('डिस्प्ले') || q.includes('display') || q.includes('स्क्रीन') || q.includes('लाइट') || q.includes('backlight')) {
    return 'डिस्प्ले काली हो तो टॉर्च मारकर देखें। हल्की तस्वीर दिखे तो बैकलाइट समस्या है — बूस्ट कॉइल, शॉटकी डायोड और LCD कनेक्टर की एनोड पिन पर 15 से 24 वोल्ट चेक करें।'
  }
  if (q.includes('नेटवर्क') || q.includes('network') || q.includes('सिम') || q.includes('service')) {
    return 'नो सर्विस में पहले SIM और IMEI चेक करें। फिर एंटीना केबल, RF IC की 1.8V वोल्टेज और 26MHz क्रिस्टल ऑसिलेटर की जाँच करें।'
  }
  return `आपका सवाल: "${query}". कृपया किसी कंपोनेंट (जैसे रजिस्टर, कैपेसिटर, कॉइल, डायोड, पावर IC, CPU) या समस्या (जैसे डेड फोन, चार्जिंग, डिस्प्ले, नेटवर्क) का नाम लेकर पूछें।`
}

function calcSmdCode(code) {
  const clean = code.trim().toUpperCase()
  if (!clean) return ''
  if (clean.includes('R')) {
    const num = parseFloat(clean.replace('R', '.'))
    return Number.isNaN(num) ? 'गलत कोड' : `${num} Ω (ओम)`
  }
  if (/^\d{3}$/.test(clean)) {
    const base = parseInt(clean.slice(0, 2), 10)
    const exp = parseInt(clean[2], 10)
    const val = base * Math.pow(10, exp)
    return formatOhm(val)
  }
  if (/^\d{4}$/.test(clean)) {
    const base = parseInt(clean.slice(0, 3), 10)
    const exp = parseInt(clean[3], 10)
    const val = base * Math.pow(10, exp)
    return formatOhm(val)
  }
  return 'कृपया 3 या 4 अंकों का SMD कोड लिखें (जैसे 472 या 4R7)'
}

function formatOhm(val) {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} MΩ (मेगा ओम)`
  if (val >= 1_000) return `${(val / 1_000).toFixed(2)} kΩ (किलो ओम)`
  return `${val} Ω (ओम)`
}

export default function App() {
  const [tab, setTab] = useState('home')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('सभी')
  const [selectedComp, setSelectedComp] = useState(null)
  const [activeFlow, setActiveFlow] = useState('power')
  const [selectedNode, setSelectedNode] = useState(CIRCUIT_FLOWS.power.nodes[0])
  const [smdInput, setSmdInput] = useState('472')
  const [voltage, setVoltage] = useState('5')
  const [resistance, setResistance] = useState('1000')
  const [voiceListening, setVoiceListening] = useState(false)
  const [voiceInput, setVoiceInput] = useState('')
  const [voiceReply, setVoiceReply] = useState('माइक बटन दबाएँ और हिंदी में कोई भी रिपेयरिंग सवाल पूछें। मैं बोलकर जवाब दूँगा!')
  const [toolSubTab, setToolSubTab] = useState('calc')
  const [showSavedOnly, setShowSavedOnly] = useState(false)
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mrg_bookmarks_v1') || '[]')
    } catch {
      return []
    }
  })
  const recognitionRef = useRef(null)

  const toggleBookmark = (id) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      try {
        localStorage.setItem('mrg_bookmarks_v1', JSON.stringify(next))
      } catch {}
      return next
    })
  }

  useEffect(() => {
    window.onAndroidVoiceResult = (transcript) => {
      setVoiceListening(false)
      setVoiceInput(transcript)
      const reply = answerRepairQuestion(transcript)
      setVoiceReply(reply)
      setTab('voice')
      speakHindi(reply)
    }
    window.onAndroidVoiceError = (msg) => {
      setVoiceListening(false)
      setVoiceReply(msg || 'आवाज़ साफ़ नहीं सुनी गई। कृपया फिर से बोलें।')
    }
    return () => {
      delete window.onAndroidVoiceResult
      delete window.onAndroidVoiceError
    }
  }, [])

  const filteredComponents = useMemo(() => {
    return COMPONENTS_DATA.filter((item) => {
      const matchCat = category === 'सभी' || item.category === category
      const matchSaved = !showSavedOnly || bookmarks.includes(item.id)
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.symptoms.toLowerCase().includes(q)
      return matchCat && matchSaved && matchSearch
    })
  }, [category, search, showSavedOnly, bookmarks])

  const handleVoiceToggle = () => {
    if (window.AndroidVoice && typeof window.AndroidVoice.listen === 'function') {
      setVoiceListening(true)
      window.AndroidVoice.listen()
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      const msg = 'आपके ब्राउज़र में लाइव माइक सपोर्ट उपलब्ध नहीं है। कृपया नीचे अपना सवाल लिखकर "जवाब सुनें" दबाएँ।'
      setVoiceReply(msg)
      speakHindi(msg)
      return
    }
    if (voiceListening && recognitionRef.current) {
      recognitionRef.current.stop()
      setVoiceListening(false)
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'hi-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognitionRef.current = recognition

    recognition.onstart = () => setVoiceListening(true)
    recognition.onend = () => setVoiceListening(false)
    recognition.onerror = () => {
      setVoiceListening(false)
      setVoiceReply('आवाज़ साफ़ नहीं सुनी गई। कृपया फिर से बोलें या नीचे लिखकर पूछें।')
    }
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setVoiceInput(transcript)
      const reply = answerRepairQuestion(transcript)
      setVoiceReply(reply)
      setTab('voice')
      speakHindi(reply)
    }
    recognition.start()
  }

  const handleAskText = (e) => {
    e.preventDefault()
    if (!voiceInput.trim()) return
    const reply = answerRepairQuestion(voiceInput)
    setVoiceReply(reply)
    speakHindi(reply)
  }

  const flow = CIRCUIT_FLOWS[activeFlow]
  const smdResult = calcSmdCode(smdInput)
  const currentMa =
    parseFloat(resistance) > 0
      ? ((parseFloat(voltage) / parseFloat(resistance)) * 1000).toFixed(2)
      : '0'

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">
            <Cpu size={22} />
          </div>
          <div>
            <div className="brand-title">मोबाइल रिपेयर गुरु — मालगावे</div>
            <div className="brand-subtitle">बेसिक से चिप-लेवल • ऑफलाइन हिंदी</div>
          </div>
        </div>
        <button
          className={`voice-fab-header ${voiceListening ? 'listening' : ''}`}
          onClick={handleVoiceToggle}
          title="हिंदी में बोलकर पूछें"
        >
          {voiceListening ? <MicOff size={15} /> : <Mic size={15} />}
          {voiceListening ? 'सुन रहा हूँ...' : 'बोलें'}
        </button>
      </header>

      <main className="main-content">
        {tab === 'home' && (
          <>
            <div className="hero-card">
              <div className="hero-badge">
                <ShieldCheck size={14} /> 100% ऑफलाइन • बिना API एरर
              </div>
              <h1 className="hero-title">मोबाइल रिपेयरिंग मास्टर गाइड</h1>
              <p className="hero-desc">
                हर कंपोनेंट की पूरी जानकारी, मल्टीमीटर टेस्टिंग वैल्यू, इंटरैक्टिव सर्किट डायग्राम और हिंदी वॉइस असिस्टेंट — एक ही ऐप में।
              </p>
              <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(56, 189, 248, 0.3)', marginBottom: 14 }}>
                <img
                  src="/images/pcb-hero.jpg"
                  alt="रियलिस्टिक स्मार्टफोन PCB मदरबोर्ड"
                  style={{ width: '100%', height: 170, objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div className="stats-row">
                <div className="stat-pill">
                  <div className="stat-num">{COMPONENTS_DATA.length}+</div>
                  <div className="stat-label">कंपोनेंट्स</div>
                </div>
                <div className="stat-pill">
                  <div className="stat-num">6</div>
                  <div className="stat-label">सर्किट फ्लो</div>
                </div>
                <div className="stat-pill">
                  <div className="stat-num">10</div>
                  <div className="stat-label">फॉल्ट गाइड</div>
                </div>
              </div>
            </div>

            <div className="section-title">
              <Zap size={16} color="#38bdf8" /> मुख्य मॉड्यूल
            </div>
            <div className="card-grid">
              <button className="module-card" onClick={() => setTab('components')}>
                <div className="module-icon" style={{ background: 'rgba(56,189,248,0.14)', color: '#38bdf8' }}>
                  <Layers size={20} />
                </div>
                <h3>कंपोनेंट्स</h3>
                <p>R, C, L, D, IC और कनेक्टर की पूरी पहचान और टेस्टिंग।</p>
              </button>
              <button className="module-card" onClick={() => setTab('diagrams')}>
                <div className="module-icon" style={{ background: 'rgba(167,139,250,0.14)', color: '#a78bfa' }}>
                  <GitBranch size={20} />
                </div>
                <h3>सर्किट डायग्राम</h3>
                <p>पावर, चार्जिंग और बैकलाइट के इंटरैक्टिव ब्लॉक डायग्राम।</p>
              </button>
              <button className="module-card" onClick={() => setTab('tools')}>
                <div className="module-icon" style={{ background: 'rgba(52,211,153,0.14)', color: '#34d399' }}>
                  <Wrench size={20} />
                </div>
                <h3>रिपेयर टूल्स</h3>
                <p>SMD रजिस्टर कैलकुलेटर, Ohm's Law और फॉल्ट सॉल्यूशन।</p>
              </button>
              <button className="module-card" onClick={() => setTab('voice')}>
                <div className="module-icon" style={{ background: 'rgba(251,191,36,0.14)', color: '#fbbf24' }}>
                  <Mic size={20} />
                </div>
                <h3>वॉइस असिस्टेंट</h3>
                <p>हिंदी में सवाल पूछें और सीधे बोलकर समाधान सुनें।</p>
              </button>
              <button className="module-card" onClick={() => { setToolSubTab('jobs'); setTab('tools') }}>
                <div className="module-icon" style={{ background: 'rgba(56,189,248,0.14)', color: '#38bdf8' }}>
                  <ClipboardList size={20} />
                </div>
                <h3>जॉब कार्ड ट्रैकर</h3>
                <p>कस्टमर रिकॉर्ड, मॉडल, कीमत और स्टेटस सेव करें।</p>
              </button>
              <button className="module-card" onClick={() => { setToolSubTab('quiz'); setTab('tools') }}>
                <div className="module-icon" style={{ background: 'rgba(52,211,153,0.14)', color: '#34d399' }}>
                  <Trophy size={20} />
                </div>
                <h3>प्रैक्टिस क्विज़</h3>
                <p>कंपोनेंट पहचान और रिपेयरिंग टेस्ट खेलकर सीखें।</p>
              </button>
            </div>

            <div className="section-title">
              <AlertTriangle size={16} color="#fbbf24" /> कॉमन फॉल्ट समाधान
            </div>
            {FAULT_SOLUTIONS.slice(0, 2).map((fault) => (
              <div className="tool-card" key={fault.id}>
                <h3 style={{ fontSize: 14, marginBottom: 8 }}>{fault.title}</h3>
                <ul style={{ paddingLeft: 18, fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.65 }}>
                  {fault.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div style={{ textAlign: 'center', fontSize: 12, color: '#64748b', marginTop: 14 }}>
              निर्माता / ओनर: <strong style={{ color: '#38bdf8' }}>मालगावे (Malgave)</strong>
            </div>
          </>
        )}

        {tab === 'components' && (
          <>
            <div className="search-box">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="कंपोनेंट खोजें (जैसे R, Capacitor, PMIC, Dead)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="pills-row">
              <button
                className={`pill ${showSavedOnly ? 'active' : ''}`}
                onClick={() => setShowSavedOnly((v) => !v)}
              >
                ★ सेव ({bookmarks.length})
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`pill ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="comp-list">
              {filteredComponents.map((comp) => (
                <div
                  key={comp.id}
                  className="comp-card"
                  onClick={() => setSelectedComp(comp)}
                >
                  <ComponentVisual id={comp.id} code={comp.code} size="thumb" />
                  <div className="comp-info">
                    <div className="comp-name">{comp.name}</div>
                    <div className="comp-cat">
                      कोड: {comp.code} • {comp.level}
                    </div>
                    <div className="comp-short">{comp.shortDesc}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'diagrams' && (
          <>
            <div className="pills-row">
              {[
                ['power', 'पावर सर्किट'],
                ['charging', 'चार्जिंग'],
                ['backlight', 'बैकलाइट'],
                ['audio', 'ऑडियो / माइक'],
                ['network', 'नेटवर्क / RF'],
                ['camera', 'कैमरा']
              ].map(([key, label]) => (
                <button
                  key={key}
                  className={`pill ${activeFlow === key ? 'active' : ''}`}
                  onClick={() => {
                    setActiveFlow(key)
                    setSelectedNode(CIRCUIT_FLOWS[key].nodes[0])
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="tool-card">
              <h2 style={{ fontSize: 16, marginBottom: 4 }}>{flow.title}</h2>
              <p style={{ fontSize: 12.5, color: '#94a3b8', marginBottom: 12 }}>{flow.desc}</p>

              <div className="diagram-box">
                <svg viewBox="0 0 600 175" width="100%" style={{ minWidth: 520 }}>
                  <defs>
                    <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                      <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
                    </marker>
                  </defs>
                  {flow.nodes.slice(0, -1).map((n, i) => {
                    const next = flow.nodes[i + 1]
                    return (
                      <line
                        key={n.id}
                        x1={n.x + 110}
                        y1={n.y + 30}
                        x2={next.x - 4}
                        y2={next.y + 30}
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        markerEnd="url(#arrow)"
                      />
                    )
                  })}
                  {flow.nodes.map((node) => {
                    const isSelected = selectedNode?.id === node.id
                    return (
                      <g
                        key={node.id}
                        className="diagram-node"
                        onClick={() => setSelectedNode(node)}
                      >
                        <rect
                          x={node.x}
                          y={node.y}
                          width="110"
                          height="60"
                          rx="12"
                          fill="#111c33"
                          stroke={isSelected ? '#38bdf8' : node.color}
                          strokeWidth={isSelected ? '3' : '1.8'}
                        />
                        <text
                          x={node.x + 55}
                          y={node.y + 26}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="12"
                          fontWeight="700"
                        >
                          {node.label}
                        </text>
                        <text
                          x={node.x + 55}
                          y={node.y + 44}
                          textAnchor="middle"
                          fill={node.color}
                          fontSize="10"
                          fontWeight="600"
                        >
                          {node.sub}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>

              {selectedNode && (
                <div className="detail-block" style={{ marginBottom: 0 }}>
                  <div className="detail-label">
                    <CheckCircle2 size={14} /> {selectedNode.label} ({selectedNode.sub})
                  </div>
                  <div className="detail-text">{selectedNode.detail}</div>
                  <button
                    className="speak-btn"
                    onClick={() => speakHindi(`${selectedNode.label}. ${selectedNode.detail}`)}
                  >
                    <Volume2 size={18} /> बोलकर सुनें
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'tools' && (
          <>
            <div className="pills-row">
              <button className={`pill ${toolSubTab === 'calc' ? 'active' : ''}`} onClick={() => setToolSubTab('calc')}>कैलकुलेटर व फॉल्ट</button>
              <button className={`pill ${toolSubTab === 'heat' ? 'active' : ''}`} onClick={() => setToolSubTab('heat')}>हीट गाइड</button>
              <button className={`pill ${toolSubTab === 'jobs' ? 'active' : ''}`} onClick={() => setToolSubTab('jobs')}>जॉब कार्ड</button>
              <button className={`pill ${toolSubTab === 'quiz' ? 'active' : ''}`} onClick={() => setToolSubTab('quiz')}>क्विज़</button>
            </div>

            {toolSubTab === 'jobs' && <JobCardTracker />}
            {toolSubTab === 'heat' && <HeatGuideSection />}
            {toolSubTab === 'quiz' && <RepairQuiz />}

            {toolSubTab === 'calc' && (
              <>
                <div className="tool-card">
                  <div className="section-title" style={{ marginTop: 0 }}>
                    <Calculator size={16} color="#38bdf8" /> SMD रजिस्टर कोड कैलकुलेटर
                  </div>
                  <p style={{ fontSize: 12.5, color: '#94a3b8' }}>
                    उदाहरण: 472, 103, 1002 या 4R7 लिखकर सही वैल्यू जानें।
                  </p>
                  <div className="input-row">
                    <input
                      className="input-field"
                      value={smdInput}
                      onChange={(e) => setSmdInput(e.target.value)}
                      placeholder="जैसे 472"
                    />
                  </div>
                  <div className="result-banner">मान: {smdResult}</div>
                </div>

                <div className="tool-card">
                  <div className="section-title" style={{ marginTop: 0 }}>
                    <Zap size={16} color="#34d399" /> Ohm's Law (करंट कैलकुलेटर)
                  </div>
                  <div className="input-row">
                    <input
                      className="input-field"
                      type="number"
                      value={voltage}
                      onChange={(e) => setVoltage(e.target.value)}
                      placeholder="वोल्टेज (V)"
                    />
                    <input
                      className="input-field"
                      type="number"
                      value={resistance}
                      onChange={(e) => setResistance(e.target.value)}
                      placeholder="रेजिस्टेंस (Ω)"
                    />
                  </div>
                  <div className="result-banner">करंट: {currentMa} mA</div>
                </div>

                <div className="section-title">
                  <AlertTriangle size={16} color="#fbbf24" /> सभी फॉल्ट सॉल्यूशन गाइड ({FAULT_SOLUTIONS.length})
                </div>
                {FAULT_SOLUTIONS.map((fault) => (
                  <div className="tool-card" key={fault.id}>
                    <h3 style={{ fontSize: 14, marginBottom: 8 }}>{fault.title}</h3>
                    <ul style={{ paddingLeft: 18, fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.65 }}>
                      {fault.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            )}
          </>
        )}

        {tab === 'voice' && (
          <>
            <div className="voice-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
                <Mic size={18} color="#38bdf8" /> ऑफलाइन हिंदी वॉइस असिस्टेंट
              </div>
              <div className="voice-reply">{voiceReply}</div>
              <button
                className="speak-btn"
                style={{ marginTop: 12 }}
                onClick={handleVoiceToggle}
              >
                {voiceListening ? <MicOff size={18} /> : <Mic size={18} />}
                {voiceListening ? 'रुकें (सुन रहा हूँ...)' : 'माइक दबाकर बोलें'}
              </button>
            </div>

            <form className="tool-card" onSubmit={handleAskText}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>या लिखकर सवाल पूछें:</label>
              <div className="input-row">
                <input
                  className="input-field"
                  value={voiceInput}
                  onChange={(e) => setVoiceInput(e.target.value)}
                  placeholder="जैसे: कैपेसिटर कैसे चेक करें?"
                />
                <button type="submit" className="primary-btn">
                  पूछें
                </button>
              </div>
            </form>

            <div className="section-title">त्वरित सवाल (टैप करके सुनें)</div>
            <div className="card-grid">
              {[
                'डेड फोन कैसे चेक करें?',
                'चार्जिंग नहीं हो रही',
                'डिस्प्ले बैकलाइट प्रॉब्लम',
                'पावर IC कैसे टेस्ट करें?'
              ].map((q) => (
                <button
                  key={q}
                  className="module-card"
                  onClick={() => {
                    setVoiceInput(q)
                    const reply = answerRepairQuestion(q)
                    setVoiceReply(reply)
                    speakHindi(reply)
                  }}
                >
                  <Volume2 size={18} color="#38bdf8" />
                  <h3 style={{ fontSize: 13 }}>{q}</h3>
                </button>
              ))}
            </div>
          </>
        )}
      </main>

      {selectedComp && (
        <div className="modal-overlay" onClick={() => setSelectedComp(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ fontSize: 12, color: '#34d399', fontWeight: 700, marginBottom: 4 }}>
                  कोड: {selectedComp.code} • {selectedComp.level}
                </div>
                <h2 style={{ fontSize: 18 }}>{selectedComp.name}</h2>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="close-btn"
                  onClick={() => toggleBookmark(selectedComp.id)}
                  title="बुकमार्क करें"
                  style={{ color: bookmarks.includes(selectedComp.id) ? '#fbbf24' : '#e2e8f0' }}
                >
                  <Bookmark size={18} fill={bookmarks.includes(selectedComp.id) ? '#fbbf24' : 'none'} />
                </button>
                <button className="close-btn" onClick={() => setSelectedComp(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <ComponentVisual id={selectedComp.id} code={selectedComp.code} size="large" />
            </div>

            <div className="detail-block">
              <div className="detail-label">पहचान (Identification)</div>
              <div className="detail-text">{selectedComp.identification}</div>
            </div>
            <div className="detail-block">
              <div className="detail-label">काम (Function)</div>
              <div className="detail-text">{selectedComp.function}</div>
            </div>
            <div className="detail-block" style={{ borderColor: 'rgba(52, 211, 153, 0.38)' }}>
              <div className="detail-label" style={{ color: '#34d399' }}>यह कैसे काम करता है? (How It Works)</div>
              <div className="detail-text">{selectedComp.howItWorks}</div>
            </div>
            <div className="detail-block">
              <div className="detail-label">मल्टीमीटर टेस्टिंग</div>
              <div className="detail-text">{selectedComp.testing}</div>
            </div>
            <div className="detail-block">
              <div className="detail-label">खराब होने के लक्षण</div>
              <div className="detail-text">{selectedComp.symptoms}</div>
            </div>
            <div className="detail-block">
              <div className="detail-label">रिपेयर टिप</div>
              <div className="detail-text">{selectedComp.repairTip}</div>
            </div>

            <button
              className="speak-btn"
              onClick={() =>
                speakHindi(
                  `${selectedComp.name}. पहचान: ${selectedComp.identification}. काम: ${selectedComp.function}. यह कैसे काम करता है: ${selectedComp.howItWorks}. टेस्टिंग: ${selectedComp.testing}. लक्षण: ${selectedComp.symptoms}.`
                )
              }
            >
              <Volume2 size={18} /> पूरी जानकारी बोलकर सुनें
            </button>
          </div>
        </div>
      )}

      <nav className="bottom-nav">
        <button className={`nav-btn ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}>
          <Home size={20} />
          <span>होम</span>
        </button>
        <button className={`nav-btn ${tab === 'components' ? 'active' : ''}`} onClick={() => setTab('components')}>
          <Layers size={20} />
          <span>कंपोनेंट्स</span>
        </button>
        <button className={`nav-btn ${tab === 'diagrams' ? 'active' : ''}`} onClick={() => setTab('diagrams')}>
          <GitBranch size={20} />
          <span>डायग्राम</span>
        </button>
        <button className={`nav-btn ${tab === 'tools' ? 'active' : ''}`} onClick={() => setTab('tools')}>
          <Wrench size={20} />
          <span>टूल्स</span>
        </button>
        <button className={`nav-btn ${tab === 'voice' ? 'active' : ''}`} onClick={() => setTab('voice')}>
          <Mic size={20} />
          <span>वॉइस</span>
        </button>
      </nav>
    </>
  )
}
