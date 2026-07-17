// ============================================================
// Light / dark theme toggle
// ============================================================
const themeToggle = document.getElementById('theme-toggle');
const THEME_KEY = 'wanderwell-theme';

function getStoredTheme() {
  try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
}

function setStoredTheme(theme) {
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}

// Sync the toggle's ARIA state with whatever the inline head script
// already applied before first paint.
applyTheme(document.documentElement.getAttribute('data-theme') || 'light');

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  setStoredTheme(next);
});

// If the person never explicitly chose a theme, keep following the OS setting live.
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!getStoredTheme()) applyTheme(e.matches ? 'dark' : 'light');
  });
}

const form = document.getElementById('trip-form');
const results = document.getElementById('results');
const emptyState = document.getElementById('empty-state');
const formError = document.getElementById('form-error');

// ============================================================
// Attraction detail content
// Curated entries for well-known spots; everything else falls
// back to a deterministic generator so every card still opens
// into a complete "mini travel guide" modal.
// ============================================================
const ATTRACTION_DETAILS = {
  "Taj Mahal": {
    description: "An ivory-white marble mausoleum on the bank of the Yamuna, built by Emperor Shah Jahan in memory of his wife Mumtaz Mahal. Widely regarded as the finest example of Mughal architecture.",
    duration: "2–3 hours",
    bestTime: "Sunrise",
    fee: "₹1,100 (foreign) / ₹50 (Indian)",
    distance: "4.2 km",
    rating: 4.9,
    tip: "Arrive right at sunrise entry — the marble shifts color as the light changes, and the crowds are thinnest."
  },
  "Hawa Mahal": {
    description: "A five-storey pink sandstone palace with 953 intricately latticed windows, built so royal women could observe street life unseen.",
    duration: "45–60 min",
    bestTime: "Early morning",
    fee: "₹200 (foreign) / ₹50 (Indian)",
    distance: "1.1 km",
    rating: 4.6,
    tip: "Photograph the facade from the tea house directly across the street for the classic postcard shot."
  },
  "Amber Fort": {
    description: "A hilltop fort of honey-hued sandstone and marble, with mirrored halls, courtyards, and sweeping views over Maota Lake.",
    duration: "2–3 hours",
    bestTime: "Morning",
    fee: "₹500 (foreign) / ₹100 (Indian)",
    distance: "11 km",
    rating: 4.7,
    tip: "Wear comfortable shoes — the fort is far larger inside than it looks from the road."
  },
  "Baga Beach": {
    description: "One of Goa's liveliest beaches, lined with shacks, water sports operators, and beachfront nightlife.",
    duration: "Half day",
    bestTime: "Late afternoon",
    fee: "Free",
    distance: "8 km",
    rating: 4.3,
    tip: "Book parasailing or jet-skiing early in the day before the operators get booked out."
  },
  "Gateway of India": {
    description: "A 26-metre basalt arch overlooking the Arabian Sea, built to commemorate the 1911 visit of King George V.",
    duration: "30–45 min",
    bestTime: "Evening",
    fee: "Free",
    distance: "2 km",
    rating: 4.5,
    tip: "Take the short ferry from here to Elephanta Island if you have half a day free."
  },
  "Ubud Monkey Forest": {
    description: "A sanctuary of moss-covered temples and jungle canopy that's home to over 700 long-tailed macaques.",
    duration: "1–1.5 hours",
    bestTime: "Morning",
    fee: "IDR 80,000 (~₹400)",
    distance: "1.5 km",
    rating: 4.4,
    tip: "Keep sunglasses, snacks, and anything shiny zipped away — the monkeys will take them."
  },
  "Tanah Lot Temple": {
    description: "A sea temple perched on a rock formation just offshore, one of Bali's most photographed sunset spots.",
    duration: "1–2 hours",
    bestTime: "Sunset",
    fee: "IDR 60,000 (~₹300)",
    distance: "13 km",
    rating: 4.6,
    tip: "Come 90 minutes before sunset to walk the tide pools before the light show begins."
  },
};

const TIP_POOL = [
  "Visit just before sunset for the softest light and thinner crowds.",
  "Go early on a weekday morning to skip the tour-bus rush.",
  "Carry small cash — not every counter here takes cards.",
  "Pair this stop with a nearby café for the best midday break.",
  "Weekends get busy fast; a weekday visit feels far more relaxed.",
  "Bring comfortable shoes — there's more walking than it looks.",
  "Local guides at the entrance can add real context if you have the time.",
];

const BEST_TIME_POOL = ["Sunrise", "Early morning", "Late afternoon", "Sunset", "Any time"];
const DURATION_POOL = ["30–45 min", "45–60 min", "1–1.5 hours", "1–2 hours", "2–3 hours", "Half day"];
const FEE_POOL = ["Free", "₹50–₹100", "₹100–₹300", "₹300–₹600", "Donation based"];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function getAttractionDetails(place) {
  if (ATTRACTION_DETAILS[place]) {
    return ATTRACTION_DETAILS[place];
  }
  // Deterministic placeholder generator — same place always yields the
  // same "generated" details, so the demo stays consistent across visits.
  const h = hashString(place);
  return {
    description: `${place} is a well-loved local stop, worth building into your route for the atmosphere and views alone. Full details are still being added — this is placeholder copy so the interaction can be demonstrated.`,
    duration: DURATION_POOL[h % DURATION_POOL.length],
    bestTime: BEST_TIME_POOL[(h >> 2) % BEST_TIME_POOL.length],
    fee: FEE_POOL[(h >> 4) % FEE_POOL.length],
    distance: `${((h % 18) + 1.5).toFixed(1)} km`,
    rating: (4.2 + ((h % 8) / 10)).toFixed(1),
    tip: TIP_POOL[(h >> 3) % TIP_POOL.length],
  };
}

function galleryUrls(place) {
  const seed = encodeURIComponent(place.replace(/\s+/g, '-').toLowerCase());
  return [
    `https://picsum.photos/seed/${seed}/700/700`,
    `https://picsum.photos/seed/${seed}-b/500/340`,
    `https://picsum.photos/seed/${seed}-c/500/340`,
  ];
}

// Session-only "My Itinerary" state
const savedAttractions = new Set();

// ============================================================
// Modal elements & controls
// ============================================================
const modalOverlay = document.getElementById('modal-overlay');
const modalEl = document.getElementById('modal');
const modalClose = document.getElementById('modal-close');
const modalGallery = document.getElementById('modal-gallery');
const modalEyebrow = document.getElementById('modal-eyebrow');
const modalTitle = document.getElementById('modal-title');
const modalRating = document.getElementById('modal-rating');
const modalDesc = document.getElementById('modal-desc');
const modalDuration = document.getElementById('modal-duration');
const modalBesttime = document.getElementById('modal-besttime');
const modalFee = document.getElementById('modal-fee');
const modalDistance = document.getElementById('modal-distance');
const modalTip = document.getElementById('modal-tip');
const modalMaps = document.getElementById('modal-maps');
const modalAdd = document.getElementById('modal-add');
const modalAddLabel = document.getElementById('modal-add-label');

let activePlace = null;
let lastFocusedEl = null;

function updateAddButton(place) {
  const added = savedAttractions.has(place);
  modalAdd.classList.toggle('is-added', added);
  modalAddLabel.textContent = added ? 'Added to Itinerary ✓' : 'Add to My Itinerary';
}

function syncCardBadge(place) {
  const card = document.querySelector(`.attraction-card[data-place="${CSS.escape(place)}"]`);
  if (card) card.classList.toggle('is-added', savedAttractions.has(place));
}

function openModal(place, destinationName) {
  activePlace = place;
  lastFocusedEl = document.activeElement;
  const details = getAttractionDetails(place);
  const images = galleryUrls(place);

  modalEyebrow.textContent = destinationName;
  modalTitle.textContent = place;
  modalRating.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.9L5.7 21l1.7-7-5.4-4.7 7.1-.6z" fill="currentColor"/></svg> ${details.rating} rating`;
  modalDesc.textContent = details.description;
  modalDuration.textContent = details.duration;
  modalBesttime.textContent = details.bestTime;
  modalFee.textContent = details.fee;
  modalDistance.textContent = details.distance;
  modalTip.innerHTML = `<span>📝</span><span>${details.tip}</span>`;
  modalMaps.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place + ' ' + destinationName)}`;
  modalGallery.innerHTML = images.map(src => `<img src="${src}" alt="${place}" loading="lazy">`).join('');
  updateAddButton(place);

  document.body.classList.add('modal-locked');
  modalOverlay.classList.add('is-open');
  modalClose.focus();
}

function closeModal() {
  modalOverlay.classList.remove('is-open');
  document.body.classList.remove('modal-locked');
  activePlace = null;
  if (lastFocusedEl) lastFocusedEl.focus();
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('is-open')) closeModal();
});

modalAdd.addEventListener('click', () => {
  if (!activePlace) return;
  if (savedAttractions.has(activePlace)) {
    savedAttractions.delete(activePlace);
  } else {
    savedAttractions.add(activePlace);
  }
  updateAddButton(activePlace);
  syncCardBadge(activePlace);
});

// Ripple effect on any .attraction-card click
function spawnRipple(card, evt) {
  const rect = card.getBoundingClientRect();
  const ripple = document.createElement('span');
  const size = Math.max(rect.width, rect.height) * 1.4;
  ripple.className = 'ripple';
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${evt.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${evt.clientY - rect.top - size / 2}px`;
  card.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const destination = document.getElementById('destination').value.trim();
  const budget = parseFloat(document.getElementById('budget').value);
  const costPerDay = 3000;
  const maxDays = Math.floor(budget / costPerDay);

  const transportOptions = {
    Bali: "Scooters, Taxis",
    Goa: "Bike Rentals, Rickshaws",
    Jaipur: "Metro, Rickshaws, Uber",
    Manali: "Local Taxis, Buses",
    Agra: "Metro, Rickshaws, Uber",
    Varanasi: "Metro, Rickshaws, Uber",
    Mumbai: "Metro, Rickshaws, Uber",
    Delhi: "Metro, Rickshaws, Uber",
    Udaipur: "Metro, Rickshaws, Uber",
    Hyderabad:"Auto,Local taxis,buses",
    Mysore: "Metro, Rickshaws, Uber",
    Pondicherry: "Metro, Rickshaws, Uber",
    Ooty: "Metro, Rickshaws, Uber",
    LehLadakh: "Metro, Rickshaws, Uber",
    default: "Public Transport, Cabs, Car Rentals"
  };

  const attractions = {
    Bali: ["Ubud Monkey Forest", "Tegallalang Rice Terrace", "Tanah Lot Temple"],
    Goa: ["Baga Beach", "Fort Aguada", "Dudhsagar Falls"],
    Jaipur: ["Hawa Mahal", "Amber Fort", "City Palace"],
    Manali: ["Solang Valley", "Hadimba Temple", "Rohtang Pass"],
    Agra: ["Taj Mahal","Agra fort","Mehtab Bagh"],
    Varanasi: ["Kasi Vishwanath Temple","Assi ghat","Ganga Aarti Ceremony"],
    Mumbai: ["Gateway of India","Elephant Caves","Marine drives"],
    Delhi: ["Red fort","India gate","Qutub Minar"],
    Udaipur: ["City Palace","Jag Mandir","Sajjangarh Monsoon Place"],
    Hyderabad:["Charminar","Golkonda fort","Local shopping"],
    Mysore: ["Mysore palace","Chamundi hills","Mysore zoo"],
    Pondicherry: ["Promenade Beach","Auroville","Paradise beach"],
    Ooty: ["Ooty lake","Doddabetta Peak","Rose garden","Nilgiri Mountain Railway"],
    LehLadakh: ["Pangong Lake","Nubra Valley","Thiksey Monastery"],
    default: ["Explore local landmarks", "Visit city museums", "Check city parks"]
  };

  // Same validation intent as before: a destination and a positive budget
  // are required to produce a plan.
  if (!destination || isNaN(budget) || budget <= 0) {
    formError.textContent = "Enter a destination and a budget above zero to see your plan.";
    results.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }
  formError.textContent = "";

  document.getElementById('dest-out').textContent = destination;
  document.getElementById('days-out').textContent = maxDays;
  document.getElementById('cost-per-day').textContent = costPerDay;
  document.getElementById('transport').textContent =
    transportOptions[destination] || transportOptions.default;

  // Build attraction cards with seeded placeholder photography
  // (deterministic per place name, so the same spot always gets the same image).
  const attractionList = attractions[destination] || attractions.default;
  const attractionsEl = document.getElementById('attractions');
  attractionsEl.innerHTML = attractionList.map((place, i) => {
    const seed = encodeURIComponent(place.replace(/\s+/g, '-').toLowerCase());
    const imgUrl = `https://picsum.photos/seed/${seed}/480/360`;
    const added = savedAttractions.has(place);
    return `
      <article class="attraction-card${added ? ' is-added' : ''}" data-place="${place}" tabindex="0" role="button" aria-haspopup="dialog" style="animation-delay:${i * 70}ms">
        <span class="saved-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
        </span>
        <div class="attraction-media">
          <img src="${imgUrl}" alt="${place}" loading="lazy">
          <span class="attraction-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
          </span>
        </div>
        <div class="attraction-body">
          <span>${place}</span>
          <svg class="attraction-arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </article>
    `;
  }).join('');

  // Wire up click + keyboard interaction and the ripple effect on each card
  attractionsEl.querySelectorAll('.attraction-card').forEach(card => {
    const place = card.getAttribute('data-place');
    card.addEventListener('click', (e) => {
      spawnRipple(card, e);
      openModal(place, destination);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(place, destination);
      }
    });
  });

  emptyState.classList.add('hidden');
  results.classList.remove('hidden');
  results.style.animation = 'none';
  results.offsetHeight; /* reflow to restart entrance animation */
  results.style.animation = '';
});
