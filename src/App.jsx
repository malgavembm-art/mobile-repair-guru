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
import PinoutsAndBrands from './components/PinoutsAndBrands'
import AiScanner from './components/AiScanner'
import SolderingGuide from './components/SolderingGuide'

function cleanTextForSpeech(text) {
  if (!text) return ''
  return String(text)
    .replace(/[*_`~#]+/g, ' ')
    .replace(/^\s*[-•–—]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function speakHindi(text) {
  if (typeof window === 'undefined') return
  const clean = cleanTextForSpeech(text)
  if (!clean) return
  if (window.AndroidVoice && typeof window.AndroidVoice.speak === 'function') {
    window.AndroidVoice.speak(clean)
    return
  }
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(clean)
  utter.lang = 'hi-IN'
  utter.rate = 0.96
  window.speechSynthesis.speak(utter)
}

function hasAny(text, words) {
  return words.some((w) => text.includes(w))
}

const API_KEY_STORAGE = 'mrg_gemini_api_key_v1'

async function askGeminiText(query) {
  let apiKey = ''
  try {
    apiKey = (localStorage.getItem(API_KEY_STORAGE) || '').trim()
  } catch {}
  if (!apiKey) return null

  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `आप एक अनुभवी मोबाइल रिपेयरिंग टेक्नीशियन हैं। इस सवाल का छोटा, साफ़ और व्यावहारिक जवाब आसान हिंदी में (अधिकतम 4-5 पॉइंट्स में) दें। स्टार (*), हैश (#), या कोई भी मार्कडाउन सिंबल बिल्कुल इस्तेमाल न करें — सिर्फ़ साफ़ टेक्स्ट और 1), 2), 3) लिखें। अगर वॉइस से शब्द थोड़ा गलत लिखा हो तो सही मतलब समझकर जवाब दें।\n\nसवाल: ${query}`
              }
            ]
          }
        ]
      })
    }
  )
  if (!res.ok) return null
  const data = await res.json()
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null
  return raw ? raw.replace(/[*_`#]+/g, '').trim() : null
}

function getOfflineRepairAnswer(query) {
  const q = query.toLowerCase().trim()

  const isCpu = hasAny(q, ['cpu', 'सीपीयू', 'सिपियु', 'सी पी यू', 'प्रोसेसर', 'processor', 'soc', 'एसओसी'])
  const isHeat = hasAny(q, ['गर्म', 'गरम', 'गर्मी', 'गरमी', 'हीट', 'हिट', 'heat', 'hot', 'ओवरहीट', 'ओवर हीट', 'overheat', 'शॉर्ट', 'short', 'तप'])

  if (isCpu && isHeat) {
    return 'CPU गर्म होने (Overheating) का समाधान: 1) सबसे पहले बैटरी कनेक्टर पर हाफ या फुल शॉर्टिंग चेक करें। 2) DC पावर सप्लाई से 4.0V लगाकर एम्पियर रीडिंग देखें — स्टैंडबाई में हाई करंट हो तो CPU के पास की पावर लाइन का कोई कैपेसिटर शॉर्ट हो सकता है; रोज़िन स्मोक से पता करें। 3) थर्मल पेस्ट और हीट शील्ड सही से लगाएँ। 4) बिना शॉर्टिंग के CPU गर्म हो तो सॉफ्टवेयर फ्लैश करें; फिर भी ठीक न हो तो CPU रीबॉलिंग चेक करें।'
  }

  // 1. Specific fault & symptom matching FIRST (so problems never get misrouted to single-letter codes)
  if (
    hasAny(q, ['चार्ज', 'charging', 'charge', 'charj', 'चार्जर', 'charger', 'type c', 'type-c', 'टाइप सी', 'टाइप-सी', 'usb', 'पिन', 'बंद चालू', 'चालू बंद', 'आ जा', 'कनेक्ट'])
  ) {
    if (hasAny(q, ['बंद चालू', 'चालू बंद', 'आ जा', 'कनेक्ट', 'कट', 'हिल', 'लूज़', 'loose', 'disconnect', 'fluctuat', 'बार बार', 'बार-बार'])) {
      return 'चार्जिंग बार-बार बंद-चालू होने के मुख्य कारण और हल: 1) सबसे पहले केबल और चार्जर बदलकर देखें और चार्जिंग पोर्ट (Type-C/Micro) में जमी धूल या कार्बन को टूथपिक व IPA से साफ़ करें। 2) पोर्ट हिल रहा हो तो उसकी ग्राउंड लेग्स और VBUS पिन को रीसोल्डर करें या पोर्ट बदलें। 3) चार्जिंग पत्ता (Sub-board flex) ढीला या खराब हो तो चेक करें। 4) इसके बाद भी दिक्कत रहे तो OVP डायोड/IC, बैटरी कनेक्टर (VBAT व ID/NTC पिन) और चार्जिंग IC की आउटपुट सप्लाई चेक करें।'
    }
    if (hasAny(q, ['फेक', 'fake', 'स्लो', 'slow', 'धीम'])) {
      return 'फेक या धीमी चार्जिंग में: पहले ओरिजिनल चार्जर और केबल चेक करें। पोर्ट पर 5V इनपुट और D+/D- डेटा लाइन की GR वैल्यू देखें। फिर चार्जिंग IC के पास की बक कॉइल, करंट सेंस रजिस्टर और बैटरी की हेल्थ चेक करें।'
    }
    return 'चार्जिंग प्रॉब्लम का समाधान: 1) पहले दूसरा चार्जर और केबल बदलें। 2) चार्जिंग पोर्ट पर 5V इनपुट और कार्बन/लूज़ पिन चेक करें। 3) फ्लेक्स पत्ता और OVP डायोड/IC पर इनपुट-आउटपुट वोल्टेज देखें। 4) अंत में चार्जिंग IC की VPH_PWR लाइन और बैटरी ID/NTC पिन चेक करें।'
  }

  if (hasAny(q, ['पानी', 'भीग', 'water', 'liquid', 'बरसात', 'गिला', 'गीला'])) {
    return 'पानी में गिरे फोन के लिए: सबसे पहले फोन चालू या चार्ज न करें और तुरंत बैटरी अलग करें। पूरे मदरबोर्ड को 99% IPA और सॉफ्ट ब्रश से साफ़ करें। कनेक्टर के नीचे जंग (Corrosion) हटाएँ और पूरी तरह सुखाकर शॉर्टिंग चेक करने के बाद ही पावर दें।'
  }

  if (isHeat) {
    return 'मोबाइल गर्म होने या शॉर्टिंग पर: पहले देखें कि फोन चार्जिंग पर गर्म होता है या बिना चार्जिंग। बैटरी कनेक्टर पर हाफ/फुल शॉर्टिंग चेक करें। मदरबोर्ड पर रोज़िन स्मोक लगाकर देखें कि कौन-सा कैपेसिटर या IC सबसे पहले गर्म होती है — वही पार्ट अक्सर शॉर्ट होता है।'
  }

  if (hasAny(q, ['हैंग', 'hang', 'लोगो', 'logo', 'रीस्टार्ट', 'restart', 'reboot', 'बूट', 'boot', 'अटक'])) {
    return 'लोगो पर हैंग या ऑटो रीस्टार्ट होने पर: सबसे पहले वॉल्यूम और पावर बटन शॉर्ट तो नहीं हैं, यह देखें। दूसरी बैटरी लगाकर चेक करें। फिर रिकवरी मोड से वाइप कैश/सॉफ्टवेयर फ्लैश करें। तब भी ठीक न हो तो eMMC/UFS हेल्थ और CPU रीबॉलिंग चेक करें।'
  }

  if (hasAny(q, ['टच', 'touch', 'ऊंगली', 'उंगली', 'काम नहीं कर रहा'])) {
    return 'टच काम न करने पर: पहले नया फोल्डर लगाकर चेक करें कि खराबी डिस्प्ले में है या बोर्ड में। फिर टच कनेक्टर साफ़ करें और 1.8V/2.8V सप्लाई तथा I2C (SDA/SCL) लाइन पर GR वैल्यू चेक करें।'
  }

  if (hasAny(q, ['डिस्प्ले', 'display', 'स्क्रीन', 'screen', 'लाइट', 'light', 'backlight', 'बैकलाइट', 'काली', 'सफेद'])) {
    return 'डिस्प्ले काली हो तो पहले टॉर्च मारकर ध्यान से देखें। हल्की तस्वीर दिखे तो बैकलाइट समस्या है — बूस्ट कॉइल (L), शॉटकी डायोड और LCD कनेक्टर की एनोड पिन (LED-A) पर 15 से 24 वोल्ट चेक करें। बिल्कुल तस्वीर न हो तो नया फोल्डर और ग्राफिक IC की ±5V सप्लाई चेक करें।'
  }

  if (hasAny(q, ['माइक', 'mic', 'स्पीकर', 'speaker', 'रिंगर', 'ringer', 'आवाज़', 'आवाज', 'sound', 'सुनाई', 'audio', 'ऑडियो'])) {
    return 'माइक या स्पीकर समस्या में: स्पीकर के दोनों सिरों पर 8Ω से 32Ω रेजिस्टेंस और धूल/बुरादा चेक करें। माइक की VDD लाइन पर 1.8V से 2.8V वोल्टेज और फ्लेक्स पत्ता देखें। सब ठीक हो तो ऑडियो IC की सप्लाई और EMI कॉइल चेक करें।'
  }

  if (hasAny(q, ['कैमरा', 'camera', 'फोटो', 'photo', 'ब्लर', 'blur'])) {
    return 'कैमरा एरर या काली स्क्रीन होने पर: कैमरा ऐप का कैश साफ़ कर रीस्टार्ट करें। कनेक्टर को IPA से साफ़ करके दोबारा लगाएँ। फिर कनेक्टर पर 2.8V (AVDD), 1.8V (IOVDD) और 1.2V (DVDD) सप्लाई चेक करें।'
  }

  if (hasAny(q, ['नेटवर्क', 'network', 'सिम', 'sim', 'service', 'सर्विस', 'सिग्नल', 'signal', 'कॉल', 'call', 'emergency', 'इमरजेंसी'])) {
    return 'नो सर्विस या नेटवर्क प्रॉब्लम में: पहले SIM ट्रे, IMEI (*#06#) और एयरप्लेन मोड चेक करें। फिर एंटीना कोएक्सियल केबल साफ़ करें, WTR/RF IC के पास 1.0V व 1.8V वोल्टेज और 26MHz क्रिस्टल ऑसिलेटर की जाँच करें।'
  }

  if (hasAny(q, ['डेड', 'dead', 'चालू नहीं', 'ऑन नहीं', 'on nahi', 'बंद है', 'बंद हो गया'])) {
    return 'फोन डेड होने पर: 1) बैटरी वोल्टेज चेक करें (कम से कम 3.6V होना चाहिए)। 2) बैटरी कनेक्टर पर शॉर्टिंग देखें। 3) DC पावर सप्लाई से 4.0V लगाकर एम्पियर रीडिंग देखें — 0.00A हो तो पावर बटन या PMIC, और हाई एम्पियर हो तो बोर्ड में शॉर्टिंग है।'
  }

  // 2. Match component by full Hindi/English name or exact standalone code (prevents "r"/"c" false hits!)
  const matchedComp = COMPONENTS_DATA.find((c) => {
    const firstWord = c.name.toLowerCase().split(/[\s/(]+/)[0]
    const code = c.code.toLowerCase()
    const codeRegex = new RegExp(`(^|\\s)${code}(\\s|$)`, 'i')
    return (
      q.includes(c.id.replace('-', ' ')) ||
      (firstWord.length >= 2 && q.includes(firstWord)) ||
      (code.length >= 2 ? q.includes(code) : codeRegex.test(q))
    )
  })
  if (matchedComp) {
    return `${matchedComp.name}: ${matchedComp.function} यह कैसे काम करता है: ${matchedComp.howItWorks} टेस्टिंग: ${matchedComp.testing}`
  }

  return null
}

function getFallbackReply(query) {
  return `आवाज़ से सवाल साफ़ समझ नहीं आया: "${query}". कृपया माइक के पास धीरे और साफ़ बोलें, या नीचे लिखकर पूछें (जैसे: "CPU गर्म हो रहा है")।`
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
  const [diagSubTab, setDiagSubTab] = useState('flow')
  const [voiceSubTab, setVoiceSubTab] = useState('offline')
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

  const processVoiceQuestion = async (rawQuery) => {
    const clean = (rawQuery || '').trim()
    if (!clean) return
    setVoiceInput(clean)
    setTab('voice')

    const offlineReply = getOfflineRepairAnswer(clean)
    if (offlineReply) {
      setVoiceReply(offlineReply)
      speakHindi(offlineReply)
      return
    }

    let hasKey = false
    try {
      hasKey = Boolean((localStorage.getItem(API_KEY_STORAGE) || '').trim())
    } catch {}

    if (hasKey) {
      setVoiceReply('AI से सही जवाब खोज रहा हूँ...')
      try {
        const aiReply = await askGeminiText(clean)
        if (aiReply) {
          setVoiceReply(aiReply)
          speakHindi(aiReply.slice(0, 500))
          return
        }
      } catch {}
    }

    const fallback = getFallbackReply(clean)
    setVoiceReply(fallback)
    speakHindi(fallback)
  }

  useEffect(() => {
    window.onAndroidVoiceResult = (transcript) => {
      setVoiceListening(false)
      processVoiceQuestion(transcript)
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
      processVoiceQuestion(transcript)
    }
    recognition.start()
  }

  const handleAskText = (e) => {
    e.preventDefault()
    if (!voiceInput.trim()) return
    processVoiceQuestion(voiceInput)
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
              <button className="module-card" onClick={() => { setDiagSubTab('pinouts'); setTab('diagrams') }}>
                <div className="module-icon" style={{ background: 'rgba(167,139,250,0.14)', color: '#a78bfa' }}>
                  <Cpu size={20} />
                </div>
                <h3>Tecno / Itel पिनआउट</h3>
                <p>IC पिनआउट, SMD फुटप्रिंट और इंडिया ब्रांड गाइड।</p>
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
            <div className="pills-row" style={{ marginBottom: 8 }}>
              <button className={`pill ${diagSubTab === 'flow' ? 'active' : ''}`} onClick={() => setDiagSubTab('flow')}>
                सर्किट डायग्राम (6)
              </button>
              <button className={`pill ${diagSubTab === 'pinouts' ? 'active' : ''}`} onClick={() => setDiagSubTab('pinouts')}>
                पिनआउट • SMD • ब्रांड
              </button>
            </div>

            {diagSubTab === 'pinouts' ? (
              <PinoutsAndBrands onSpeak={speakHindi} />
            ) : (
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
          </>
        )}

        {tab === 'tools' && (
          <>
            <div className="pills-row">
              <button className={`pill ${toolSubTab === 'calc' ? 'active' : ''}`} onClick={() => setToolSubTab('calc')}>कैलकुलेटर व फॉल्ट</button>
              <button className={`pill ${toolSubTab === 'solder' ? 'active' : ''}`} onClick={() => setToolSubTab('solder')}>सोल्डरिंग गाइड</button>
              <button className={`pill ${toolSubTab === 'heat' ? 'active' : ''}`} onClick={() => setToolSubTab('heat')}>हीट गाइड</button>
              <button className={`pill ${toolSubTab === 'jobs' ? 'active' : ''}`} onClick={() => setToolSubTab('jobs')}>जॉब कार्ड</button>
              <button className={`pill ${toolSubTab === 'quiz' ? 'active' : ''}`} onClick={() => setToolSubTab('quiz')}>क्विज़</button>
            </div>

            {toolSubTab === 'solder' && <SolderingGuide onSpeak={speakHindi} />}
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
            <div className="pills-row" style={{ marginBottom: 10 }}>
              <button className={`pill ${voiceSubTab === 'offline' ? 'active' : ''}`} onClick={() => setVoiceSubTab('offline')}>
                ऑफलाइन वॉइस असिस्टेंट
              </button>
              <button className={`pill ${voiceSubTab === 'ai' ? 'active' : ''}`} onClick={() => setVoiceSubTab('ai')}>
                AI कैमरा स्कैनर
              </button>
              <button className={`pill ${voiceSubTab === 'fault' ? 'active' : ''}`} onClick={() => setVoiceSubTab('fault')}>
                AI फॉल्ट डिटेक्शन
              </button>
            </div>

            {voiceSubTab === 'ai' ? (
              <AiScanner onSpeak={speakHindi} initialMode="scan" />
            ) : voiceSubTab === 'fault' ? (
              <AiScanner onSpeak={speakHindi} initialMode="fault" />
            ) : (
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
                'CPU गर्म हो रहा है',
                'डेड फोन कैसे चेक करें?',
                'चार्जिंग नहीं हो रही',
                'डिस्प्ले बैकलाइट प्रॉब्लम',
                'पावर IC कैसे टेस्ट करें?'
              ].map((q) => (
                <button
                  key={q}
                  className="module-card"
                  onClick={() => processVoiceQuestion(q)}
                >
                  <Volume2 size={18} color="#38bdf8" />
                  <h3 style={{ fontSize: 13 }}>{q}</h3>
                </button>
              ))}
            </div>
            </>
            )}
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
