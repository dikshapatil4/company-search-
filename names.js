// Shows names, places, statuses and amounts in the chosen language. Company numbers never change.
(() => {
const en = 'Aarohan Agro Bluepeak Chandika Chemicals Devgiri Electricals Everline Falconry Foods Girnar Harbourly Healthcare India Indrayani Infra Jaldhara Kaveriya Limited Logistics Lotusfield Ltd Manthan Nilgirica Orchidale Packaging Parvatiya Private Pvt Quillon Rangoliya Sahyadriya Software Steels Tarangini Textiles Trading Udayan Vasundhra Westbrooke Yashodeep Zephyrus'.split(' ');
const deva = 'आरोहन एग्रो ब्लूपीक चंडिका केमिकल्स देवगिरी इलेक्ट्रिकल्स एवरलाइन फाल्कनरी फूड्स गिरनार हार्बरली हेल्थकेयर इंडिया इंद्रायणी इन्फ्रा जलधारा कावेरिया लिमिटेड लॉजिस्टिक्स लोटसफील्ड लिमिटेड मंथन नीलगिरिका ऑर्किडेल पैकेजिंग पर्वतीया प्राइवेट प्राइवेट क्विलन रंगोलिया सह्याद्रिया सॉफ्टवेयर स्टील्स तरंगिणी टेक्सटाइल्स ट्रेडिंग उदयन वसुंधरा वेस्टब्रुक यशोदीप ज़ेफायरस'.split(' ');
const words = Object.fromEntries(en.map((w, i) => [w, deva[i]]));
const states = {Delhi:'दिल्ली', Gujarat:'गुजरात', Karnataka:'कर्नाटक', Kerala:'केरल', Maharashtra:'महाराष्ट्र', Rajasthan:'राजस्थान', 'Tamil Nadu':'तमिल नाडु', Telangana:'तेलंगाना', 'Uttar Pradesh':'उत्तर प्रदेश', 'West Bengal':'पश्चिम बंगाल'};
const keys = ['Found by its old name:', 'Previously', 'Active', 'Strike Off', 'Amalgamated', 'Under Liquidation', 'State', 'Incorporated', 'Paid-up capital', 'Copy number', 'Company name', 'Old name', 'Company number', 'Status'];
const labels = {
  hi: 'पुराने नाम से मिला:|पहले|सक्रिय|हटाई गई|विलय हो चुकी|परिसमापन में|राज्य|स्थापना|चुकता पूंजी|नंबर कॉपी करें|कंपनी का नाम|पुराना नाम|कंपनी नंबर|स्थिति',
  mr: 'जुन्या नावाने सापडली:|पूर्वी|सक्रिय|रद्द केलेली|विलीन|परिसमापनात|राज्य|स्थापना|भरणा भांडवल|क्रमांक कॉपी करा|कंपनीचे नाव|जुने नाव|कंपनी क्रमांक|स्थिती',
  kn: 'ಹಳೆಯ ಹೆಸರಿನಿಂದ ಸಿಕ್ಕಿದೆ:|ಹಿಂದೆ|ಸಕ್ರಿಯ|ರದ್ದುಪಡಿಸಲಾಗಿದೆ|ವಿಲೀನಗೊಂಡಿದೆ|ಸಮಾಪನೆಯಲ್ಲಿದೆ|ರಾಜ್ಯ|ಸ್ಥಾಪನೆ|ಪಾವತಿಸಿದ ಬಂಡವಾಳ|ಸಂಖ್ಯೆ ನಕಲಿಸಿ|ಕಂಪನಿಯ ಹೆಸರು|ಹಳೆಯ ಹೆಸರು|ಕಂಪನಿ ಸಂಖ್ಯೆ|ಸ್ಥಿತಿ',
  te: 'పాత పేరుతో దొరికింది:|గతంలో|క్రియాశీలం|తొలగించబడింది|విలీనమైంది|లిక్విడేషన్‌లో ఉంది|రాష్ట్రం|స్థాపన|చెల్లించిన మూలధనం|సంఖ్యను కాపీ చేయండి|కంపెనీ పేరు|పాత పేరు|కంపెనీ సంఖ్య|స్థితి',
  ta: 'பழைய பெயரில் கிடைத்தது:|முன்பு|செயலில்|நீக்கப்பட்டது|இணைக்கப்பட்டது|கலைப்பில்|மாநிலம்|நிறுவப்பட்டது|செலுத்திய மூலதனம்|எண்ணை நகலெடு|நிறுவனப் பெயர்|பழைய பெயர்|நிறுவன எண்|நிலை',
  bn: 'পুরোনো নামে পাওয়া গেছে:|আগে|সক্রিয়|বাতিল|একীভূত|অবসায়নাধীন|রাজ্য|প্রতিষ্ঠা|পরিশোধিত মূলধন|নম্বর কপি করুন|কোম্পানির নাম|পুরোনো নাম|কোম্পানি নম্বর|অবস্থা'
};
const offset = {bn: 0x80, ta: 0x280, te: 0x300, kn: 0x380};
const digits = {hi: 'deva', mr: 'deva', bn: 'beng', ta: 'tamldec', te: 'telu', kn: 'knda'};
// Indian scripts share one Unicode layout, so Devanagari can be shifted into the others.
function script(text, lang) {
  if (!offset[lang]) return text;
  if (lang === 'bn') text = text.replace(/व/g, 'ब').replace(/ऑ/g, 'अ').replace(/ॉ/g, 'ा');
  else text = text.replace(/ऑ/g, 'आ').replace(/ॉ/g, 'ा');
  if (lang === 'ta') text = text.replace(/़/g, '').replace(/ं/g, 'न्').replace(/[खगघ]/g, 'क').replace(/छ/g, 'च').replace(/झ/g, 'ज')
    .replace(/[ठडढ]/g, 'ट').replace(/[थदध]/g, 'त').replace(/[फबभ]/g, 'प');
  return text.replace(/[\u0900-\u097F]/g, ch => String.fromCharCode(ch.charCodeAt(0) + offset[lang]));
}
// In the southern scripts a final consonant needs a mark, or it is read with an extra "a".
function name(word, lang) {
  if (['kn', 'te', 'ta'].includes(lang)) word = word.replace(/[क-ह]़?$/, c => (lang === 'ta' && c === 'न' ? 'ऩ' : c) + '्');
  if (lang === 'bn') word = word.replace(/ं(?=[तथदधन])/g, 'न्');
  return script(word, lang);
}
const select = document.getElementById('lang');
function convert(text) {
  const lang = select.value;
  if (!labels[lang]) return text;
  const local = n => new Intl.NumberFormat('en-IN-u-nu-' + digits[lang], {useGrouping: false}).format(n);
  labels[lang].split('|').forEach((t, i) => { text = text.replace(new RegExp('^(\\s*)' + keys[i] + '(?![A-Za-z])'), '$1' + t); });
  for (const [k, v] of Object.entries(states)) text = text.split(k).join(script(v, lang));
  return text
    .replace(/\d{1,2} [A-Z][a-z]{2,3} \d{4}/g, d => new Date(d + ' UTC').toLocaleDateString(`${lang}-IN-u-nu-${digits[lang]}`, {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'}))
    .replace(/₹[\d,]+/g, a => a.replace(/\d/g, local))
    .replace(/[A-Za-z]+/g, (w, at, all) => words[w] && !/\d/.test((all[at - 1] || '') + (all[at + w.length] || '')) ? name(words[w], lang) : w);
}
function apply(node) {
  if (node.nodeType === 1) { if (node !== select && !/^(SCRIPT|STYLE)$/.test(node.tagName)) node.childNodes.forEach(apply); return; }
  if (node.nodeType !== 3) return;
  if (node.nodeValue !== node.shown) node.original = node.nodeValue;
  const box = node.parentElement;
  if (box.tagName === 'OPTION' && !box.hasAttribute('value')) box.setAttribute('value', node.original); // keeps filters working
  node.shown = convert(node.original);
  if (node.nodeValue !== node.shown) node.nodeValue = node.shown;
}
new MutationObserver(list => list.forEach(m => m.type === 'characterData' ? apply(m.target) : m.addedNodes.forEach(apply)))
  .observe(document.body, {childList: true, subtree: true, characterData: true});
select.addEventListener('change', () => { document.documentElement.lang = select.value; apply(document.body); });
apply(document.body);
})();
