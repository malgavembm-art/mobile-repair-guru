import React, { useState } from 'react'
import { Camera, KeyRound, Volume2, Sparkles, AlertCircle, Trash2 } from 'lucide-react'

const API_KEY_STORAGE = 'mrg_gemini_api_key_v1'
const MAX_IMAGE_DIM = 1280
const JPEG_QUALITY = 0.82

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
  const [result, setResult] = useState('')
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

  const analyzeImage = async () => {
    if (!keySaved || !apiKey.trim()) {
      setError('कृपया पहले ऊपर अपनी Google Gemini API Key डालकर सेव करें।')
      return
    }
    if (!imageBase64) {
      setError('कृपया पहले कैमरे से फोटो खींचें या गैलरी से बोर्ड/कंपोनेंट की तस्वीर चुनें।')
      return
    }
    setLoading(true)
    setError('')
    setResult('')
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent`
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim()
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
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
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) throw new Error('AI से कोई जवाब नहीं मिला। कृपया साफ़ फोटो लेकर दोबारा कोशिश करें।')
      setResult(text)
      onSpeak(text.slice(0, 500))
    } catch (err) {
      setError(err?.message || 'इंटरनेट या API Key की समस्या है। ऑफलाइन मोड पहले की तरह काम कर रहा है।')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="tool-card" style={{ borderColor: 'rgba(167,139,250,0.4)' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <Sparkles size={16} color="#a78bfa" /> AI कैमरा स्कैनर (वैकल्पिक ऑनलाइन मोड)
        </div>
        <p style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.55 }}>
          कैमरे से मदरबोर्ड या IC की साफ़ फोटो खींचकर पूछें — AI इंटरनेट से कंपोनेंट पहचानकर हिंदी में बताएगा। आपकी API Key सिर्फ़ आपके फोन में सेव रहती है।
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
          <div style={{ marginTop: 12, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-strong)' }}>
            <img src={imagePreview} alt="चयनित बोर्ड फोटो" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block' }} />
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

        <button
          type="button"
          className="speak-btn"
          style={{ marginTop: 10, opacity: loading ? 0.7 : 1 }}
          disabled={loading}
          onClick={analyzeImage}
        >
          <Sparkles size={18} /> {loading ? 'AI जाँच रहा है...' : 'AI से फोटो पहचानें'}
        </button>

        {error && (
          <div className="detail-block" style={{ marginTop: 12, marginBottom: 0, borderColor: 'rgba(248,113,113,0.45)' }}>
            <div className="detail-label" style={{ color: '#f87171' }}>
              <AlertCircle size={14} /> ध्यान दें
            </div>
            <div className="detail-text">{error}</div>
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
