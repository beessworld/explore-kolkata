const places = [
  { id: 'victoria', name: 'Victoria Memorial', category: 'Landmark', image: 'victoria', alt: 'The domed white marble Victoria Memorial', description: 'Walk the gardens around this marble landmark, then explore the galleries inside.', destination: 'Victoria Memorial, Queens Way, Kolkata' },
  { id: 'howrah', name: 'Howrah Bridge', category: 'Landmark', image: 'bridge', alt: 'The steel spans of Howrah Bridge over the Hooghly', description: 'Cross the Hooghly on the city’s iconic steel bridge and watch the river traffic below.', destination: 'Howrah Bridge, West Bengal' },
  { id: 'museum', name: 'Indian Museum', category: 'Museum', image: 'museum', alt: 'The colonnaded Indian Museum building', description: 'Take your time with sculpture, fossils and the galleries around the museum’s courtyard.', destination: 'Indian Museum, 27 Jawaharlal Nehru Road, Kolkata' },
  { id: 'college', name: 'College Street', category: 'Neighborhood', image: 'college', alt: 'Street scene on College Street', description: 'Browse pavement bookstalls for secondhand finds and stop for coffee nearby.', destination: 'College Street Book Market, Kolkata' },
  { id: 'kumartuli', name: 'Kumartuli', category: 'Neighborhood', image: 'kumartuli', alt: 'Durga idol at Kumartuli', description: 'Explore the potters’ quarter, where artisans shape clay idols in small workshops.', destination: 'Kumartuli, Kolkata' },
  { id: 'prinsep', name: 'Prinsep Ghat', category: 'Riverfront', image: 'prinsep', alt: 'Prinsep Ghat’s columned pavilion', description: 'See the white riverside pavilion and follow the promenade along the Hooghly.', destination: 'Prinsep Ghat, Kolkata' }
];

const foods = [
  { name: 'Kathi rolls', image: 'roll', description: 'Flaky paratha wrapped around spiced fillings, onions and a squeeze of lime.', tip: 'Look around Park Street.' },
  { name: 'Puchka', image: 'puchka', description: 'Crisp shells filled with spiced potato and sharp tamarind water, served one at a time.', tip: 'Try a street stall around Vivekananda Park.' },
  { name: 'Mishti doi', image: 'doi', description: 'Sweet set yogurt with a caramel note, often served chilled in an earthen cup.', tip: 'Ask for it at a Bengali sweet shop.' },
  { name: 'Kolkata biryani', image: 'biryani', description: 'Fragrant rice and spiced meat with the city’s signature golden potato.', tip: 'Look in the Park Circus area.' }
];

const culture = [
  { name: 'Durga Puja', image: 'puja', category: 'Festival', description: 'During the festival, neighborhood pandals become temporary spaces for worship, art and gathering. Walk between a few nearby pandals to see how each community interprets the celebration.' },
  { name: 'The bookshops of College Street', image: 'college', category: 'Books', description: 'Bring a title to hunt for or browse the pavement stacks. Used novels, textbooks and Bengali editions share space along the same street.' },
  { name: 'The artisans of Kumartuli', image: 'kumartuli', category: 'Craft', description: 'Look for figures at different stages, from straw frames to painted clay. Ask the artisans before entering workshops or taking photographs.' }
];

const routes = [
  { name: 'One-day highlights', days: [
    ['Start at Victoria Memorial and take a garden walk.', 'Visit the Indian Museum, then stop near Park Street for a kathi roll.', 'Follow the Hooghly promenade at Prinsep Ghat around sunset.']
  ] },
  { name: 'Two days at an easier pace', days: [
    ['Cross Howrah Bridge and watch the boats on the Hooghly.', 'Explore the Kumartuli lanes and pause for a Bengali lunch.', 'Browse College Street and finish with mishti doi.'],
    ['Spend the morning in the Victoria Memorial gardens and galleries.', 'Choose a few Indian Museum galleries and take a break for puchka.', 'Walk at Prinsep Ghat, then finish the day with Kolkata biryani.']
  ] }
];

const storageKey = 'explore-kolkata-day-plan-v1';
const byId = (id) => document.getElementById(id);
const search = byId('search');
const category = byId('category');
const grid = byId('place-grid');
const planList = byId('plan-list');
const emptyPlan = byId('plan-empty');
const storageWarning = byId('storage-warning');

function loadPlan() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return new Set(Array.isArray(stored) ? stored.filter((id) => places.some((place) => place.id === id)) : []);
  } catch (error) {
    if (error.name !== 'SyntaxError') storageWarning.hidden = false;
    return new Set();
  }
}

const saved = loadPlan();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  let index = 0;
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    if (!motion.matches) {
      target.style.setProperty('--delay', Math.min(index++, 3) * 65 + 'ms');
      target.classList.add('reveal');
      target.addEventListener('animationend', () => target.classList.remove('reveal'), { once: true });
    }
    observer.unobserve(target);
  }
}, { threshold: .12 }) : null;

function observeCards(container) {
  if (!motion.matches) for (const card of container.children) observer?.observe(card);
}

motion.addEventListener('change', () => {
  document.querySelectorAll('.reveal').forEach((card) => card.classList.remove('reveal'));
});

function directions(place) {
  const url = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(place.destination);
  return '<a href="' + url + '" target="_blank" rel="noopener noreferrer" aria-label="Get Directions to ' + place.name + ' (opens in a new tab)">Get Directions</a>';
}

// Card fields come from the fixed local catalog. Search input is never inserted into HTML.
function card(item, actions = '') {
  return '<article class="card"><img src="assets/' + item.image + '.jpg" alt="' + (item.alt || '') + '" width="640" height="400" loading="lazy"><div class="card-body">' +
    (item.category ? '<p class="eyebrow">' + item.category + '</p>' : '') +
    '<h3>' + item.name + '</h3><p>' + item.description + '</p>' +
    (item.tip ? '<strong>' + item.tip + '</strong>' : '') + actions + '</div></article>';
}

function renderPlaces(animate = false) {
  const query = search.value.trim().toLowerCase();
  const matches = places.filter((place) => place.name.toLowerCase().includes(query) && (!category.value || place.category === category.value));
  for (const oldCard of grid.children) observer?.unobserve(oldCard);
  grid.innerHTML = matches.map((place) => card(place,
    '<div class="card-actions">' + directions(place) + '<button class="button outline" type="button" data-save="' + place.id +
    '" aria-label="Save ' + place.name + '" aria-pressed="' + saved.has(place.id) + '">' + (saved.has(place.id) ? 'Saved' : 'Save place') + '</button></div>'
  )).join('');
  byId('empty').hidden = matches.length > 0;
  byId('results').textContent = matches.length + (matches.length === 1 ? ' place' : ' places');
  if (animate) observeCards(grid);
}

function renderPlan() {
  const stops = [...saved].map((id) => places.find((place) => place.id === id));
  byId('count').textContent = stops.length;
  emptyPlan.hidden = stops.length > 0;
  planList.innerHTML = stops.map((place) =>
    '<li><strong>' + place.name + '</strong><div>' + directions(place) +
    '<button type="button" class="button outline" data-remove="' + place.id + '" aria-label="Remove ' +
    place.name + ' from My Day Plan">Remove</button></div></li>').join('');
}

function togglePlace(id) {
  const place = places.find((entry) => entry.id === id);
  if (!place) return;
  const adding = !saved.has(id);
  if (adding) saved.add(id);
  else saved.delete(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
    storageWarning.hidden = true;
  } catch {
    storageWarning.hidden = false;
  }
  const button = grid.querySelector('[data-save="' + id + '"]');
  if (button) {
    button.setAttribute('aria-pressed', String(adding));
    button.textContent = adding ? 'Saved' : 'Save place';
  }
  renderPlan();
  byId('announcement').textContent = place.name + (adding ? ' added to My Day Plan.' : ' removed from My Day Plan.');
}

for (const group of new Set(places.map((place) => place.category))) category.add(new Option(group, group));
search.addEventListener('input', () => renderPlaces());
category.addEventListener('change', () => renderPlaces());
byId('reset').addEventListener('click', () => {
  search.value = '';
  category.value = '';
  renderPlaces();
  search.focus();
});
grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-save]');
  if (button) togglePlace(button.dataset.save);
});
planList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const buttons = [...planList.querySelectorAll('[data-remove]')];
  const index = buttons.indexOf(button);
  togglePlace(button.dataset.remove);
  const remaining = planList.querySelectorAll('[data-remove]');
  (remaining[Math.min(index, remaining.length - 1)] || emptyPlan.querySelector('a')).focus();
});

const nav = byId('nav');
const menu = document.querySelector('.menu');
const mobileLayout = matchMedia('(max-width: 720px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !mobileLayout.matches) return;
  setMenu(false);
  const section = document.querySelector(link.hash);
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
});
mobileLayout.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

renderPlaces(true);
renderPlan();
for (const [id, items] of [['food-grid', foods], ['culture-grid', culture]]) {
  const container = byId(id);
  container.innerHTML = items.map((item) => card(item)).join('');
  observeCards(container);
}
byId('route-grid').innerHTML = routes.map((route) =>
  '<article class="route"><h3>' + route.name + '</h3>' + route.days.map((day, index) =>
    (route.days.length > 1 ? '<h4>Day ' + (index + 1) + '</h4>' : '') + '<dl>' +
    day.map((stop, slot) => '<div><dt>' + ['Morning', 'Afternoon', 'Evening'][slot] + '</dt><dd>' + stop + '</dd></div>').join('') + '</dl>'
  ).join('') + '</article>'
).join('');

