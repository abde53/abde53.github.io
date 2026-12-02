const preview = document.querySelector('#preview-text');
const keyboard = document.querySelector('.keyboard');
const themeNames = { midnight: 'Midnight Mode', acid: 'Acid Pop', cloud: 'Cloud Zero' };
document.querySelectorAll('[data-theme]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-theme]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    keyboard.dataset.currentTheme = button.dataset.theme;
    document.querySelector('#theme-name').textContent = themeNames[button.dataset.theme];
  });
});
let shifted = false;
let symbols = false;
const letters = 'qwertyuiopasdfghjklzxcvbnm';
const marks = '1234567890@#$%&*()-!?/:;,.=+'.split('');
function updateLabels() {
  document.querySelectorAll('[data-key]').forEach(button => {
    const key = button.dataset.key;
    const position = letters.indexOf(key);
    if (key.length === 1 && position !== -1) button.textContent = symbols ? marks[position] : shifted ? key.toUpperCase() : key;
  });
}
document.querySelectorAll('[data-key]').forEach(button => {
  button.addEventListener('mousedown', event => event.preventDefault());
  button.addEventListener('click', () => {
    const key = button.dataset.key;
    if (key === 'shift') { shifted = !shifted; button.setAttribute('aria-pressed', String(shifted)); updateLabels(); return; }
    if (key === 'symbols') { symbols = !symbols; button.setAttribute('aria-pressed', String(symbols)); button.setAttribute('aria-label', symbols ? 'Switch to letters' : 'Switch to numbers and symbols'); button.textContent = symbols ? 'ABC' : '?123'; updateLabels(); return; }
    let start = preview.selectionStart ?? preview.value.length;
    let end = preview.selectionEnd ?? start;
    let insert = '';
    if (key === 'clear') { preview.value = ''; preview.focus({ preventScroll: true }); return; }
    if (key === 'backspace') {
      if (start === end && start > 0) {
        const preceding = Array.from(preview.value.slice(0, start));
        start -= preceding.at(-1).length;
      }
    } else {
      insert = key === 'space' ? ' ' : key === 'emoji' ? '☺' : button.textContent;
    }
    if (preview.value.length - (end - start) + insert.length <= preview.maxLength) {
      preview.setRangeText(insert, start, end, 'end');
    }
    preview.focus({ preventScroll: true });
  });
});
const copyButton = document.querySelector('[data-copy-email]');
copyButton?.addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(copyButton.dataset.copyEmail);
    status.textContent = 'Email address copied.';
  } catch {
    status.textContent = 'Please select and copy the email address above.';
  }
});
