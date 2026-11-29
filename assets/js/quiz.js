window.GKQuiz = (() => {
  let questions = [];
  let index = 0;
  let correct = 0;
  let answered = false;
  let category = "all";
  const $ = id => document.getElementById(id);

  function start(selectedCategory = "all", dailyOnly = false) {
    category = selectedCategory;
    const all = window.GKApp.getQuestions();
    questions = selectedCategory === "all" ? [...all] : all.filter(q => q.category === selectedCategory);
    if (dailyOnly && questions.length) {
      const todayIndex = new Date().getDate() % questions.length;
      questions = [questions[todayIndex], ...questions.filter((_, i) => i !== todayIndex)].slice(0, Math.min(10, questions.length));
    } else {
      questions = shuffle(questions).slice(0, Math.min(10, questions.length));
    }
    if (!questions.length) { window.GKApp.toast("इस श्रेणी में अभी प्रश्न उपलब्ध नहीं हैं"); return; }
    index = 0;
    correct = 0;
    render();
    window.GKApp.showScreen("quizScreen");
  }

  function render() {
    const q = questions[index];
    answered = false;
    $("quizCategoryLabel").textContent = window.GKApp.categoryName(q.category);
    $("questionPosition").textContent = "प्रश्न " + (index + 1) + " / " + questions.length;
    $("questionNumber").textContent = String(index + 1).padStart(2, "0");
    $("questionText").textContent = q.question;
    const percent = Math.round(index / questions.length * 100);
    $("progressPercent").textContent = percent + "%";
    $("progressBar").style.width = percent + "%";
    $("answerFeedback").textContent = "";
    $("answerFeedback").className = "answer-feedback";
    $("nextQuestionBtn").disabled = true;
    $("nextQuestionBtn").innerHTML = index === questions.length - 1 ? "परिणाम देखें <span>→</span>" : "अगला सवाल <span>→</span>";
    $("optionsList").innerHTML = q.options.map((option, i) => '<button class="option-button" type="button" data-option="' + i + '"><span class="option-letter">' + String.fromCharCode(65 + i) + '</span><span>' + window.GKApp.escapeHtml(option) + '</span></button>').join("");
    $("optionsList").querySelectorAll("[data-option]").forEach(button => button.addEventListener("click", () => choose(Number(button.dataset.option))));
  }

  function choose(choice) {
    if (answered) return;
    answered = true;
    const q = questions[index];
    const isCorrect = choice === q.answerIndex;
    if (isCorrect) correct++;
    $("optionsList").querySelectorAll("[data-option]").forEach(button => {
      const selected = Number(button.dataset.option);
      button.disabled = true;
      if (selected === q.answerIndex) button.classList.add("correct");
      else if (selected === choice) button.classList.add("wrong");
    });
    const feedback = $("answerFeedback");
    feedback.className = "answer-feedback " + (isCorrect ? "good" : "bad");
    feedback.innerHTML = (isCorrect ? "✓ बिल्कुल सही! " : "✕ सही उत्तर: " + window.GKApp.escapeHtml(q.options[q.answerIndex]) + ". ") + window.GKApp.escapeHtml(q.explanation);
    $("nextQuestionBtn").disabled = false;
    window.GKApp.speak((isCorrect ? "सही जवाब। " : "गलत जवाब। सही उत्तर है " + q.options[q.answerIndex] + "। ") + q.explanation);
  }

  function next() {
    if (!answered) return;
    if (index < questions.length - 1) { index++; render(); }
    else showResult();
  }

  function showResult() {
    const total = questions.length;
    const wrong = total - correct;
    const score = Math.round(correct / total * 100);
    const best = Math.max(Number(localStorage.getItem("bharatGkBest") || 0), score);
    localStorage.setItem("bharatGkBest", String(best));
    localStorage.setItem("bharatGkQuizCount", String(Number(localStorage.getItem("bharatGkQuizCount") || 0) + 1));
    $("finalScore").textContent = score + "%";
    $("correctCount").textContent = correct;
    $("wrongCount").textContent = wrong;
    $("totalCount").textContent = total;
    $("resultTitle").textContent = score >= 80 ? "शानदार प्रदर्शन!" : score >= 50 ? "अच्छी कोशिश!" : "अभ्यास जारी रखें!";
    $("resultSubtitle").textContent = "आपने " + total + " सवालों में से " + correct + " के सही जवाब दिए।";
    $("bestScore").textContent = best + "%";
    $("quizCount").textContent = localStorage.getItem("bharatGkQuizCount");
    window.GKApp.showScreen("resultScreen");
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  return { start, next };
})();