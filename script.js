// Reference to HTML5 Audio Element
const bgMusic = document.getElementById('bg-music');

// Format time utility (seconds -> mm:ss)
function formatTime(seconds) {
    if (isNaN(seconds) || seconds === Infinity) return "0:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

// Audio Event Listeners for UI Synchronization
if (bgMusic) {
    // Loaded metadata (duration is ready)
    bgMusic.addEventListener('loadedmetadata', () => {
        document.getElementById('total-duration').textContent = formatTime(bgMusic.duration);
    });

    // Handle duration change (just in case)
    bgMusic.addEventListener('durationchange', () => {
        document.getElementById('total-duration').textContent = formatTime(bgMusic.duration);
    });

    // Time update (current play progress)
    bgMusic.addEventListener('timeupdate', () => {
        const currentTime = bgMusic.currentTime;
        const duration = bgMusic.duration;
        
        if (duration > 0) {
            // Update time slider progress
            const progressPercent = (currentTime / duration) * 100;
            document.getElementById('seek-slider').value = progressPercent;
            
            // Update current time display
            document.getElementById('current-time').textContent = formatTime(currentTime);
        }
    });

    // Audio Play State Sync
    bgMusic.addEventListener('play', () => {
        document.getElementById('play-icon').classList.add('hidden');
        document.getElementById('pause-icon').classList.remove('hidden');
        document.getElementById('music-disc').style.animationPlayState = 'running';
        document.getElementById('music-waves').classList.add('playing');
    });

    // Audio Pause State Sync
    bgMusic.addEventListener('pause', () => {
        document.getElementById('play-icon').classList.remove('hidden');
        document.getElementById('pause-icon').classList.add('hidden');
        document.getElementById('music-disc').style.animationPlayState = 'paused';
        document.getElementById('music-waves').classList.remove('playing');
    });
}

// -------------------------------------------------------------
// DOM Elements & Event Listeners once DOM is fully loaded
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    // 1. Particle Background System
    initParticles();

    // 2. Music Player Controls Setup
    setupMusicControls();

    // 3. Tab Switching Logic
    setupTabs();

    // 4. Letter envelope click logic
    setupLetter();

    // 5. Vitamin Gift Box logic
    setupVitaminBox();

    // 6. Checklist System
    setupChecklist();

    // 7. Headpat "Xoa đầu" interaction
    setupHeadpat();
    
    // Initialize Confetti Canvas sizing
    resizeConfettiCanvas();
    window.addEventListener('resize', resizeConfettiCanvas);
    
    // Set initial volume from volume slider
    if (bgMusic) {
        const volumeSlider = document.getElementById('volume-slider');
        bgMusic.volume = volumeSlider.value / 100;
    }
});

// --- 1. PARTICLE BACKGROUND ---
function initParticles() {
    const container = document.getElementById('particle-container');
    const particleTypes = ['bubble', 'petal'];
    const particleCount = 15;

    for (let i = 0; i < particleCount; i++) {
        createParticle(container, particleTypes);
    }

    // Keep generating fresh particles over time
    setInterval(() => {
        if (document.hidden) return; // Save memory if tab is inactive
        createParticle(container, particleTypes);
    }, 3000);
}

function createParticle(container, types) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    const type = types[Math.floor(Math.random() * types.length)];
    const size = Math.random() * 15 + 10; // 10px to 25px
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}vw`;
    
    // Pink bougainvillea petal colors or translucent white bubbles
    if (type === 'petal') {
        particle.style.borderRadius = '50% 0 50% 50%'; // Cute petal shape
        const pinkShades = [
            'rgba(255, 142, 188, 0.55)', // Primary pink
            'rgba(255, 179, 198, 0.6)',  // Soft pink
            'rgba(255, 204, 219, 0.5)',  // Pastel pink
            'rgba(255, 240, 245, 0.7)'   // Lavender blush / white
        ];
        particle.style.backgroundColor = pinkShades[Math.floor(Math.random() * pinkShades.length)];
        particle.style.transform = `rotate(${Math.random() * 360}deg)`;
    } else {
        particle.style.borderRadius = '50%';
        particle.style.backgroundColor = 'transparent';
        particle.style.border = '1px solid rgba(255, 142, 188, 0.25)';
        particle.style.boxShadow = 'inset 0 2px 4px rgba(255, 255, 255, 0.4)';
    }

    // Animation speeds and delays
    const duration = Math.random() * 8 + 6; // 6s to 14s
    const delay = Math.random() * 5;
    particle.style.animation = `floatUp ${duration}s linear ${delay}s infinite`;

    container.appendChild(particle);

    // Remove particle when its animation finishes to clean up DOM
    setTimeout(() => {
        particle.remove();
    }, (duration + delay) * 1000);
}

// --- 2. MUSIC CONTROLS ---
function setupMusicControls() {
    const playPauseBtn = document.getElementById('btn-play-pause');
    const muteBtn = document.getElementById('btn-mute');
    const volumeSlider = document.getElementById('volume-slider');
    const seekSlider = document.getElementById('seek-slider');

    if (!bgMusic) return;

    // Play/Pause Action
    playPauseBtn.addEventListener('click', () => {
        if (bgMusic.paused) {
            bgMusic.play().catch(err => {
                console.log("Quyền phát âm thanh chưa được cấp phép: ", err);
                alert("Hãy click chuột vào bất cứ vị trí nào trên màn hình để cấp quyền phát nhạc nha! ❤️");
            });
        } else {
            bgMusic.pause();
        }
    });

    // Seeking Action (Dragging slider)
    seekSlider.addEventListener('input', (e) => {
        const duration = bgMusic.duration;
        if (duration > 0) {
            const targetTime = (e.target.value / 100) * duration;
            document.getElementById('current-time').textContent = formatTime(targetTime);
        }
    });

    seekSlider.addEventListener('change', (e) => {
        const duration = bgMusic.duration;
        if (duration > 0) {
            const targetTime = (e.target.value / 100) * duration;
            bgMusic.currentTime = targetTime;
        }
    });

    // Mute Action
    let isMuted = false;
    let previousVolume = 70;
    muteBtn.addEventListener('click', () => {
        if (isMuted) {
            bgMusic.muted = false;
            bgMusic.volume = previousVolume / 100;
            volumeSlider.value = previousVolume;
            isMuted = false;
            muteBtn.style.color = '';
        } else {
            previousVolume = volumeSlider.value;
            bgMusic.muted = true;
            volumeSlider.value = 0;
            isMuted = true;
            muteBtn.style.color = '#85727b';
        }
    });

    // Volume Drag Action
    volumeSlider.addEventListener('input', (e) => {
        const volume = e.target.value;
        bgMusic.muted = false;
        bgMusic.volume = volume / 100;
        if (volume == 0) {
            isMuted = true;
            muteBtn.style.color = '#85727b';
        } else {
            isMuted = false;
            muteBtn.style.color = '';
        }
    });
}

// --- 3. TAB SYSTEM ---
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Remove active class from buttons and contents
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to target
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// --- 4. LETTER ENVELOPE LOGIC ---
function setupLetter() {
    const envelope = document.getElementById('envelope');
    const scrollLetter = document.getElementById('scroll-letter');
    const closeLetterBtn = document.getElementById('btn-close-letter');

    // Click envelope to slide up open letter
    envelope.addEventListener('click', () => {
        scrollLetter.classList.remove('hidden');
        scrollLetter.style.animation = 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.15)';
    });

    // Click close button to return to envelope
    closeLetterBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid triggering envelope click
        scrollLetter.style.animation = 'scaleIn 0.3s ease reverse';
        
        setTimeout(() => {
            scrollLetter.classList.add('hidden');
        }, 280);
    });
}

// --- 5. VITAMIN GIFT BOX LOGIC ---
function setupVitaminBox() {
    const giftBox = document.getElementById('gift-box');
    const resultCard = document.getElementById('vitamin-result-card');
    const vitaminText = document.getElementById('vitamin-text');

    const sweetQuotes = [
        "Hôm nay em đã cố gắng nhiều rồi, nghỉ ngơi thôi nào bé iu...",
        "Có một người luôn tự hào và yêu thương em vô điều kiện đấy! ❤️",
        "Hãy uống một cốc nước ấm, thả lỏng đôi vai và mỉm cười nhé em.",
        "Dù ngày hôm nay có khó khăn thế nào, em vẫn luôn là điều tuyệt vời nhất của anh.",
        "Em mệt rồi đúng không? Anh gửi 1000 cái ôm siêu ấm qua màn hình nè! 🤗",
        "Mọi việc rồi sẽ ổn thôi, có anh ở đây làm điểm tựa vững chắc cho em rồi.",
        "Nhắm mắt lại, hít thật sâu và quên đi mọi lo toan ngoài kia nhé công chúa của anh. 💕",
        "Nụ cười của em là liều thuốc chữa lành mọi mệt mỏi của anh đấy! Cười một cái nhé!",
        "Nếu thế giới ngoài kia làm em kiệt sức, hãy lùi lại, anh luôn sẵn sàng ôm lấy em.",
        "Bất kể chuyện gì xảy ra, anh vẫn luôn thương em, đồng hành cùng em từng chút một."
    ];

    giftBox.addEventListener('click', () => {
        // Shake animation
        giftBox.classList.add('shake');
        
        // Hide previous result card with scale-down
        resultCard.classList.add('hidden');

        setTimeout(() => {
            giftBox.classList.remove('shake');
            giftBox.classList.add('open');

            // Select random quote
            const randomIndex = Math.floor(Math.random() * sweetQuotes.length);
            vitaminText.textContent = sweetQuotes[randomIndex];

            // Show result card
            resultCard.classList.remove('hidden');

            // Trigger beautiful small confetti burst at gift box
            const boxRect = giftBox.getBoundingClientRect();
            triggerBurstConfetti(boxRect.left + boxRect.width / 2, boxRect.top + boxRect.height / 2, 20);
        }, 500);

        // Reset giftbox state when clicked again later
        setTimeout(() => {
            giftBox.classList.remove('open');
        }, 3000);
    });
}

// --- 6. CHECKLIST SYSTEM ---
function setupChecklist() {
    const checkboxes = document.querySelectorAll('.quest-checkbox');
    const successBadge = document.getElementById('success-badge');

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                // Get absolute coordinates of checkbox to shoot small confetti
                const rect = e.target.nextElementSibling.getBoundingClientRect();
                triggerBurstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
                
                // Play check sound / vib
                if (navigator.vibrate) navigator.vibrate(15);
            }

            // Check if all checkboxes are completed
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            if (allChecked) {
                setTimeout(() => {
                    successBadge.classList.remove('hidden');
                    
                    // Trigger massive full screen confetti explosion!
                    triggerGrandConfetti();
                }, 400);
            } else {
                successBadge.classList.add('hidden');
            }
        });
    });
}

// --- 7. HEADPAT "XOA ĐẦU" LOGIC ---
function setupHeadpat() {
    const polaroidCard = document.getElementById('polaroid-card');
    const btnHeadpat = document.getElementById('btn-headpat');
    const speechBubble = document.getElementById('headpat-bubble');

    const bubblePhrases = [
        "Đã nạp 100% năng lượng đáng yêu cho em! 🥰",
        "Xoa xoa đầu bé ngoan nè, mọi mệt mỏi bay biến hết nhé! 🍃",
        "Cảm biến đầu đã được kích hoạt: Anh cưng em nhất trần đời! 💕",
        "Ngoan nào ngoan nào, có anh luôn ở bên cạnh che chở em rồi! 😘",
        "Nhận lấy siêu cấp năng lượng ôm từ anh nhé! Bẹp bẹp bẹp! 🧸",
        "Nụ cười của em là xinh nhất quả đất luôn đó nhen! 🌸"
    ];

    function activateHeadpat(e) {
        // Trigger vibration
        if (navigator.vibrate) navigator.vibrate(30);

        // Get coordinates from polaroid card to burst hearts
        const cardRect = polaroidCard.getBoundingClientRect();
        const centerX = cardRect.left + cardRect.width / 2;
        const centerY = cardRect.top + cardRect.height / 2;

        // Shoot floating hearts & bubbles
        triggerHeartBurst(centerX, centerY);

        // Select and show speech bubble phrase
        const randomPhrase = bubblePhrases[Math.floor(Math.random() * bubblePhrases.length)];
        speechBubble.textContent = randomPhrase;
        speechBubble.classList.remove('hidden');

        // Hide speech bubble after 3.5 seconds
        clearTimeout(speechBubble.timeoutId);
        speechBubble.timeoutId = setTimeout(() => {
            speechBubble.classList.add('hidden');
        }, 3500);
    }

    btnHeadpat.addEventListener('click', activateHeadpat);
    polaroidCard.addEventListener('click', activateHeadpat);
}

// -------------------------------------------------------------
// HEART & BUBBLE BURST SYSTEM FOR HEADPAT
// -------------------------------------------------------------
function triggerHeartBurst(x, y) {
    const container = document.getElementById('heart-burst-container');
    const containerRect = container.getBoundingClientRect();
    
    // Hearts characters
    const heartSymbols = ['❤️', '💖', '🌸', '🎈', '💕', '🥰', '✨'];
    const count = 18;

    for (let i = 0; i < count; i++) {
        const item = document.createElement('span');
        item.style.position = 'absolute';
        item.style.fontSize = `${Math.random() * 1.5 + 0.8}rem`;
        item.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        
        // Relative coordinates inside the polaroid image container
        const relativeX = x - containerRect.left;
        const relativeY = y - containerRect.top;
        
        item.style.left = `${relativeX}px`;
        item.style.top = `${relativeY}px`;
        item.style.pointerEvents = 'none';
        item.style.zIndex = '8';
        item.style.transition = 'all 1.2s cubic-bezier(0.1, 0.8, 0.3, 1)';
        
        container.appendChild(item);

        // Generate target offsets (fireworks explosion pattern)
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 120 + 40; // distance from center
        const targetX = relativeX + Math.cos(angle) * distance;
        const targetY = relativeY + Math.sin(angle) * distance - 40; // float upwards a bit

        // Force browser layout repaint then animate
        requestAnimationFrame(() => {
            item.style.transform = 'scale(1.3) rotate(' + (Math.random() * 90 - 45) + 'deg)';
            item.style.left = `${targetX}px`;
            item.style.top = `${targetY}px`;
            item.style.opacity = '0';
        });

        // Cleanup
        setTimeout(() => {
            item.remove();
        }, 1200);
    }
}

// -------------------------------------------------------------
// HTML5 CANVAS CONFETTI SYSTEM
// -------------------------------------------------------------
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let confettiParticles = [];

function resizeConfettiCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class ConfettiParticle {
    constructor(x, y, isGrand = false) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 6 + 4;
        
        // Bright festive colors
        const colors = [
            '#ff8ebc', '#ffccd5', '#ffd166', 
            '#83c5be', '#c3b1e1', '#ffffff'
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        const speedMultiplier = isGrand ? 1.5 : 1;
        this.speedX = (Math.random() * 6 - 3) * speedMultiplier;
        this.speedY = (Math.random() * -8 - 2) * speedMultiplier; // Initial blast upward
        
        this.gravity = 0.22;
        this.opacity = 1;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
    }

    update() {
        this.x += this.speedX;
        this.speedY += this.gravity;
        this.y += this.speedY;
        this.opacity -= 0.015;
        this.rotation += this.rotationSpeed;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        // Draw tiny rectangle confetti
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

// Loop to render canvas confetti
let animationFrameId = null;
function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const p = confettiParticles[i];
        p.update();
        p.draw();
        
        // Remove dead particles
        if (p.opacity <= 0 || p.y > canvas.height) {
            confettiParticles.splice(i, 1);
        }
    }

    if (confettiParticles.length > 0) {
        animationFrameId = requestAnimationFrame(animateConfetti);
    } else {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

// Small trigger (e.g. checkbox click or gift opening)
function triggerBurstConfetti(x, y, count = 15) {
    for (let i = 0; i < count; i++) {
        confettiParticles.push(new ConfettiParticle(x, y));
    }
    if (!animationFrameId) {
        animateConfetti();
    }
}

// Big celebration explosion (all quests finished!)
function triggerGrandConfetti() {
    const W = canvas.width;
    const H = canvas.height;

    // Burst particles from multiple key spots (bottom-left, bottom-right, center-bottom)
    const sources = [
        { x: W * 0.1, y: H * 0.8 },
        { x: W * 0.9, y: H * 0.8 },
        { x: W * 0.5, y: H * 0.5 }
    ];

    sources.forEach(src => {
        for (let i = 0; i < 45; i++) {
            confettiParticles.push(new ConfettiParticle(src.x, src.y, true));
        }
    });

    if (!animationFrameId) {
        animateConfetti();
    }
}
