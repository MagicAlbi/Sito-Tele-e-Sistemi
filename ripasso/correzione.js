for (const form of document.querySelectorAll('.review-question')) {
  const input = form.querySelector('input');
  const status = form.querySelector('.review-status');
  const solution = form.querySelector('.review-solution');
  const expected = Number(form.dataset.expected);
  const tolerance = Number(form.dataset.tolerance ?? 0);

  input.addEventListener('input', () => {
    status.textContent = '';
    delete status.dataset.result;
    solution.hidden = true;
    input.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = input.value.trim().replace(/^−/, '-').replace(',', '.');
    const answer = Number(raw);
    if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw) || !Number.isFinite(answer)) {
      status.textContent = 'Scrivi un numero, senza aggiungere l’unità di misura.';
      status.dataset.result = 'invalid';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }

    // Include the tolerance endpoints despite floating-point rounding.
    const rounding = Number.EPSILON * Math.max(1, Math.abs(expected), Math.abs(answer));
    const correct = tolerance > 0
      ? Math.abs(answer - expected) <= tolerance + rounding
      : answer === expected;

    status.textContent = correct ? 'Risultato corretto.' : 'Risultato da rivedere.';
    status.dataset.result = correct ? 'correct' : 'incorrect';
    solution.hidden = false;
  });
}
