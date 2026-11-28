function initQuizzes() {
  const summaries = document.querySelectorAll("details.quiz-option > summary");
  if (summaries.length === 0) return;

  // Evitar duplicar la barra si MkDocs recarga el DOM con navegación instantánea
  const existingBar = document.getElementById("quiz-scoreboard");
  if (existingBar) existingBar.remove();

  // Contar el total de preguntas agrupando opciones contiguas
  const allOptions = Array.from(document.querySelectorAll("details.quiz-option"));
  let totalQuestions = 0;
  allOptions.forEach((opt) => {
    const prev = opt.previousElementSibling;
    if (!prev || !prev.matches("details.quiz-option")) {
      totalQuestions++;
    }
  });

  let correctCount = 0;
  let incorrectCount = 0;

  // Crear la barra de marcador superior adaptada a móvil
  const scoreboard = document.createElement("div");
  scoreboard.id = "quiz-scoreboard";
  scoreboard.innerHTML = `
    <div class="quiz-stats">
      <span class="stat-badge stat-correct" title="Respuestas correctas">✓ <strong id="q-correct">0</strong></span>
      <span class="stat-badge stat-incorrect" title="Respuestas incorrectas">✗ <strong id="q-incorrect">0</strong></span>
      <span class="stat-progress"><strong id="q-answered">0</strong>/${totalQuestions}</span>
    </div>
    <button type="button" id="q-reset-btn" class="quiz-reset-btn" title="Reiniciar test">↺ Reiniciar</button>
  `;

  const article = document.querySelector(".md-content__inner");
  if (article) {
    article.insertBefore(scoreboard, article.firstChild);
  }

  const elCorrect = document.getElementById("q-correct");
  const elIncorrect = document.getElementById("q-incorrect");
  const elAnswered = document.getElementById("q-answered");
  const btnReset = document.getElementById("q-reset-btn");

  function updateScoreboard() {
    elCorrect.textContent = correctCount;
    elIncorrect.textContent = incorrectCount;
    elAnswered.textContent = correctCount + incorrectCount;
  }

  // Lógica de clic en cada opción
  summaries.forEach((summary) => {
    summary.addEventListener("click", (event) => {
      event.preventDefault();

      const clickedDetails = summary.parentElement;
      if (clickedDetails.dataset.answered === "true") {
        return;
      }

      // Agrupar todas las opciones de esta pregunta
      const questionOptions = [clickedDetails];
      let prev = clickedDetails.previousElementSibling;
      while (prev && prev.matches("details.quiz-option")) {
        questionOptions.unshift(prev);
        prev = prev.previousElementSibling;
      }
      let next = clickedDetails.nextElementSibling;
      while (next && next.matches("details.quiz-option")) {
        questionOptions.push(next);
        next = next.nextElementSibling;
      }

      questionOptions.forEach((opt) => {
        opt.dataset.answered = "true";
      });
      clickedDetails.classList.add("user-selected");

      if (clickedDetails.classList.contains("correct")) {
        correctCount++;
        clickedDetails.open = true;
      } else {
        incorrectCount++;
        questionOptions.forEach((opt) => {
          opt.open = true;
        });
      }

      updateScoreboard();
    });
  });

  // Botón para reiniciar el test completo
  btnReset.addEventListener("click", () => {
    correctCount = 0;
    incorrectCount = 0;
    updateScoreboard();

    allOptions.forEach((opt) => {
      delete opt.dataset.answered;
      opt.classList.remove("user-selected");
      opt.open = false;
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (typeof document$ !== "undefined") {
  document$.subscribe(() => initQuizzes());
} else {
  document.addEventListener("DOMContentLoaded", initQuizzes);
}
