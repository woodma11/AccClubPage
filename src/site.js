const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!motionPreference.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove('reveal-pending');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(element => {
        element.classList.add('reveal-pending');
        observer.observe(element);
    });
}

const announcements = document.querySelector('.announcements');
const tickerToggle = announcements.querySelector('.ticker-toggle');
announcements.classList.add('is-animated');
tickerToggle.hidden = false;
tickerToggle.addEventListener('click', () => {
    const paused = announcements.classList.toggle('is-paused');
    tickerToggle.textContent = paused ? 'Play' : 'Pause';
});

// Scroll progress + back to top
const progress = document.getElementById('scrollProgress');
const backTop = document.getElementById('backTop');
addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    backTop.classList.toggle('show', scrollY > 600);
}, { passive: true });
backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: motionPreference.matches ? 'auto' : 'smooth' }));

// Events explorer. Add new events here; status and countdown update themselves.
const EVENTS = [
    { id: 'pop-the-balloon', title: 'Pop the Balloon', subtitle: 'Afro Caribbean Club Version', date: '2026-11-18', time: '7:30–10:00 p.m. EST', location: 'Gleeson Hall 104', url: 'https://farmingdale.campuslabs.com/engage/event/12957919', note: 'Our fall dating game night, club edition.' },
    { id: 'big-bashment', title: 'Big Bashment Party', date: '2026-04-23', time: '6:00–10:30 p.m. EDT', location: 'Campus Center Amphitheater', url: 'https://farmingdale.campuslabs.com/engage/event/12271783', note: 'End of spring celebration with music and dancing.' },
    { id: 'karaoke', title: '90’s Rhymes and Blues Karaoke', date: '2026-04-20', time: 'Time pending verification', location: 'Venue pending verification', note: 'Date from the club archive. RamCentral listing pending verification.' },
    { id: 'love-is-blind', title: 'Love is Blind', date: '2026-04-02', time: 'Time pending verification', location: 'Venue pending verification', note: 'Date from the club archive. RamCentral listing pending verification.' }
];
const today = new Date(); today.setHours(0, 0, 0, 0);
EVENTS.forEach(e => { e.status = new Date(e.date + 'T23:59:59') >= today ? 'upcoming' : 'past'; });

const grid = document.getElementById('eventsGrid');
const empty = document.getElementById('eventsEmpty');
const searchInput = document.getElementById('eventSearch');
const sortSelect = document.getElementById('eventSort');
let activeFilter = 'all';
const interested = new Set(JSON.parse(localStorage.getItem('acc-interested') || '[]'));

function fmtDate(iso) {
    return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
function renderEvents() {
    const q = searchInput.value.trim().toLowerCase();
    let list = EVENTS.filter(e => (activeFilter === 'all' || e.status === activeFilter) &&
        (e.title + ' ' + e.location + ' ' + (e.note || '')).toLowerCase().includes(q));
    list.sort((a, b) => sortSelect.value === 'soonest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
    grid.innerHTML = list.map(e => `
        <article class="event-card archive-card">
            <span class="event-status ${e.status}">${e.status === 'upcoming' ? 'Upcoming' : 'Past event'}</span>
            <p class="eyebrow"><time datetime="${e.date}">${fmtDate(e.date)}</time></p>
            <h3>${e.title}</h3>
            ${e.subtitle ? `<p class="event-subtitle">${e.subtitle}</p>` : ''}
            <p>${e.time}<br>${e.location}</p>
            ${e.note ? `<p>${e.note}</p>` : ''}
            <div class="interest-row">
                <button type="button" class="interest-btn" data-id="${e.id}" aria-pressed="${interested.has(e.id)}">${interested.has(e.id) ? 'Interested ✓' : 'Interested'}</button>
                <span class="interest-count" data-count="${e.id}"></span>
            </div>
            ${e.url ? `<a class="text-link" href="${e.url}">${e.status === 'upcoming' ? 'RSVP on RamCentral' : 'View on RamCentral'} <span aria-hidden="true">↗</span></a>` : ''}
        </article>`).join('');
    empty.hidden = list.length > 0;
    grid.querySelectorAll('.interest-btn').forEach(btn => {
        const countEl = grid.querySelector(`[data-count="${btn.dataset.id}"]`);
        const showCount = () => { countEl.textContent = interested.has(btn.dataset.id) ? 'You are on the list' : ''; };
        showCount();
        btn.addEventListener('click', () => {
            interested.has(btn.dataset.id) ? interested.delete(btn.dataset.id) : interested.add(btn.dataset.id);
            localStorage.setItem('acc-interested', JSON.stringify([...interested]));
            btn.setAttribute('aria-pressed', String(interested.has(btn.dataset.id)));
            btn.textContent = interested.has(btn.dataset.id) ? 'Interested ✓' : 'Interested';
            showCount();
        });
    });
}
document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeFilter = chip.dataset.filter;
        renderEvents();
    });
});
searchInput.addEventListener('input', renderEvents);
sortSelect.addEventListener('change', renderEvents);
renderEvents();

// Next event banner with live countdown when an upcoming event exists
const nextEvent = EVENTS.filter(e => e.status === 'upcoming').sort((a, b) => a.date.localeCompare(b.date))[0];
const banner = document.getElementById('nextEvent');
if (nextEvent) {
    banner.innerHTML = `<strong>Next up: ${nextEvent.title}</strong><span>${fmtDate(nextEvent.date)} · ${nextEvent.time} · ${nextEvent.location}</span><div class="countdown" id="countdown"></div>`;
    const cd = document.getElementById('countdown');
    const target = new Date(nextEvent.date + 'T19:30:00');
    const tick = () => {
        const diff = Math.max(0, target - new Date());
        const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
        cd.innerHTML = `<span><b>${d}</b>days</span><span><b>${h}</b>hrs</span><span><b>${m}</b>min</span><span><b>${s}</b>sec</span>`;
    };
    tick(); setInterval(tick, 1000);
} else {
    banner.innerHTML = `<strong>New events drop on RamCentral first.</strong><span>Follow the club there and on Instagram so you never miss the next one. Browse our past events below.</span>`;
}

// Gallery lightbox
const tiles = [...document.querySelectorAll('.gallery-tile')];
const lightbox = document.getElementById('lightbox');
const caption = document.getElementById('lightboxCaption');
const art = document.getElementById('lightboxArt');
let tileIndex = 0;
function openLightbox(i) {
    tileIndex = (i + tiles.length) % tiles.length;
    caption.textContent = tiles[tileIndex].dataset.caption;
    art.style.background = getComputedStyle(tiles[tileIndex]).background;
    lightbox.hidden = false;
    document.getElementById('lightboxClose').focus();
}
tiles.forEach((tile, i) => tile.addEventListener('click', () => openLightbox(i)));
document.getElementById('lightboxClose').addEventListener('click', () => { lightbox.hidden = true; });
document.getElementById('lightboxPrev').addEventListener('click', () => openLightbox(tileIndex - 1));
document.getElementById('lightboxNext').addEventListener('click', () => openLightbox(tileIndex + 1));
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.hidden = true; });
addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') lightbox.hidden = true;
    if (e.key === 'ArrowLeft') openLightbox(tileIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(tileIndex + 1);
});
