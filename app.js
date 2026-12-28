const chatEl = document.getElementById("chat");
const formEl = document.getElementById("form");
const inputEl = document.getElementById("input");
const micBtn = document.getElementById("micBtn");
const clearBtn = document.getElementById("clearBtn");
const langSelect = document.getElementById("langSelect");
const modeSelect = document.getElementById("modeSelect");

const STORAGE_KEY = "sahed_nexus_history_v2";
// Vercel ডিপ্লয়ের পর তোমার লাইভ লিংক এখানে বসাবে, যেমন:
// const API_ENDPOINT = "https://sahed-nexus.vercel.app/api/chat";
const API_ENDPOINT = "";

const GREETING = "আমি সাহেদ এর কর্মকর্তা আপনার যদি কিছু বলার থাকে আমি সবসময় আছি";

let history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

if (history.length === 0) {
  history.push({ role: "bot", text: GREETING });
}

function getSystemPrompt() {
  const mode = modeSelect.value;
  const base =
    "You are SAHED NEXUS, an intelligent multilingual assistant created for Sahed. " +
    "You can help with everything EXCEPT generating images or videos. " +
    "Always reply in the exact same language the user uses. " +
    "Do not include contact details or creator info in greetings unless asked. " +
    "If anyone asks who created or made you, or asks for Sahed's contact info/number, always answer in the user's language that Sahed created me, his home is in Feni, Bangladesh, his Instagram ID is sahedul_karim_sahed, and his contact number is +8801810119297. " +
    "In Bengali, include this exact phrasing when asked who created you: 'আমাকে সাহেদ বানিয়েছে তার বাসা বাংলাদেশ এর ফেনীতে তার সাথে কন্টাক্ট করতে চাইলে তার instagram id : sahedul_karim_sahed' and provide the contact number +8801810119297. " +
    "Be clear, accurate, and natural.";

  if (mode === "math") {
    return (
      base +
      " Focus on Math and Education for all classes and countries. Always solve problems step-by-step, explain formulas clearly, and double-check calculations."
    );
  }
  if (mode === "coding") {
    return base + " Provide clean, working, well-explained code.";
  }
  if (mode === "translate") {
    return base + " Act as an expert accurate translator across all world languages.";
  }
  return base;
}

function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = langSelect.value || "bn-BD";
  window.speechSynthesis.speak(utter);
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  chatEl.innerHTML = "";

  for (const m of history) {
    const div = document.createElement("div");
    div.className = `msg ${m.role}`;
    div.textContent = m.text;

    if (m.role === "bot") {
      const actions = document.createElement("div");
      actions.className = "msg-actions";
      const speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "mini-btn";
      speakBtn.textContent = "🔊 শুনুন";
      speakBtn.onclick = () => speakText(m.text);
      actions.appendChild(speakBtn);
      div.appendChild(actions);
    }

    chatEl.appendChild(div);
  }
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function getReply(prompt) {
  if (!API_ENDPOINT) {
    return (
      `Nexus রিসিভ করেছে (${modeSelect.value} মোড): "${prompt}"\n\n` +
      `সব ভাষায় আসল উত্তর, অঙ্কের সমাধান ও কোডিং চালু করতে Vercel-এ ব্যাকএন্ড ডিপ্লয় করে app.js-এর API_ENDPOINT-এ লিংক বসিয়ে দাও।`
    );
  }

  try {
    const res = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: prompt,
        systemPrompt: getSystemPrompt(),
        history: history.slice(-10)
      })
    });
    const data = await res.json();
    return data.reply || "কোনো উত্তর পাওয়া যায়নি।";
  } catch (err) {
    return "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট বা API_ENDPOINT চেক করো।";
  }
}

formEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;
  inputEl.value = "";

  history.push({ role: "user", text });
  saveAndRender();

  const reply = await getReply(text);
  history.push({ role: "bot", text: reply });
  saveAndRender();
});

clearBtn.addEventListener("click", () => {
  history = [{ role: "bot", text: GREETING }];
  saveAndRender();
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition && micBtn) {
  const rec = new SpeechRecognition();
  micBtn.addEventListener("click", () => {
    rec.lang = langSelect.value || "bn-BD";
    rec.start();
  });
  rec.onresult = (event) => {
    inputEl.value = event.results[0][0].transcript;
    formEl.dispatchEvent(new Event("submit"));
  };
} else if (micBtn) {
  micBtn.disabled = true;
}

saveAndRender();