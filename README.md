# भारत GK — हिंदी सामान्य ज्ञान ऐप

HTML, CSS और JavaScript से बना मोबाइल-फ्रेंडली GK क्विज़ प्रोटोटाइप। इसे Android WebView में लोड किया जा सकता है और वेब सर्वर पर PWA की तरह भी चलाया जा सकता है।

## सुविधाएँ

- हिंदी इंटरफेस और आधुनिक मोबाइल-फ्रेंडली डिज़ाइन
- विषय: इतिहास, भूगोल, विज्ञान, भारतीय राजव्यवस्था, भारत GK और महाराष्ट्र GK
- MCQ क्विज़, सही/गलत उत्तर और स्कोर
- हिंदी Text-to-Speech: सवाल और जवाब सुनें
- प्रश्न खोजें और पसंदीदा सवाल सेव करें
- स्थानीय डिवाइस पर सर्वश्रेष्ठ स्कोर और क्विज़ संख्या
- Service Worker द्वारा बेसिक ऑफलाइन कैश
- प्रश्न अलग JSON फाइल में

## प्रोजेक्ट संरचना

```text
bharat-gk-app/
├── index.html
├── manifest.json
├── service-worker.js
├── assets/
│   ├── css/style.css
│   └── js/app.js
│   └── js/quiz.js
└── data/questions.json
```

## स्थानीय रूप से चलाएँ

ब्राउज़र में सीधे `index.html` खोलने पर कुछ ब्राउज़र में JSON fetch और Service Worker काम नहीं करेंगे। लोकल HTTP सर्वर से चलाएँ:

1. Repository डाउनलोड करें या clone करें।
2. प्रोजेक्ट फ़ोल्डर में टर्मिनल खोलें।
3. Python उपलब्ध हो तो चलाएँ: `python -m http.server 8000`
4. ब्राउज़र में `http://localhost:8000` खोलें।

VS Code का Live Server भी इस्तेमाल कर सकते हैं।

## GitHub Pages पर प्रकाशित करें

1. GitHub Repository में Settings खोलें।
2. Pages पर जाएँ।
3. Build and deployment में Deploy from a branch चुनें।
4. Branch `main` और folder `/ (root)` चुनकर Save करें।
5. प्रकाशित URL GitHub Pages सेक्शन में दिखाई देगा।

## Android WebView

Android प्रोजेक्ट में प्रकाशित HTTPS URL किंवा bundled local assets WebView मध्ये load करा. JavaScript आणि DOM Storage आवश्यक असल्यासच सक्षम करा. WebView मध्ये Web Speech API ची उपलब्धता Android System WebView आणि device voice engine वर अवलंबून असते; Android Native TextToSpeech हा अधिक विश्वासार्ह पर्याय आहे.

## प्रश्न डेटा वाढवणे

`data/questions.json` मधील `questions` array मध्ये नवीन प्रश्न जोडा. प्रत्येक प्रश्नासाठी:

- अद्वितीय `id`
- उपलब्ध `categories` मधील `category`
- `question`
- चार `options`
- शून्यापासून मोजलेला `answerIndex`
- माहिती देणारे `explanation`

## महत्त्वाची नोंद

सध्याचे 30 प्रश्न प्रारंभिक नमुना डेटा आहेत. सार्वजनिक वापर किंवा स्पर्धा परीक्षेच्या तयारीपूर्वी प्रत्येक प्रश्न, उत्तर आणि स्पष्टीकरण अधिकृत/विश्वसनीय स्रोतांमधून पडताळा. चालू घडामोडींचे प्रश्न नियमितपणे अपडेट करणे आवश्यक आहे.

## आवृत्ती

प्रारंभिक प्रोटोटाइप — v1.0.