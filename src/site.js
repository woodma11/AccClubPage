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
