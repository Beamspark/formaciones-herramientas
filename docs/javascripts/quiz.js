function initQuizzes() {
  const summaries = document.querySelectorAll("details.quiz-option > summary");

  summaries.forEach((summary) => {
    summary.addEventListener("click", (event) => {
      event.preventDefault();

      const clickedDetails = summary.parentElement;

      // Si la pregunta ya fue respondida, no permitir cerrar ni cambiar respuesta
      if (clickedDetails.dataset.answered === "true") {
        return;
      }

      // Agrupar solo las opciones contiguas que pertenecen a esta misma pregunta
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

      // Marcar toda la pregunta como respondida y señalar la opción elegida
      questionOptions.forEach((opt) => {
        opt.dataset.answered = "true";
      });
      clickedDetails.classList.add("user-selected");

      if (clickedDetails.classList.contains("correct")) {
        // Si acierta, abre solo la correcta
        clickedDetails.open = true;
      } else {
        // Si falla, abre todas las opciones de esa pregunta para ver la solución y explicaciones
        questionOptions.forEach((opt) => {
          opt.open = true;
        });
      }
    });
  });
}

// Compatible con la carga estándar y con la navegación instantánea de MkDocs Material
if (typeof document$ !== "undefined") {
  document$.subscribe(() => initQuizzes());
} else {
  document.addEventListener("DOMContentLoaded", initQuizzes);
}
