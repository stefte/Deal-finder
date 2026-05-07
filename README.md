# 💰 Deal Finder - Beste Deals aus dem Internet

Eine vollständige Suchmaschine, die automatisch die besten Deals von **Amazon**, **eBay** und **Alternate** zusammensucht und anzeigt!

## 🚀 Features

✅ **Multi-Source Scraping** - Sucht gleichzeitig auf Amazon, eBay und Alternate  
✅ **Echtzeit Deals** - Aktuelle Preise und Rabatte  
✅ **Filter & Sortierung** - Nach Quelle, Preis und Rabatt filtern  
✅ **Responsive Design** - Funktioniert auf allen Geräten  
✅ **Schnelle Suche** - Parallele Anfragen für schnelle Ergebnisse  

## 📋 Voraussetzungen

- Node.js 14+ 
- npm

## 🔧 Installation

1. **Repository klonen und in das Verzeichnis wechseln**
   ```bash
   git clone https://github.com/stefte/Deal-finder.git
   cd Deal-finder
   ```

2. **Dependencies installieren**
   ```bash
   npm install
   ```

3. **Server starten**
   ```bash
   npm start
   ```
   Der Server läuft dann unter `http://localhost:5000`

4. **Frontend öffnen**
   - Öffne `index.html` im Browser
   - Oder navigiere zu `http://localhost:5000` (nach CORS-Konfiguration)

## 📡 API Endpoints

### Suchen
```
GET /api/search?query=Laptop
```
Gibt alle Deals für die Suche zurück.

### Alle Deals abrufen
```
GET /api/deals
```
Gibt die letzten Suchergebnisse zurück.

### Deals filtern
```
GET /api/deals/filter?source=Amazon&minPrice=100&maxPrice=500
```
Filtiert Deals nach Quelle und Preis.

**Filter-Parameter:**
- `source` - Amazon, eBay, oder Alternate
- `minPrice` - Minimaler Preis
- `maxPrice` - Maximaler Preis

## 🛠️ Unterstützte Shops

- 🟨 Amazon.de
- 🔴 eBay.de  
- 🔵 Alternate.de

## 📱 Beispiel Suche

```
GET http://localhost:5000/api/search?query=PS5
```

**Response:**
```json
{
  "total": 42,
  "deals": [
    {
      "source": "Amazon",
      "title": "PlayStation 5 Konsole Standard Edition",
      "price": "499.99",
      "originalPrice": "599.99",
      "discount": "17%",
      "rating": "4.5 von 5",
      "link": "https://amazon.de/...",
      "timestamp": "2026-05-07T15:00:00Z"
    }
  ]
}
```

## 🔌 Integration

### Mit React
```javascript
const [deals, setDeals] = useState([]);

const searchDeals = async (query) => {
  const res = await fetch(`http://localhost:5000/api/search?query=${query}`);
  const data = await res.json();
  setDeals(data.deals);
};
```

### Mit Vanilla JavaScript
```javascript
fetch('http://localhost:5000/api/search?query=Laptop')
  .then(res => res.json())
  .then(data => console.log(data.deals));
```

## ⚙️ Konfiguration

Erstelle eine `.env` Datei:
```
PORT=5000
NODE_ENV=development
```

## 🚨 Troubleshooting

**"No results returned"**
- Der Server läuft wahrscheinlich nicht
- Überprüfe: `npm start` in dem Verzeichnis

**CORS Fehler**
- CORS ist bereits in `server.js` aktiviert
- Stelle sicher, dass Frontend und Backend die gleiche URL verwenden

**Timeout bei Suche**
- Die Websites antworten langsam
- Das ist normal beim Web Scraping
- Erhöhe den Timeout in `server.js` bei Bedarf

## 📈 Zukunftsfeatures

- 📊 Preisverlauf speichern
- 📧 Deal-Benachrichtigungen per Email
- 💾 SQLite/MongoDB Datenbank
- 🔔 Push Notifications
- 🌐 Mehr Shops hinzufügen
- 🎯 Smarte Filterung
- ⭐ Favoriten speichern

## 📄 Lizenz

MIT - Frei verwendbar

## 👨‍💻 Entwicklung

Fragen oder Verbesserungen? Öffne ein Issue oder einen PR!

---

**Deal Finder** - Weil die besten Deals nicht von allein zu dir kommen! 🎯
