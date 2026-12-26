export const PINOUT_ITEMS = [
  {
    id: 'type-c',
    name: 'USB Type-C पोर्ट (मुख्य पिन्स)',
    type: 'कनेक्टर',
    note: 'चार्जिंग और डेटा के लिए सबसे आम पोर्ट। हर मॉडल में यह मानक (Standard) पिनआउट होता है।',
    pins: [
      { pin: 'A1 / B12', name: 'GND', volt: '0V (बीप)', desc: 'मुख्य ग्राउंड (Ground)' },
      { pin: 'A4 / B9', name: 'VBUS', volt: '5V / 9V / 12V', desc: 'चार्जिंग इनपुट वोल्टेज लाइन' },
      { pin: 'A5 / B5', name: 'CC1 / CC2', volt: '0.4V – 1.8V', desc: 'फास्ट चार्जर पहचान व उल्टा-सीधा केबल सेंस' },
      { pin: 'A6 / B6', name: 'D+', volt: 'GR: 400–650', desc: 'USB डेटा प्लस (कंप्यूटर कनेक्शन व फास्ट चार्ज)' },
      { pin: 'A7 / B7', name: 'D-', volt: 'GR: 400–650', desc: 'USB डेटा माइनस' }
    ]
  },
  {
    id: 'battery-pin',
    name: 'बैटरी कनेक्टर (4-Pin / FPC)',
    type: 'कनेक्टर',
    note: 'सामान्य Android स्मार्टफोन बैटरी कनेक्टर का मानक पिन लेआउट।',
    pins: [
      { pin: '1', name: 'VBAT (+)', volt: '3.7V – 4.2V', desc: 'मुख्य बैटरी पॉजिटिव सप्लाई (PMIC/CHG को)' },
      { pin: '2', name: 'BAT_ID / BSI', volt: '1.0V – 1.8V', desc: 'बैटरी पहचान सिग्नल (कटे तो नो चार्जिंग/रीस्टार्ट)' },
      { pin: '3', name: 'BAT_TEMP / NTC', volt: '0.6V – 1.4V', desc: 'बैटरी तापमान सेंसर (खराब तो Temperature Error)' },
      { pin: '4', name: 'GND (-)', volt: '0V (बीप)', desc: 'ग्राउंड (नेगेटिव) कनेक्शन' }
    ]
  },
  {
    id: 'backlight-ic-pin',
    name: 'बैकलाइट बूस्ट IC (सामान्य 6-Pin)',
    type: 'IC पिनआउट',
    note: 'Tecno, Itel, Redmi, Realme आदि के बजट फोन में आम 6-पिन लाइट IC (जैसे AL65 / TPS61161)।',
    pins: [
      { pin: '1', name: 'SW (Switch)', volt: '3.8V → 20V+', desc: 'बूस्ट कॉइल और शॉटकी डायोड के बीच की लाइन' },
      { pin: '2', name: 'GND', volt: '0V', desc: 'ग्राउंड' },
      { pin: '3', name: 'FB (Feedback)', volt: '0.2V – 0.4V', desc: 'LED- कैथोड (रोशनी कंट्रोल/फीडबैक)' },
      { pin: '4', name: 'EN / PWM', volt: '1.8V (On)', desc: 'CPU या डिस्प्ले से आने वाला चालू करने का सिग्नल' },
      { pin: '5', name: 'OVP', volt: '15V – 24V', desc: 'ओवर-वोल्टेज प्रोटेक्शन (LED+ / Anode)' },
      { pin: '6', name: 'VIN', volt: '3.7V – 4.2V', desc: 'VPH_PWR इनपुट सप्लाई' }
    ]
  },
  {
    id: 'charging-line',
    name: 'चार्जिंग IC मुख्य टेस्ट पॉइंट्स',
    type: 'IC पिनआउट',
    note: 'BQ / MT6357 / SGM41511 सीरीज चार्जिंग IC की मुख्य जाँच लाइन्स।',
    pins: [
      { pin: '1', name: 'VBUS_IN', volt: '5.0V – 9.0V', desc: 'चार्जिंग पोर्ट / OVP से आने वाली सप्लाई' },
      { pin: '2', name: 'PMID', volt: '5.0V', desc: 'इनपुट फ़िल्टर आउटपुट (शॉर्ट हो तो गर्म होगी)' },
      { pin: '3', name: 'VPH_PWR / VSYS', volt: '3.7V – 4.2V', desc: 'पूरे मदरबोर्ड की मुख्य सप्लाई लाइन' },
      { pin: '4', name: 'VBAT_CHG', volt: '3.8V – 4.4V', desc: 'बैटरी चार्ज करने वाला आउटपुट' },
      { pin: '5', name: 'SDA / SCL', volt: '1.8V', desc: 'CPU से I2C कम्युनिकेशन लाइन' }
    ]
  }
]

export const SMD_FOOTPRINTS = [
  { size: '0201', dim: '0.6 × 0.3 mm', use: 'CPU/PMIC के ठीक पास बेहद छोटे फ़िल्टर कैपेसिटर व रजिस्टर', tip: 'माइक्रोस्कोप और पतली नोक की चिमटी से ही काम करें।' },
  { size: '0402', dim: '1.0 × 0.5 mm', use: 'ज्यादातर Android फोन में आम SMD रजिस्टर और कैपेसिटर', tip: '300°C–320°C पर हल्का फ्लक्स लगाकर उतारें।' },
  { size: '0603', dim: '1.6 × 0.8 mm', use: 'चार्जिंग लाइन, ऑडियो और मिडियम-करंट सप्लाई पार्ट्स', tip: 'हाथ से आयरन द्वारा भी आसानी से बदला जा सकता है।' },
  { size: '0805 / 1206', dim: '2.0 × 1.25 mm+', use: 'बड़े फ़िल्टर कैपेसिटर, फ्यूज और पावर कॉइल्स', tip: 'पैड उखड़ने से बचाने के लिए दोनों सिरों पर बराबर हीट दें।' }
]

export const BRAND_GUIDES = [
  {
    brand: 'Tecno / Itel / Infinix (Transsion)',
    chipset: 'ज़्यादातर MediaTek (MTK) और Unisoc (SPD)',
    commonModels: 'Tecno Spark, Pop, Camon, Pova • Itel A-Series, Vision, S-Series',
    faults: [
      'बजट मॉडलों में चार्जिंग Sub-board फ्लेक्स पत्ता और टाइप-C / माइक्रो USB पोर्ट की खराबी सबसे आम है।',
      'नो बैकलाइट: 6-पिन लाइट IC के पास 10µH–22µH बूस्ट कॉइल और शॉटकी डायोड (SS14/SS24) चेक करें।',
      'डेड / लोगो हैंग (Unisoc/MTK): बैटरी ID लाइन और eMMC VCC (2.8V) / VCCQ (1.8V) सप्लाई जाँचें।',
      'टच या डिस्प्ले न चलना: FPC कनेक्टर पर अक्सर जंग (Corrosion) मिलती है — IPA से साफ़ कर रीसोल्डर करें।'
    ],
    tip: 'सॉफ्टवेयर टेस्टिंग के लिए MTK मॉडलों में BROM मोड (Vol+ & Vol-) और Unisoc में SPD डाउनलोड मोड काम आता है।'
  },
  {
    brand: 'Xiaomi / Redmi / Poco',
    chipset: 'Qualcomm Snapdragon और MediaTek',
    commonModels: 'Redmi Note सीरीज, Redmi A/9/10/12, Poco M/X',
    faults: [
      'PMIC / Charging IC शॉर्टिंग (खासकर Note सीरीज में VPH_PWR लाइन पर कैपेसिटर शॉर्ट)।',
      'ऑडियो / टच / कैमरा एक साथ बंद होना: अक्सर CPU के ड्राई सोल्डर (Reballing) की समस्या।',
      'फास्ट चार्जिंग बंद या 1% पर अटकना: चार्जिंग फ्लेक्स कनेक्टर और BQ/PMI चार्जिंग IC चेक करें।',
      'डेड होने पर पहले मेन बोर्ड व Sub-board को जोड़ने वाली पतली फ्लेक्स केबल भी जाँचें।'
    ],
    tip: 'Qualcomm मॉडलों में EDL 9008 मोड से पोर्ट डिटेक्शन चेक करके पता करें कि CPU/eMMC जिंदा है या नहीं।'
  },
  {
    brand: 'Realme / Oppo',
    chipset: 'MediaTek और Qualcomm Snapdragon',
    commonModels: 'Realme C/Narzo/Number सीरीज • Oppo A/F/Reno सीरीज',
    faults: [
      'चार्जिंग कनेक्ट-डिस्कनेक्ट या स्लो चार्जिंग: OVP IC, पोर्ट लेग्स और बैटरी थर्मल (NTC) लाइन चेक करें।',
      'नेटवर्क नो सर्विस: WTR/RF IC के पास 1.8V/1.0V सप्लाई और कोएक्सियल एंटीना केबल देखें।',
      'ऑटो रीस्टार्ट: बैटरी में लगे छोटे फ्यूज/प्रोटेक्शन बोर्ड की खराबी बहुत आम होती है।'
    ],
    tip: 'बैटरी फ्यूज खराब होने पर फोन चार्जर लगाने पर ऑन होता है पर निकालने पर बंद हो जाता है।'
  },
  {
    brand: 'Vivo',
    chipset: 'MediaTek और Qualcomm',
    commonModels: 'Vivo Y-Series, V-Series, T-Series',
    faults: [
      'नो डिस्प्ले / हाफ लाइट: LCD कनेक्टर के पास EMI फ़िल्टर और ग्राफिक IC (±5V) की जाँच करें।',
      'चार्जिंग पर गर्म होना: Sub-board के TVS डायोड या OVP प्रोटेक्शन IC में शॉर्टिंग देखें।',
      'माइक काम न करना: चार्जिंग पत्ता (Sub-board) बदलने से पहले मुख्य FPC कनेक्टर पर GR वैल्यू चेक करें।'
    ],
    tip: 'Vivo के अधिकतर नए फोनों में डबल-साइड टेप मजबूत होता है, बैटरी निकालते समय पतला प्लास्टिक कार्ड व हल्का IPA इस्तेमाल करें।'
  },
  {
    brand: 'Samsung',
    chipset: 'Exynos, MediaTek और Qualcomm',
    commonModels: 'Galaxy M/F/A सीरीज (A12, A14, M31 आदि)',
    faults: [
      'Moisture Detected (पानी का निशान): चार्जिंग पोर्ट साफ़ करें और Sub-board बदलकर या IPA से साफ़ करके चेक करें।',
      'नो चार्जिंग / फेक चार्जिंग: IF PMIC (S2MU/SM5713 सीरीज) और चार्जिंग पत्ता के पिन्स जाँचें।',
      'नेटवर्क गायब या फ्लाइट मोड ग्रे: RF PA IC और एंटीना स्विच की सप्लाई देखें।'
    ],
    tip: 'Samsung में चार्जिंग और नेटवर्क की जाँच के लिए *#0*# हार्डवेयर टेस्ट मेनू बहुत उपयोगी है।'
  }
]
