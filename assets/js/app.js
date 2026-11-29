window.GKApp = (() => {
  const state = { questions: [], categories: [], soundEnabled: true, currentCategory: "all" };
  const $ = (id) => document.getElementById(id);
  const categoryMeta = {
    history: { name: "इतिहास", icon: "🏛️", color: "blue" },
    geography: { name: "भूगोल", icon: "🌍" },
    science: { name: "विज्ञान", icon: "🔬" },
    polity: { name: "भारतीय राजव्यवस्था", icon: "⚖️" },
    india: { name: "भारत सामान्य ज्ञान", icon: "🇮🇳" },
    maharashtra: { name: "महाराष्ट्र GK", icon: "🚩" }
  };

  async function init() {
    try {
      const response = await fetch("data/questions.json");
      if (!response.ok) throw new Error("प्रश्न डेटा लोड नहीं हुआ");
      const data = await response.json();
      state.questions = data.questions || [];
      state.categories = data.categories || [];
      renderHome();
      renderSaved();
      $("todayLabel").textContent = new Intl.DateTimeFormat("hi-IN", { day: "numeric", month: "short" }).format(new Date());
      $("questionCount").textContent = state.questions.length;
      $("bestScore").textContent = localStorage.getItem("bharatGkBest") ? localStorage.getItem("bharatGkBest") + "%" : "—";
      $("quizCount").textContent = localStorage.getItem("bharatGkQuizCount") || "0";
      bindNavigation();
      $("soundToggle").addEventListener("click", () => {
        state.soundEnabled = !state.soundEnabled;
        $("soundToggle").textContent = state.soundEnabled ? "🔊" : "🔇";
        toast(state.soundEnabled ? "आवाज़ चालू है" : "आवाज़ बंद है");
        if (!state.soundEnabled && "speechSynthesis" in window) speechSynthesis.cancel();
      });
      $("searchInput").addEventListener("input", (event) => renderSearch(event.target.value));
      $("startDailyBtn").addEventListener("click", () => window.GKQuiz.start("all"));
      $("navQuiz").addEventListener("click", () => window.GKQuiz.start("all"));
      $("backHomeBtn").addEventListener("click", () => showScreen("homeScreen"));
      $("homeFromResultBtn").addEventListener("click", () => showScreen("homeScreen"));
      $("retryBtn").addEventListener("click", () => window.GKQuiz.start(state.currentCategory));
      $("nextQuestionBtn").addEventListener("click", () => window.GKQuiz.next());
      $("speakQuestionBtn").addEventListener("click", () => {
        const question = $("questionText").textContent;
        speak(question);
      });
      $("dailyCard").addEventListener("click", (event) => {
        if (event.target.closest("[data-daily-start]")) window.GKQuiz.start("all", true);
      });
      if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("service-worker.js").catch(() => {});
      }
    } catch (error) {
      $("dailyCard").innerHTML = '<p class="muted">प्रश्न डेटा लोड नहीं हो पाया। इंटरनेट कनेक्शन जाँचें या ऐप को वेब सर्वर से खोलें।</p>';
      console.error(error);
    }
  }

  function bindNavigation() {
    document.querySelectorAll(".nav-item[data-screen]").forEach(button => {
      button.addEventListener("click", () => showScreen(button.dataset.screen));
    });
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(screen => screen.classList.toggle("active", screen.id === id));
    document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.screen === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderHome() {
    const grid = $("categoryGrid");
    grid.innerHTML = state.categories.map(category => {
      const meta = categoryMeta[category.id] || { name: category.name, icon: "📘" };
      const count = state.questions.filter(q => q.category === category.id).length;
      return '<button class="category-card" type="button" data-category="' + escapeHtml(category.id) + '"><span class="category-icon">' + meta.icon + '</span><strong>' + escapeHtml(meta.name || category.name) + '</strong><small>' + count + ' अभ्यास प्रश्न</small></button>';
    }).join("");
    grid.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => window.GKQuiz.start(button.dataset.category)));
    const daily = state.questions[new Date().getDate() % state.questions.length];
    if (daily) {
      $("dailyCard").innerHTML = '<div><span class="eyebrow">आज का सवाल · ' + escapeHtml(categoryName(daily.category)) + '</span><h3>' + escapeHtml(daily.question) + '</h3><p class="muted">अपना ज्ञान जाँचने के लिए क्विज़ खेलें।</p></div><button class="text-button" data-daily-start type="button">उत्तर दें →</button>';
    }
  }

  function categoryName(id) {
    const found = state.categories.find(item => item.id === id);
    return found ? found.name : "सामान्य ज्ञान";
  }

  function speak(text) {
    if (!state.soundEnabled) { toast("आवाज़ बंद है"); return; }
    if (!("speechSynthesis" in window)) { toast("इस डिवाइस पर टेक्स्ट-टू-स्पीच उपलब्ध नहीं है"); return; }
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    speechSynthesis.speak(utterance);
  }

  function savedIds() {
    try { return JSON.parse(localStorage.getItem("bharatGkSaved") || "[]"); } catch (_) { return []; }
  }

  function toggleSaved(id) {
    const ids = savedIds();
    const next = ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];
    localStorage.setItem("bharatGkSaved", JSON.stringify(next));
    renderSaved();
    return next.includes(id);
  }

  function renderSaved() {
    const ids = savedIds();
    const list = state.questions.filter(q => ids.includes(q.id));
    $("savedQuestions").innerHTML = list.length ? list.map(questionCard).join("") : '<p class="muted">अभी कोई सवाल सेव नहीं है। सवालों पर ☆ दबाकर उन्हें यहाँ सेव करें।</p>';
    bindQuestionActions($("savedQuestions"));
  }

  function renderSearch(term) {
    const query = term.trim().toLocaleLowerCase("hi");
    if (!query) { $("searchResults").innerHTML = '<p class="muted">खोजने के लिए कोई शब्द लिखें।</p>'; return; }
    const results = state.questions.filter(q => (q.question + " " + q.explanation + " " + q.answer).toLocaleLowerCase("hi").includes(query));
    $("searchResults").innerHTML = results.length ? results.map(questionCard).join("") : '<p class="muted">इस शब्द से कोई सवाल नहीं मिला।</p>';
    bindQuestionActions($("searchResults"));
  }

  function questionCard(q) {
    const isSaved = savedIds().includes(q.id);
    return '<article class="search-result"><span class="eyebrow">' + escapeHtml(categoryName(q.category)) + '</span><h3>' + escapeHtml(q.question) + '</h3><p><strong>उत्तर:</strong> ' + escapeHtml(q.options[q.answerIndex]) + '</p><p>' + escapeHtml(q.explanation) + '</p><div class="result-actions"><button class="small-action" data-speak="' + escapeHtml(q.id) + '" type="button">🔊 सुनें</button><button class="small-action" data-save="' + escapeHtml(q.id) + '" type="button">' + (isSaved ? "★ सेव किया" : "☆ सेव करें") + '</button></div></article>';
  }

  function bindQuestionActions(container) {
    container.querySelectorAll("[data-speak]").forEach(button => button.addEventListener("click", () => {
      const q = state.questions.find(item => item.id === button.dataset.speak);
      if (q) speak(q.question + ". सही उत्तर: " + q.options[q.answerIndex] + ". " + q.explanation);
    }));
    container.querySelectorAll("[data-save]").forEach(button => button.addEventListener("click", () => {
      const saved = toggleSaved(button.dataset.save);
      button.textContent = saved ? "★ सेव किया" : "☆ सेव करें";
      if (document.getElementById("searchInput")) renderSearch($("searchInput").value);
    }));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function toast(message) {
    const node = $("toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("show"), 2200);
  }

  return { init, showScreen, speak, toast, escapeHtml, getQuestions: () => state.questions, categoryName, toggleSaved, savedIds, renderSaved };
})();

document.addEventListener("DOMContentLoaded", window.GKApp.init);