import React, { useState } from 'react'
import { Cpu, Smartphone, Ruler, AlertCircle, Volume2 } from 'lucide-react'
import { PINOUT_ITEMS, SMD_FOOTPRINTS, BRAND_GUIDES } from '../data/pinoutsAndBrands'

export default function PinoutsAndBrands({ onSpeak }) {
  const [section, setSection] = useState('brands')
  const [activeBrandIdx, setActiveBrandIdx] = useState(0)

  const brand = BRAND_GUIDES[activeBrandIdx]

  return (
    <div>
      <div className="pills-row">
        <button className={`pill ${section === 'brands' ? 'active' : ''}`} onClick={() => setSection('brands')}>
          ब्रांड गाइड (Tecno/Itel)
        </button>
        <button className={`pill ${section === 'pinouts' ? 'active' : ''}`} onClick={() => setSection('pinouts')}>
          IC पिनआउट
        </button>
        <button className={`pill ${section === 'smd' ? 'active' : ''}`} onClick={() => setSection('smd')}>
          SMD फुटप्रिंट
        </button>
      </div>

      {section === 'brands' && (
        <>
          <div className="pills-row">
            {BRAND_GUIDES.map((b, i) => (
              <button
                key={b.brand}
                className={`pill ${activeBrandIdx === i ? 'active' : ''}`}
                onClick={() => setActiveBrandIdx(i)}
              >
                {b.brand.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="tool-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Smartphone size={18} color="#38bdf8" />
              <h3 style={{ fontSize: 16 }}>{brand.brand}</h3>
            </div>
            <div style={{ fontSize: 12, color: '#34d399', fontWeight: 600, marginBottom: 4 }}>
              चिपसेट: {brand.chipset}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>
              प्रमुख मॉडल: {brand.commonModels}
            </div>

            <div className="detail-block" style={{ marginBottom: 10 }}>
              <div className="detail-label">आम समस्याएँ और जाँच पॉइंट्स</div>
              <ul style={{ paddingLeft: 18, fontSize: 12.5, color: '#e2e8f0', lineHeight: 1.65 }}>
                {brand.faults.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="detail-block" style={{ marginBottom: 10, borderColor: 'rgba(251,191,36,0.35)' }}>
              <div className="detail-label" style={{ color: '#fbbf24' }}>
                <AlertCircle size={13} /> एक्सपर्ट टिप
              </div>
              <div className="detail-text">{brand.tip}</div>
            </div>

            <button
              className="speak-btn"
              onClick={() =>
                onSpeak(`${brand.brand}. चिपसेट: ${brand.chipset}. मुख्य समस्याएँ: ${brand.faults.join(' ')} टिप: ${brand.tip}`)
              }
            >
              <Volume2 size={18} /> बोलकर सुनें
            </button>
          </div>
          <div style={{ fontSize: 11.5, color: '#94a3b8', textAlign: 'center', padding: '4px 8px 12px' }}>
            नोट: अलग-अलग मॉडल के बोर्ड थोड़े भिन्न हो सकते हैं — यह गाइड भारत के आम मॉडलों के मानक सर्किट पर आधारित है।
          </div>
        </>
      )}

      {section === 'pinouts' && (
        <div>
          {PINOUT_ITEMS.map((item) => (
            <div className="tool-card" key={item.id}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Cpu size={16} color="#a78bfa" />
                  <h3 style={{ fontSize: 14.5 }}>{item.name}</h3>
                </div>
                <span style={{ fontSize: 10.5, color: '#38bdf8', fontWeight: 700 }}>{item.type}</span>
              </div>
              <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>{item.note}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {item.pins.map((p) => (
                  <div
                    key={p.pin}
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: '8px 10px',
                      display: 'grid',
                      gridTemplateColumns: '64px 1fr auto',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12
                    }}
                  >
                    <span style={{ fontWeight: 800, color: '#fbbf24' }}>Pin {p.pin}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: '#e2e8f0' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{p.desc}</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#34d399', whiteSpace: 'nowrap' }}>{p.volt}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'smd' && (
        <div>
          <div className="section-title" style={{ marginTop: 4 }}>
            <Ruler size={16} color="#38bdf8" /> SMD फुटप्रिंट और साइज गाइड
          </div>
          {SMD_FOOTPRINTS.map((s) => (
            <div className="tool-card" key={s.size}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: '#38bdf8', fontFamily: 'monospace' }}>{s.size}</span>
                <span style={{ fontSize: 12, color: '#fbbf24', fontWeight: 700 }}>{s.dim}</span>
              </div>
              <div style={{ fontSize: 12.5, color: '#e2e8f0', marginBottom: 4 }}>कहाँ लगता है: {s.use}</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>टिप: {s.tip}</div>
            </div>
          ))}

          <div className="tool-card" style={{ borderColor: 'rgba(52,211,153,0.35)' }}>
            <div className="detail-label" style={{ color: '#34d399' }}>पोलरिटी (दिशा) की पहचान</div>
            <ul style={{ paddingLeft: 18, fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.7 }}>
              <li><strong>डायोड (Diode):</strong> सफेद/सिल्वर पट्टी वाला सिरा हमेशा <strong>Cathode (-)</strong> होता है।</li>
              <li><strong>IC (PMIC / Charging / CPU):</strong> कोने पर बना छोटा गोल <strong>डॉट (Dot)</strong> पिन नंबर 1 दर्शाता है।</li>
              <li><strong>Resistor / MLCC Capacitor / Coil:</strong> इनकी कोई पोलरिटी नहीं होती — इन्हें किसी भी तरफ से लगा सकते हैं।</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
