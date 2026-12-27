import React, { useState } from 'react'
import { Flame, Wrench, Layers, AlertTriangle, CheckSquare, Square, Volume2, RotateCcw } from 'lucide-react'

const SOLDER_PRESETS = [
  {
    id: 'smd',
    title: 'छोटे SMD (रजिस्टर / कैपेसिटर / डायोड)',
    temp: '300°C – 320°C',
    air: '2 – 3 (कम हवा)',
    nozzle: 'पतला नोज़ल (3mm – 4mm)',
    material: '63/37 सोल्डर वायर + थोड़ा फ्लक्स',
    tip: 'हवा कम रखें वरना आसपास के छोटे कंपोनेंट उड़ जाएँगे। हीट गन सीधे ऊपर 90° पर रखें और चिमटी से हल्के हाथ से उठाएँ।'
  },
  {
    id: 'port',
    title: 'चार्जिंग पोर्ट (Type-C / Micro USB)',
    temp: '350°C – 370°C',
    air: '4 – 5 (मध्यम हवा)',
    nozzle: 'मीडियम नोज़ल (6mm – 8mm)',
    material: '138°C लो-मेल्ट पेस्ट + 63/37 वायर',
    tip: 'पहले माइक और प्लास्टिक कनेक्टर को कैप्टन टेप (Kapton Tape) से ढकें। पुरानी हार्ड सोल्डर में लो-मेल्ट मिलाकर निकालें तो प्रिंट कभी नहीं उखड़ेंगे।'
  },
  {
    id: 'ic',
    title: 'Power / Charging / Audio IC',
    temp: '330°C – 350°C',
    air: '3 – 4 (मीडियम)',
    nozzle: '5mm – 6mm नोज़ल',
    material: 'अच्छा फ्लक्स (NC-559) + 183°C PPD',
    tip: 'हीट गन एक जगह न रोकें — IC के चारों ओर गोल-गोल घुमाएँ। IC को थोड़ा हिलाकर (nudge test) देखें; अगर अपने-आप वापस बैठ जाए तो सही पिघली है।'
  },
  {
    id: 'cpu',
    title: 'CPU / eMMC / UFS (पेस्टेड IC)',
    temp: '340°C – 360°C (कटिंग: 240°C – 260°C)',
    air: '3 – 4',
    nozzle: 'बड़ा नोज़ल (8mm)',
    material: '138°C (साफ़ करने को) + 183°C PPD (रीबॉलिंग)',
    tip: 'ब्लैक पेस्ट काटते समय कम हीट और पतला ब्लेड रखें। कभी भी जबरदस्ती लीवर न करें वरना CPU के नीचे के गोल्डन पैड टूट सकते हैं।'
  },
  {
    id: 'fpc',
    title: 'डिस्प्ले / बैटरी FPC कनेक्टर',
    temp: '310°C – 330°C (या नीचे से प्री-हीट)',
    air: '2 – 3',
    nozzle: '6mm नोज़ल (नीचे की तरफ से हीट)',
    material: '138°C PPD + लिक्विड फ्लक्स',
    tip: 'कनेक्टर का प्लास्टिक जल्दी पिघलता है — हो सके तो बोर्ड के पीछे (नीचे) से हीट दें या सोल्डरिंग आयरन की नाइफ बिट से पिनें जोड़ें।'
  }
]

const TOOLS_GUIDE = [
  {
    name: 'सोल्डर वायर (63/37 Lead)',
    use: 'सबसे आसानी से 183°C पर पिघलता है, चमकीला और मज़बूत जॉइंट देता है। नए टेक्नीशियन के लिए बेस्ट है।'
  },
  {
    name: 'PPD पेस्ट (138°C / 183°C / 217°C)',
    use: '138°C: चार्जिंग पोर्ट/कनेक्टर आसानी से उतारने के लिए। 183°C: CPU, eMMC, PMIC रीबॉलिंग के लिए। 217°C: हाई-हीट लेड-फ्री बोर्ड्स के लिए।'
  },
  {
    name: 'फ्लक्स पेस्ट (Rosin / NC-559)',
    use: 'ऑक्साइड हटाकर सोल्डर को साफ़ और चमकदार बनाता है। बिना फ्लक्स के IC और पैड गर्म करने पर ड्राई जॉइंट या पैड खराब हो जाते हैं।'
  },
  {
    name: 'डिसोल्डरिंग विक (ब्रेड वायर)',
    use: 'IC उतारने के बाद बोर्ड के पैड पर बची एक्स्ट्रा सोल्डर को बिल्कुल सपाट (flat) साफ़ करने के काम आता है।'
  },
  {
    name: 'आयरन बिट्स (Knife / Needle / T-Tip)',
    use: 'Knife (ब्लेड): FPC कनेक्टर व ड्रैग सोल्डरिंग। Needle: छोटे जंपर (0.01mm)। T-Tip: चार्जिंग पोर्ट के मोटे ग्राउंड लेग।'
  },
  {
    name: 'कैप्टन टेप + UV मास्क',
    use: 'कैप्टन टेप से पास के माइक/कैमरा/कनेक्टर को हीट से बचाएँ। UV मास्क से उखड़े ट्रैक और जंपर वायर को सुरक्षित लॉक करें।'
  }
]

const DESOLDER_STEPS = [
  'आसपास के प्लास्टिक कनेक्टर, माइक और कैमरे को कैप्टन टेप (Kapton Tape) या हीट शील्ड से ढक लें।',
  'जिसे उतारना है उस कंपोनेंट या IC के चारों तरफ थोड़ा अच्छा फ्लक्स लगाएँ।',
  'सही नोज़ल और हीट/एयर सेट करें (छोटे SMD के लिए कम हवा 2-3, पोर्ट के लिए 4-5)।',
  'हीट गन को बोर्ड से 1.5–2 सेमी ऊपर गोल-गोल घुमाएँ, एक जगह ज़्यादा देर न रोकें।',
  'जैसे ही सोल्डर चमकने लगे, चिमटी से हल्का छूकर देखें — बिना ज़ोर लगाए आसानी से उठना चाहिए।',
  'पार्ट हटने के बाद आयरन और डिसोल्डरिंग विक (ब्रेड वायर) से सभी पैड को हल्के हाथ से सपाट साफ़ करें।',
  '99% IPA और सॉफ्ट ब्रश से बोर्ड को अच्छी तरह साफ़ करके ही नया पार्ट लगाएँ।'
]

const REBALL_STEPS = [
  'IC को सही हीट और फ्लक्स से सुरक्षित उतारें और उसके डॉट/ओरिएंटेशन (Pin 1) को नोट कर लें।',
  'बोर्ड के पैड और IC के नीचे के पुराने सोल्डर व ग्लू को आयरन, विक वायर और 138°C पेस्ट से बिल्कुल सपाट साफ़ करें।',
  'IPA से बोर्ड और IC दोनों को साफ़ करें ताकि कोई कचरा या शॉर्ट बॉल न रहे।',
  'IC के साइज की सही यूनिवर्सल या मॉडल स्टेंसिल (Stencil) लेकर उसे टिश्यू के ऊपर रखें और IC को एकदम सीधा अलाइन करें।',
  '183°C PPD पेस्ट को टिश्यू पर थोड़ा सुखाकर स्क्रैपर से स्टेंसिल के छेदों में बराबर भरें।',
  'चिमटी से स्टेंसिल को हल्का दबाकर 320°C–340°C हीट (कम हवा 2–3) दें जब तक सभी बॉल्स चमकदार और गोल न बन जाएँ।',
  'थोड़ा ठंडा होने पर स्टेंसिल हटाएँ, फ्लक्स लगाकर हल्की हीट दें ताकि सभी बॉल्स अपने पैड पर सेंटर में बैठ जाएँ।',
  'अब बोर्ड पर पतला फ्लक्स लगाएँ, IC को Pin 1 के निशान के अनुसार सीधा रखकर 330°C–350°C से बैठाएँ और हल्का nudge टेस्ट करें।'
]

const MISTAKES = [
  {
    title: 'पैड उखड़ जाना (Pad Rip)',
    fix: 'पार्ट या IC को कभी जबरदस्ती न खींचें। पहले पूरा सोल्डर पिघलने दें — अगर हिल नहीं रहा तो थोड़ी और हीट या फ्लक्स दें।'
  },
  {
    title: 'ड्राई सोल्डर / कोल्ड जॉइंट',
    fix: 'चमकहीन या खुरदरा जॉइंट बाद में बंद हो जाता है। हमेशा फ्लक्स लगाकर आयरन को 2–3 सेकंड ठीक से रखकर चमकीला जॉइंट बनाएँ।'
  },
  {
    title: 'PCB फूलना या काला पड़ना',
    fix: 'एक ही जगह बहुत ज़्यादा हीट (400°C+) न दें। हीट गन लगातार गोल घुमाएँ और ज़रूरत पर नीचे से प्री-हीटर इस्तेमाल करें।'
  },
  {
    title: 'आसपास के छोटे SMD उड़ जाना',
    fix: 'एयर स्पीड ज़्यादा न रखें (2–4 पर्याप्त है) और पास के हिस्सों को मेटल शील्ड या कैप्टन टेप से कवर करें।'
  },
  {
    title: 'आपस में पिन शॉर्ट होना (Bridging)',
    fix: 'बहुत ज़्यादा सोल्डर वायर न डालें। पिनें जुड़ जाएँ तो फ्लक्स लगाकर आयरन की साफ़ टिप या विक वायर से एक्स्ट्रा सोल्डर हटाएँ।'
  }
]

export default function SolderingGuide({ onSpeak }) {
  const [subTab, setSubTab] = useState('heat')
  const [desolderDone, setDesolderDone] = useState({})
  const [reballDone, setReballDone] = useState({})

  const toggleStep = (setter, idx) => {
    setter((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const renderChecklist = (steps, doneMap, setter, label) => {
    const completed = steps.filter((_, i) => doneMap[i]).length
    return (
      <div>
        <div
          className="tool-card"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            padding: '10px 12px'
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#38bdf8' }}>
            {label}: {completed}/{steps.length} स्टेप पूरे
          </div>
          <button
            type="button"
            className="close-btn"
            style={{ width: 30, height: 30 }}
            onClick={() => setter({})}
            title="रीसेट करें"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step, idx) => {
            const checked = Boolean(doneMap[idx])
            return (
              <button
                key={idx}
                type="button"
                className="tool-card"
                onClick={() => toggleStep(setter, idx)}
                style={{
                  margin: 0,
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  cursor: 'pointer',
                  borderColor: checked ? 'rgba(52,211,153,0.55)' : undefined,
                  background: checked ? 'rgba(52,211,153,0.08)' : undefined
                }}
              >
                <div style={{ marginTop: 2, flexShrink: 0 }}>
                  {checked ? (
                    <CheckSquare size={18} color="#34d399" />
                  ) : (
                    <Square size={18} color="#64748b" />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: checked ? '#94a3b8' : '#e2e8f0',
                      textDecoration: checked ? 'line-through' : 'none',
                      lineHeight: 1.5
                    }}
                  >
                    <strong>स्टेप {idx + 1}:</strong> {step}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="speak-btn"
          style={{ marginTop: 12 }}
          onClick={() =>
            onSpeak(`${label}. ` + steps.map((s, i) => `स्टेप ${i + 1}: ${s}`).join(' '))
          }
        >
          <Volume2 size={18} /> सभी स्टेप बोलकर सुनें
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="section-title" style={{ marginTop: 4 }}>
        <Flame size={16} color="#fbbf24" /> इंटरैक्टिव सोल्डरिंग व रीबॉलिंग गाइड
      </div>

      <div className="pills-row" style={{ marginBottom: 10 }}>
        <button className={`pill ${subTab === 'heat' ? 'active' : ''}`} onClick={() => setSubTab('heat')}>
          हीट व नोज़ल
        </button>
        <button className={`pill ${subTab === 'tools' ? 'active' : ''}`} onClick={() => setSubTab('tools')}>
          वायर व टूल्स
        </button>
        <button className={`pill ${subTab === 'desolder' ? 'active' : ''}`} onClick={() => setSubTab('desolder')}>
          डी-सोल्डरिंग
        </button>
        <button className={`pill ${subTab === 'reball' ? 'active' : ''}`} onClick={() => setSubTab('reball')}>
          IC रीबॉलिंग
        </button>
        <button className={`pill ${subTab === 'mistakes' ? 'active' : ''}`} onClick={() => setSubTab('mistakes')}>
          बचाव टिप्स
        </button>
      </div>

      {subTab === 'heat' && (
        <div>
          {SOLDER_PRESETS.map((item) => (
            <div className="tool-card" key={item.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{item.title}</div>
                <button
                  type="button"
                  className="close-btn"
                  style={{ width: 32, height: 32, flexShrink: 0 }}
                  onClick={() =>
                    onSpeak(
                      `${item.title}. हीट ${item.temp}. एयर ${item.air}. नोज़ल ${item.nozzle}. ${item.material}. ${item.tip}`
                    )
                  }
                  title="सुनें"
                >
                  <Volume2 size={15} color="#38bdf8" />
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                <span style={{ color: '#fbbf24' }}>हीट: {item.temp}</span>
                <span style={{ color: '#38bdf8' }}>एयर: {item.air}</span>
              </div>
              <div style={{ fontSize: 12, color: '#a78bfa', marginBottom: 4 }}>
                <strong>नोज़ल:</strong> {item.nozzle}
              </div>
              <div style={{ fontSize: 12, color: '#34d399', marginBottom: 6 }}>
                <strong>मटेरियल:</strong> {item.material}
              </div>
              <div style={{ fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.5 }}>{item.tip}</div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'tools' && (
        <div>
          {TOOLS_GUIDE.map((t) => (
            <div className="tool-card" key={t.name}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Wrench size={14} color="#38bdf8" /> {t.name}
                </div>
                <button
                  type="button"
                  className="close-btn"
                  style={{ width: 30, height: 30, flexShrink: 0 }}
                  onClick={() => onSpeak(`${t.name}. ${t.use}`)}
                >
                  <Volume2 size={14} color="#38bdf8" />
                </button>
              </div>
              <div style={{ fontSize: 12.5, color: '#cbd5e1', marginTop: 6, lineHeight: 1.5 }}>{t.use}</div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'desolder' &&
        renderChecklist(DESOLDER_STEPS, desolderDone, setDesolderDone, 'डी-सोल्डरिंग चेकलिस्ट')}

      {subTab === 'reball' && (
        <div>
          <div className="tool-card" style={{ borderColor: 'rgba(167,139,250,0.4)', marginBottom: 10 }}>
            <div style={{ fontSize: 12.5, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Layers size={15} color="#a78bfa" />
              CPU / PMIC / eMMC रीबॉल करते समय नीचे दिए गए हर स्टेप पर टिक करते चलें।
            </div>
          </div>
          {renderChecklist(REBALL_STEPS, reballDone, setReballDone, 'IC रीबॉलिंग चेकलिस्ट')}
        </div>
      )}

      {subTab === 'mistakes' && (
        <div>
          {MISTAKES.map((m) => (
            <div className="tool-card" key={m.title} style={{ borderColor: 'rgba(248,113,113,0.35)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: '#f87171', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} /> {m.title}
                </div>
                <button
                  type="button"
                  className="close-btn"
                  style={{ width: 30, height: 30, flexShrink: 0 }}
                  onClick={() => onSpeak(`${m.title}. ${m.fix}`)}
                >
                  <Volume2 size={14} color="#f87171" />
                </button>
              </div>
              <div style={{ fontSize: 12.5, color: '#cbd5e1', marginTop: 6, lineHeight: 1.5 }}>{m.fix}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
