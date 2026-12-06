(() => {
  const form = document.querySelector('#corner-form');
  const photo = form.elements.photo;
  const preview = document.querySelector('#corner-preview');
  const status = document.querySelector('#corner-status');
  const gallery = document.querySelector('#corner-grid');
  const empty = document.querySelector('#corner-empty');
  const submit = form.querySelector('button[type="submit"]');
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  let previewUrl;

  const database = new Promise((resolve, reject) => {
    const request = indexedDB.open('explore-your-own-kolkata', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('corners', { autoIncrement: true });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  async function access(mode, action) {
    const db = await database;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('corners', mode);
      const request = action(transaction.objectStore('corners'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  function addCard(entry) {
    const card = document.createElement('article');
    card.className = 'card';
    const image = document.createElement('img');
    const url = URL.createObjectURL(entry.photo);
    image.alt = entry.name;
    image.onload = image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;

    const body = document.createElement('div');
    body.className = 'card-body';
    const title = document.createElement('h4');
    title.textContent = entry.name;
    body.append(title);
    if (entry.note) {
      const note = document.createElement('p');
      note.textContent = entry.note;
      body.append(note);
    }
    card.append(image, body);
    gallery.prepend(card);
    empty.hidden = true;
  }

  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
    preview.hidden = true;
    preview.removeAttribute('src');
  }

  function validatePhoto(file) {
    if (!file || !allowedTypes.has(file.type)) return 'Choose a JPG, PNG or WebP photo.';
    if (file.size > 10 * 1024 * 1024) return 'Choose a photo that is 10 MB or smaller.';
    return '';
  }

  photo.addEventListener('change', () => {
    clearPreview();
    const file = photo.files[0];
    const error = file ? validatePhoto(file) : '';
    photo.setCustomValidity(error);
    status.textContent = error;
    if (!file || error) return;
    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    preview.hidden = false;
  });

  preview.addEventListener('error', () => {
    clearPreview();
    const error = 'This photo could not be opened. Choose another image.';
    photo.setCustomValidity(error);
    status.textContent = error;
  });

  form.elements.name.addEventListener('input', () => form.elements.name.setCustomValidity(''));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get('name').trim();
    if (!name) {
      form.elements.name.setCustomValidity('Enter the name of your corner.');
      form.elements.name.reportValidity();
      return;
    }
    const error = validatePhoto(data.get('photo'));
    if (error) {
      photo.setCustomValidity(error);
      photo.reportValidity();
      return;
    }
    const entry = { name, note: data.get('note').trim(), photo: data.get('photo') };
    submit.disabled = true;
    status.textContent = 'Saving your corner…';
    try {
      const bitmap = await createImageBitmap(entry.photo);
      bitmap.close();
      await access('readwrite', (store) => store.add(entry));
      addCard(entry);
      form.reset();
      clearPreview();
      status.textContent = 'Your corner was added to your gallery.';
    } catch {
      status.textContent = 'Could not save this photo. Check that it opens and that your browser has space, then try again.';
    } finally {
      submit.disabled = false;
    }
  });

  for (const field of form.querySelectorAll('input, textarea, button')) field.disabled = true;
  access('readonly', (store) => store.getAll()).then((entries) => {
    entries.forEach(addCard);
    for (const field of form.querySelectorAll('input, textarea, button')) field.disabled = false;
  }).catch(() => {
    empty.textContent = 'The gallery could not be opened in this browser.';
    status.textContent = 'Photo storage is unavailable.';
  });
})();
