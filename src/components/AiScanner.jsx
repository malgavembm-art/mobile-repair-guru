import React, { useState } from 'react'
import { Camera, KeyRound, Volume2, Sparkles, AlertCircle, Trash2, Crosshair } from 'lucide-react'

const API_KEY_STORAGE = 'mrg_gemini_api_key_v1'
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'
const MAX_IMAGE_DIM = 1280
const JPEG_QUALITY = 0.82

const BOX_COLORS = [
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
  '#fb923c',
  '#22d3ee',
  '#f87171',
  '#a3e635',
  '#e879f9'
]

function stripMarkdown(text) {
  if (!text) return ''
  return String(text).replace(/[*_`#]+/g, '').trim()
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('फोटो पढ़ने में दिक्कत आई। कृपया दोबारा कोशिश करें।'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('यह इमेज फ़ाइल नहीं खुल सकी। कृपया दूसरी फोटो चुनें।'))
      img.onload = () => {
        let { width, height } = img
        if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_IMAGE_DIM) / width)
            width = MAX_IMAGE_DIM
          } else {
            width = Math.round((width * MAX_IMAGE_DIM) / height)
            height = MAX_IMAGE_DIM
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('इमेज कंप्रेस करने में दिक्कत आई।'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
        const base64 = dataUrl.split(',')[1] || ''
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' })
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export default function AiScanner({ onSpeak }) {
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(API_KEY_STORAGE) || ''
    } catch {
      return ''
    }
  })
  const [keySaved, setKeySaved] = useState(() => {
    try {
      return Boolean(localStorage.getItem(API_KEY_STORAGE))
    } catch {
      return false
    }
  })
  const [imagePreview, setImagePreview] = useState(null)
  const [imageBase64, setImageBase64] = useState(null)
  const [imageMime, setImageMime] = useState('image/jpeg')
  const [prompt, setPrompt] = useState('इस मोबाइल मदरबोर्ड / कंपोनेंट की पहचान करें और संभावित फॉल्ट व टेस्टिंग तरीका आसान हिंदी में बताएँ।')
  const [loading, setLoading] = useState(false)
  const [mappingLoading, setMappingLoading] = useState(false)
  const [result, setResult] = useState('')
  const [sections, setSections] = useState([])
  const [selectedIdx, setSelectedIdx] = useState(null)
  const [error, setError] = useState('')

  const saveKey = () => {
    const clean = apiKey.trim()
    if (!clean) return
    try {
      localStorage.setItem(API_KEY_STORAGE, clean)
      setKeySaved(true)
      setError('')
    } catch {}
  }

  const clearKey = () => {
    try {
      localStorage.removeItem(API_KEY_STORAGE)
    } catch {}
    setApiKey('')
    setKeySaved(false)
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResult('')
    setSections([])
    setSelectedIdx(null)
    setError('')
    try {
      const { dataUrl, base64, mimeType } = await compressImage(file)
      setImageMime(mimeType)
      setImagePreview(dataUrl)
      setImageBase64(base64)
    } catch (err) {
      setImagePreview(null)
      setImageBase64(null)
      setError(err?.message || 'फोटो प्रोसेस करने में दिक्कत आई। कृपया दोबारा कोशिश करें।')
    }
  }

  const validateReady = () => {
    if (!keySaved || !apiKey.trim()) {
      setError('कृपया पहले ऊपर अपनी Google Gemini API Key डालकर सेव करें।')
      return false
    }
    if (!imageBase64) {
      setError('कृपया पहले कैमरे से फोटो खींचें या गैलरी से मदरबोर्ड की तस्वीर चुनें।')
      return false
    }
    return true
  }

  const analyzeImage = async () => {
    if (!validateReady()) return
    setLoading(true)
    setError('')
    setResult('')
    try {
      const fullPrompt = `${prompt}\n\nध्यान दें: स्टार (*), हैश (#) या कोई भी मार्कडाउन सिंबल बिल्कुल इस्तेमाल न करें। सिर्फ़ साफ़ हिंदी में 1), 2), 3) लिखकर जवाब दें।`
      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim()
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: fullPrompt },
                { inline_data: { mime_type: imageMime, data: imageBase64 } }
              ]
            }
          ]
        })
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData?.error?.message || `HTTP ${res.status} — API Key या इंटरनेट कनेक्शन जाँचें।`)
      }
      const data = await res.json()
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!rawText) throw new Error('AI से कोई जवाब नहीं मिला। कृपया साफ़ फोटो लेकर दोबारा कोशिश करें।')
      const cleanText = stripMarkdown(rawText)
      setResult(cleanText)
      onSpeak(cleanText.slice(0, 500))
    } catch (err) {
      setError(err?.message || 'इंटरनेट या API Key की समस्या है। ऑफलाइन मोड पहले की तरह काम कर रहा है।')
    } finally {
      setLoading(false)
    }
  }

  const mapMotherboardSections = async () => {
    if (!validateReady()) return
    setMappingLoading(true)
    setError('')
    setSections([])
    setSelectedIdx(null)
    try {
      const mapPrompt = `You are a mobile motherboard repair expert. Identify all clearly visible motherboard sections, major ICs, and connectors in this photo (e.g. CPU/SoC, PMIC/Power IC, eMMC/UFS Storage, Charging IC, RF/Network Section, Display Connector, Battery Connector, Camera Connector, Audio IC, SIM Slot, USB Port, Shield Cans).
Return ONLY valid JSON with this exact format:
{
  "sections": [
    {
      "name": "Short name in Hindi (e.g. पावर IC / PMIC)",
      "note": "One short line in Hindi explaining function and how to test (no markdown symbols)",
      "box_2d": [ymin, xmin, ymax, xmax]
    }
  ]
}
Coordinates in box_2d must be integers normalized between 0 and 1000 relative to the image height and width. Return at most 10 most clearly visible sections. If no motherboard parts are visible, return {"sections": []}.`

      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim()
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: mapPrompt },
                { inline_data: { mime_type: imageMime, data: imageBase64 } }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData?.error?.message || `HTTP ${res.status} — API Key या इंटरनेट कनेक्शन जाँचें।`)
      }
      const data = await res.json()
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
      const parsed = JSON.parse(rawJson.replace(/```json|```/g, '').trim())
      const valid = (parsed?.sections || []).filter((s) => {
        if (!s || !Array.isArray(s.box_2d) || s.box_2d.length !== 4) return false
        const [ymin, xmin, ymax, xmax] = s.box_2d.map(Number)
        return (
          Number.isFinite(ymin) &&
          Number.isFinite(xmin) &&
          Number.isFinite(ymax) &&
          Number.isFinite(xmax) &&
          ymax > ymin &&
          xmax > xmin
        )
      }).map((s) => ({
        name: stripMarkdown(s.name || 'सेक्शन'),
        note: stripMarkdown(s.note || ''),
        box_2d: s.box_2d.map((n) => Math.max(0, Math.min(1000, Number(n))))
      }))

      if (valid.length === 0) {
        setError('इस फोटो में मदरबोर्ड के साफ़ सेक्शन नहीं मिल पाए। कृपया अच्छी रोशनी में पूरे बोर्ड की सीधी फोटो लें।')
        return
      }
      setSections(valid)
      setSelectedIdx(0)
      onSpeak(`मदरबोर्ड पर ${valid.length} सेक्शन मार्क कर दिए गए हैं। किसी भी नंबर या नाम पर टैप करके पूरी जानकारी सुनें।`)
    } catch (err) {
      setError(err?.message || 'सेक्शन मैपिंग में दिक्कत आई। कृपया साफ़ फोटो लेकर दोबारा कोशिश करें।')
    } finally {
      setMappingLoading(false)
    }
  }

  const busy = loading || mappingLoading

  return (
    <div>
      <div className="tool-card" style={{ borderColor: 'rgba(167,139,250,0.4)' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <Sparkles size={16} color="#a78bfa" /> AI कैमरा स्कैनर (वैकल्पिक ऑनलाइन मोड)
        </div>
        <p style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.55 }}>
          कैमरे से मदरबोर्ड या IC की साफ़ फोटो खींचकर पूछें — AI कंपोनेंट पहचानकर हिंदी में बताएगा और पूरे बोर्ड पर सेक्शन मार्क भी करेगा। आपकी API Key सिर्फ़ आपके फोन में सेव रहती है।
        </p>
      </div>

      <div className="tool-card">
        <div className="detail-label" style={{ color: '#fbbf24' }}>
          <KeyRound size={13} /> Google Gemini API Key सेटअप
        </div>
        <div className="input-row">
          <input
            className="input-field"
            type="password"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value)
              setKeySaved(false)
            }}
            placeholder="AQ... वाली API Key डालें"
          />
          {keySaved ? (
            <button type="button" className="close-btn" onClick={clearKey} title="Key हटाएँ">
              <Trash2 size={16} color="#f87171" />
            </button>
          ) : (
            <button type="button" className="primary-btn" onClick={saveKey}>
              सेव
            </button>
          )}
        </div>
        {keySaved && (
          <div style={{ fontSize: 11.5, color: '#34d399', marginTop: 6 }}>
            ✓ API Key आपके फोन में सुरक्षित सेव है।
          </div>
        )}
      </div>

      <div className="tool-card">
        <label className="speak-btn" style={{ marginTop: 0, cursor: 'pointer' }}>
          <Camera size={18} /> कैमरे से फोटो खींचें / गैलरी चुनें
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </label>

        {imagePreview && (
          <div
            style={{
              marginTop: 12,
              position: 'relative',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--border-strong)',
              background: '#020617'
            }}
          >
            <img
              src={imagePreview}
              alt="चयनित बोर्ड फोटो"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
            {sections.map((sec, idx) => {
              const [ymin, xmin, ymax, xmax] = sec.box_2d
              const color = BOX_COLORS[idx % BOX_COLORS.length]
              const isActive = selectedIdx === idx
              return (
                <button
                  key={`${sec.name}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx)
                    onSpeak(`${idx + 1}. ${sec.name}. ${sec.note}`)
                  }}
                  style={{
                    position: 'absolute',
                    top: `${ymin / 10}%`,
                    left: `${xmin / 10}%`,
                    width: `${(xmax - xmin) / 10}%`,
                    height: `${(ymax - ymin) / 10}%`,
                    border: `${isActive ? 3 : 2}px solid ${color}`,
                    background: isActive ? `${color}33` : `${color}18`,
                    borderRadius: 6,
                    padding: 0,
                    cursor: 'pointer',
                    boxShadow: isActive ? `0 0 12px ${color}` : 'none'
                  }}
                  title={sec.name}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: -10,
                      left: -2,
                      background: color,
                      color: '#020617',
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '1px 5px',
                      borderRadius: 99,
                      lineHeight: 1.3
                    }}
                  >
                    {idx + 1}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        <textarea
          className="input-field"
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          style={{ width: '100%', marginTop: 12, resize: 'vertical' }}
          placeholder="फोटो के बारे में क्या जानना चाहते हैं?"
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
          <button
            type="button"
            className="speak-btn"
            style={{ marginTop: 0, opacity: busy ? 0.7 : 1, background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}
            disabled={busy}
            onClick={mapMotherboardSections}
          >
            <Crosshair size={18} /> {mappingLoading ? 'AI सेक्शन मार्क कर रहा है...' : 'सेक्शन मार्क करके दिखाएँ (AI मैपिंग)'}
          </button>

          <button
            type="button"
            className="speak-btn"
            style={{ marginTop: 0, opacity: busy ? 0.7 : 1 }}
            disabled={busy}
            onClick={analyzeImage}
          >
            <Sparkles size={18} /> {loading ? 'AI जाँच रहा है...' : 'AI से फोटो पहचानें'}
          </button>
        </div>

        {error && (
          <div className="detail-block" style={{ marginTop: 12, marginBottom: 0, borderColor: 'rgba(248,113,113,0.45)' }}>
            <div className="detail-label" style={{ color: '#f87171' }}>
              <AlertCircle size={14} /> ध्यान दें
            </div>
            <div className="detail-text">{error}</div>
          </div>
        )}

        {sections.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div className="detail-label" style={{ color: '#38bdf8', marginBottom: 6 }}>
              मार्क किए गए सेक्शन ({sections.length}) — टैप करके सुनें:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sections.map((sec, idx) => {
                const color = BOX_COLORS[idx % BOX_COLORS.length]
                const isActive = selectedIdx === idx
                return (
                  <button
                    key={`legend-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx)
                      onSpeak(`${sec.name}. ${sec.note}`)
                    }}
                    style={{
                      textAlign: 'left',
                      background: isActive ? 'rgba(56,189,248,0.14)' : 'rgba(15,23,42,0.7)',
                      border: `1px solid ${isActive ? color : 'rgba(148,163,184,0.22)'}`,
                      borderRadius: 10,
                      padding: '8px 10px',
                      color: '#e2e8f0',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13 }}>
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 99,
                          background: color,
                          color: '#020617',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 800,
                          flexShrink: 0
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span>{sec.name}</span>
                    </div>
                    {sec.note && (
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4, paddingLeft: 28, lineHeight: 1.45 }}>
                        {sec.note}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
              नोट: AI द्वारा मार्क किए गए बॉक्स अनुमानित होते हैं — काम करने से पहले असली बोर्ड पर कन्फ़र्म कर लें।
            </div>
          </div>
        )}

        {result && (
          <div className="detail-block" style={{ marginTop: 12, marginBottom: 0, borderColor: 'rgba(52,211,153,0.45)' }}>
            <div className="detail-label" style={{ color: '#34d399' }}>AI जवाब</div>
            <div className="detail-text" style={{ whiteSpace: 'pre-wrap' }}>{result}</div>
            <button type="button" className="speak-btn" onClick={() => onSpeak(result)}>
              <Volume2 size={18} /> बोलकर सुनें
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
