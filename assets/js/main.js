
let audio;
let playlist;
let currentIndex = 0;
let paused = true;
let isShuffled = false;
let duration = 0;
let loaded = false;

function toMMSS(seconds) {
    const sec = parseInt(seconds, 10) || 0;
    const hours = Math.floor(sec / 3600);
    const minutes = Math.floor((sec - hours * 3600) / 60);
    const remainingSeconds = sec - hours * 3600 - minutes * 60;

    return String(minutes).padStart(2, '0') + ':' +
           String(remainingSeconds).padStart(2, '0');
}

class radio {
    static init() {
        const radioElement = document.querySelector('#radio');

        if (!radioElement) return;

        // Unhide radio
        radioElement.style.display = 'block';

        // Set initial variables
        audio = document.querySelector('#radio-audio');
        playlist = document.querySelectorAll('#playlist ol li .select');

        if (!audio || !playlist.length) return;

        // Playlist selection
        playlist.forEach(track => {
            track.addEventListener('click', event => {
                event.preventDefault();
                radio.select(track, radio.listen);
            });
        });

        // Radio controls
        document.querySelector('#radio-controls-prev')
            ?.addEventListener('click', radio.prev);

        document.querySelector('#radio-controls-play')
            ?.addEventListener('click', radio.play);

        document.querySelector('#radio-controls-shuffle')
            ?.addEventListener('click', radio.shuffle);

        document.querySelector('#radio-controls-next')
            ?.addEventListener('click', radio.next);

        document.querySelector('#radio-seek')
            ?.addEventListener('click', radio.seek);

        // Audio callbacks
        audio.addEventListener('loadedmetadata', radio.meta);
        audio.addEventListener('timeupdate', radio.think);
        audio.addEventListener('ended', radio.end);

        // Set volume
        audio.volume = 1;

        // Select first song (don't autoplay)
        radio.select(playlist[0]);
    }

    static select(track, callback = undefined) {
        if (!track) return;

        radio.setInfo(track);

        currentIndex = Array.from(playlist).indexOf(track);

        // Scroll playlist to selected track
        const container = document.querySelector('#playlist');
        const item = track.closest('li');

        if (container && item) {
            const containerRect = container.getBoundingClientRect();
            const itemRect = item.getBoundingClientRect();

            const scrollPosition =
                container.scrollTop +
                (itemRect.top - containerRect.top) - 25;
//                (container.clientHeight / 2) +
//                (itemRect.height / 2);

            container.scrollTo({
                top: scrollPosition,
                behavior: 'smooth'
        });
}
        // Load selected track
        audio.src = track.getAttribute('href');
        audio.load();

        if (callback !== undefined) {
            callback();
        }
    }

    static setInfo(track) {
        // Remove previous selected indicator
        document.querySelectorAll('#playlist .indicator')
            .forEach(indicator => {
                indicator.classList.remove('icon-listen');
            });

        // Set new selected indicator
        track.querySelector('.indicator')
            ?.classList.add('icon-listen');

        // Reset time displays
        const currentTime = document.querySelector('#radio-current-time');
        const totalTime = document.querySelector('#radio-total-time');

        if (currentTime) currentTime.textContent = '...';
        if (totalTime) totalTime.textContent = '...';
    }

    static listen() {
        audio.play();
        paused = false;

        const button = document.querySelector('#radio-controls-play');
        button?.classList.remove('icon-play');
        button?.classList.add('icon-pause');
    }

    static play() {
        const button = document.querySelector('#radio-controls-play');

        if (paused) {
            paused = false;
            audio.play();

            button?.classList.remove('icon-play');
            button?.classList.add('icon-pause');
        } else {
            paused = true;
            audio.pause();

            button?.classList.remove('icon-pause');
            button?.classList.add('icon-play');
        }
    }

    static shuffle() {
        isShuffled = !isShuffled;

        const button = document.querySelector('#radio-controls-shuffle');

        if (isShuffled) {
            button?.classList.remove('icon-shuffle');
            button?.classList.add('icon-order');
        } else {
            button?.classList.remove('icon-order');
            button?.classList.add('icon-shuffle');
        }
    }

    static shift(direction) {
        const newIndex = currentIndex + direction;

        if (newIndex < 0) {
            radio.select(playlist[playlist.length - 1], radio.listen);
            return;
        }

        if (newIndex >= playlist.length) {
            radio.select(playlist[0], radio.listen);
            return;
        }

        radio.select(playlist[newIndex], radio.listen);
    }

    static randomTrack() {
        const randomIndex = Math.floor(Math.random() * playlist.length);
        radio.select(playlist[randomIndex], radio.listen);
    }

    static prev() {
        if (audio.currentTime < 3) {
            if (isShuffled) {
                radio.randomTrack();
            } else {
                radio.shift(-1);
            }
        } else {
            audio.currentTime = 0;
        }
    }

    static next() {
        if (isShuffled) {
            radio.randomTrack();
        } else {
            radio.shift(1);
        }
    }

    static seek(event) {
        if (!loaded || !duration) return;

        const seekBar = document.querySelector('#radio-seek');
        const rect = seekBar.getBoundingClientRect();

        const position = Math.max(0, Math.min(1,
            (event.clientX - rect.left) / rect.width
        ));

        audio.currentTime = position * duration;

        const progress = document.querySelector('#radio-seek-current');

        if (progress) {
            progress.style.width = (position * 100) + '%';
        }
    }

    static meta() {
        duration = audio.duration;
        loaded = true;

        const totalTime = document.querySelector('#radio-total-time');

        if (totalTime) {
            totalTime.textContent = toMMSS(duration);
        }
    }

    static end() {
        radio.next();
    }

    static think() {
        const currentTime = document.querySelector('#radio-current-time');
        const progress = document.querySelector('#radio-seek-current');
        const seekBar = document.querySelector('#radio-seek');

        if (currentTime) {
            currentTime.textContent = toMMSS(audio.currentTime);
        }

        if (progress && seekBar && duration) {
            progress.style.width =
                (audio.currentTime / duration * 100) + '%';
        }
    }
}

// Initialize everything once the document is ready
function initializeSite() {
    radio.init();

// Link hover descriptions
const promos = document.querySelectorAll('.other-links-promo');

const promo = Array.from(promos).find(el =>
    getComputedStyle(el).display !== 'none'
);

if (promo) {
    document.querySelectorAll('#panel-links .other-links li a')
        .forEach(link => {
            link.addEventListener('mouseenter', () => {
                promo.textContent = link.dataset.desc || '';
            });

            link.addEventListener('mouseleave', () => {
                promo.textContent = 'Follow me around the internet.';
            });
        });
}
    // Download section expanders
    document.querySelectorAll('.expand').forEach(expander => {
        expander.classList.add('inactive');
    });

    document.querySelectorAll('.dl-section').forEach(section => {
        section.style.display = 'none';
    });

    document.querySelectorAll('.expand').forEach(expander => {
        expander.addEventListener('click', event => {
            const button = event.target.closest('.expand');
            const parent = button?.closest('.dl-area');

            if (!parent) return;

            const sections = parent.querySelectorAll('.dl-section');

            const isOpening = Array.from(sections).some(section =>
                getComputedStyle(section).display === 'none'
            );

            sections.forEach(section => {
                section.style.display = isOpening ? '' : 'none';
            });

            button.classList.toggle('active', isOpening);
            button.classList.toggle('inactive', !isOpening);
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSite);
} else {
    initializeSite();
}
