const body = document.body;
const toggle = document.getElementById('editToggle');
const reset = document.getElementById('resetButton');
const picker = document.getElementById('imagePicker');
const toast = document.getElementById('toast');
let selectedImage = null;
const originalHTML = document.querySelector('main').innerHTML;
const originalText = new Map();

document.querySelectorAll('[contenteditable="true"]').forEach(el => {
  originalText.set(el.dataset.key, el.innerHTML);
  el.addEventListener('input', () => saveText(el));
});

function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}
function saveText(el) {
  try {
    const saved = JSON.parse(localStorage.getItem('portfolio-content') || '{}');
    saved[el.dataset.key] = el.innerHTML;
    localStorage.setItem('portfolio-content', JSON.stringify(saved));
  } catch {}
}
function restoreText() {
  try {
    const saved = JSON.parse(localStorage.getItem('portfolio-content') || '{}');
    document.querySelectorAll('[contenteditable="true"]').forEach(el => {
      if (saved[el.dataset.key] !== undefined) el.innerHTML = saved[el.dataset.key];
    });
  } catch {}
}
restoreText();

toggle.addEventListener('click', () => {
  body.classList.toggle('edit-mode');
  const active = body.classList.contains('edit-mode');
  toggle.textContent = `Edit mode: ${active ? 'ON' : 'OFF'}`;
  toggle.classList.toggle('active', active);
  document.querySelectorAll('[contenteditable="true"]').forEach(el => el.contentEditable = active ? 'true' : 'false');
  notify(active ? 'Editing enabled' : 'Preview mode');
});

document.querySelectorAll('.project-image').forEach(box => {
  box.addEventListener('click', () => {
    if (!body.classList.contains('edit-mode')) return;
    selectedImage = box;
    picker.click();
  });
});
picker.addEventListener('change', () => {
  const file = picker.files && picker.files[0];
  if (!file || !selectedImage) return;
  const reader = new FileReader();
  reader.onload = () => {
    selectedImage.style.backgroundImage = `url("${reader.result}")`;
    selectedImage.style.backgroundSize = 'cover';
    selectedImage.style.backgroundPosition = 'center';
    selectedImage.querySelectorAll('.art-label,.sunburst,.smiley,.flower,.asterisk').forEach(el => el.style.display = 'none');
    try {
      const saved = JSON.parse(localStorage.getItem('portfolio-images') || '{}');
      saved[selectedImage.dataset.image] = reader.result;
      localStorage.setItem('portfolio-images', JSON.stringify(saved));
      notify('Image updated and saved in this browser');
    } catch {
      notify('Image loaded for this session. File may be too large to save locally.');
    }
  };
  reader.readAsDataURL(file);
  picker.value = '';
});

function restoreImages() {
  try {
    const saved = JSON.parse(localStorage.getItem('portfolio-images') || '{}');
    document.querySelectorAll('.project-image').forEach(box => {
      const src = saved[box.dataset.image];
      if (src) {
        box.style.backgroundImage = `url("${src}")`;
        box.style.backgroundSize = 'cover';
        box.style.backgroundPosition = 'center';
        box.querySelectorAll('.art-label,.sunburst,.smiley,.flower,.asterisk').forEach(el => el.style.display = 'none');
      }
    });
  } catch {}
}
restoreImages();

reset.addEventListener('click', () => {
  if (!confirm('Reset all text and images to the starter design?')) return;
  localStorage.removeItem('portfolio-content');
  localStorage.removeItem('portfolio-images');
  location.reload();
});
