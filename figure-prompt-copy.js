const button = document.querySelector('[data-copy-figure-prompt]');
const prompt = document.getElementById('figure-description-prompt');
const status = document.getElementById('figure-prompt-copy-status');

if (button && prompt && status) {
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(prompt.value);
    } catch {
      prompt.focus({ preventScroll: true });
      prompt.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      if (!copied) {
        status.textContent = 'Kopieren nicht möglich. Der Text ist markiert. Bitte kopiere ihn manuell.';
        return;
      }
      button.focus({ preventScroll: true });
    }
    status.textContent = 'Prompt kopiert.';
  });
}
