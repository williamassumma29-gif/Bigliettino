var canvas = document.getElementById("heartTree");
var ctx = canvas.getContext("2d");

var width = canvas.width = window.innerWidth * 0.55;
var height = canvas.height = window.innerHeight;

var settings = {
    particles: {
        count: 4500, // Dense foliage
    }
};

// Music
const musicBtn = document.getElementById('musicBtn');
const bgMusic = document.getElementById('bgMusic');
let musicPlaying = false;
if (musicBtn) {
    musicBtn.addEventListener('click', () => {
        if (!musicPlaying) {
            bgMusic.play().then(() => {
                musicPlaying = true;
                musicBtn.textContent = '⏸'; // Pause icon
            }).catch(e => console.log("Audio play failed", e));
        } else {
            bgMusic.pause();
            musicPlaying = false;
            musicBtn.textContent = '▶'; // Play icon
        }
    });
}

// Timer
const startDate = new Date('2022-01-03T00:00:00+01:00');
function updateTimer() {
    const now = new Date();
    const diff = now - startDate;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    const timerDiv = document.getElementById('timer');
    if (timerDiv) {
        timerDiv.innerHTML = `
            <span>${days}</span> <div class="timer-text">giorni</div>
            <span>${hours.toString().padStart(2, '0')}</span> <div class="timer-text">ore</div>
            <span>${minutes.toString().padStart(2, '0')}</span> <div class="timer-text">minuti</div>
            <span>${seconds.toString().padStart(2, '0')}</span> <div class="timer-text">secondi</div>
        `;
    }
}
setInterval(updateTimer, 1000);
updateTimer();

// --- ANIMATION CORE ---
var particles = [];
var fallingParticles = [];

class HeartParticle {
    constructor() {
        this.x = 0; this.y = 0;
        this.targetX = 0; this.targetY = 0;
        this.size = Math.random() * 4 + 3;
        this.color = ['#d32f2f', '#c2185b', '#e91e63', '#ff4081', '#f48fb1'][Math.floor(Math.random() * 5)];
        this.active = false;
        this.progress = 0;
        this.speed = Math.random() * 0.02 + 0.01;
        this.swayOff = Math.random() * 100;
        this.swayRate = Math.random() * 0.02 + 0.01;
    }
    init(tx, ty) {
        this.targetX = tx; this.targetY = ty;
        this.x = width / 2; this.y = height / 2 + 50;
        this.active = true; this.progress = 0;
    }
    update(time) {
        if (!this.active) return;
        if (this.progress < 1) {
            this.progress += this.speed;
            if (this.progress > 1) this.progress = 1;
            var t = this.progress;
            var ease = 1 - Math.pow(1 - t, 3);
            this.x = width / 2 + (this.targetX - width / 2) * ease;
            this.y = (height / 2 + 50) + (this.targetY - (height / 2 + 50)) * ease;
        } else {
            this.x = this.targetX + Math.sin(time * this.swayRate + this.swayOff) * 2;
            this.y = this.targetY + Math.cos(time * this.swayRate + this.swayOff) * 2;
        }
    }
    draw(ctx) {
        if (!this.active) return;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        var s = this.size * this.progress;
        drawHeart(ctx, this.x, this.y, s);
    }
}

class FallingHeart {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.size = Math.random() * 5 + 3;
        this.color = ['#d32f2f', '#c2185b', '#e91e63'][Math.floor(Math.random() * 3)];
        this.speedY = Math.random() * 1 + 0.5;
        this.swayRate = Math.random() * 0.05;
        this.swayOff = Math.random() * 100;
        this.active = true;
    }
    update(time) {
        if (!this.active) return;
        this.y += this.speedY;
        this.x += Math.sin(time * this.swayRate + this.swayOff) * 0.5;
        if (this.y > height) this.active = false;
    }
    draw(ctx) {
        if (!this.active) return;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        drawHeart(ctx, this.x, this.y, this.size);
    }
}

function drawHeart(ctx, x, y, s) {
    ctx.moveTo(x, y);
    ctx.arc(x - s / 2, y - s / 2, s / 1.5, Math.PI, 0);
    ctx.arc(x + s / 2, y - s / 2, s / 1.5, Math.PI, 0);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s / 2 - s / 1.5, y - s / 2);
    ctx.fill();
}

function generateFoliage() {
    particles = [];
    for (var i = 0; i < settings.particles.count; i++) {
        var t = Math.random() * Math.PI * 2;
        var r = Math.sqrt(Math.random());
        var scale = r * 16;
        var hw = width / 2;
        var hh = height / 2 - 50;
        var x = 16 * Math.pow(Math.sin(t), 3);
        var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        var px = x * scale + hw;
        var py = y * scale + hh;
        var p = new HeartParticle();
        p.init(px, py);
        p.active = false;
        particles.push(p);
    }
}

var trunkProgress = 0;
function drawTrunk(ctx, progress) {
    if (progress <= 0) return;
    ctx.save();
    ctx.translate(width / 2, height - 50);
    ctx.scale(1, -progress);
    ctx.fillStyle = "#5d4037";
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(-10, 150, -5, 300);
    ctx.lineTo(5, 300);
    ctx.quadraticCurveTo(10, 150, 30, 0);
    ctx.fill();
    ctx.strokeStyle = "#5d4037";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-5, 250);
    ctx.quadraticCurveTo(-40, 300, -80, 350);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, 250);
    ctx.quadraticCurveTo(40, 300, 80, 350);
    ctx.stroke();
    ctx.restore();
}

var state = 0;
var time = 0;

function loop() {
    requestAnimationFrame(loop);
    time++;
    ctx.clearRect(0, 0, width, height);

    if (state === 1) {
        if (trunkProgress < 1) trunkProgress += 0.005; // Slower, smoother growth
        else state = 2;
    }

    drawTrunk(ctx, trunkProgress);

    if (state === 2) {
        var startIdx = 0;
        for (let i = 0; i < particles.length; i++) {
            if (!particles[i].active) {
                particles[i].active = true;
                if (startIdx++ > 40) break;
            }
        }

        if (time % 10 === 0) {
            var established = particles.filter(p => p.active && p.progress >= 1);
            if (established.length > 0) {
                var source = established[Math.floor(Math.random() * established.length)];
                fallingParticles.push(new FallingHeart(source.x, source.y));
            }
        }
    }

    particles.forEach(p => { p.update(time); p.draw(ctx); });

    for (var i = fallingParticles.length - 1; i >= 0; i--) {
        fallingParticles[i].update(time);
        fallingParticles[i].draw(ctx);
        if (!fallingParticles[i].active) fallingParticles.splice(i, 1);
    }
}

function typeWriter(element, text, speed, callback) {
    if (!element) return;
    element.innerHTML = '';
    element.style.opacity = 1;
    let i = 0;
    function type() {
        if (i < text.length) {
            if (text.charAt(i) === '<') {
                let tag = '';
                while (text.charAt(i) !== '>') { tag += text.charAt(i); i++; }
                tag += '>'; i++;
                element.innerHTML += tag;
            } else {
                element.innerHTML += text.charAt(i);
                i++;
            }
            setTimeout(type, speed);
        } else {
            if (callback) callback();
        }
    }
    type();
}

function startAll() {
    generateFoliage();
    particles.forEach(p => p.active = false);
    fallingParticles = [];
    trunkProgress = 0;

    const els = ['.main-title', '.love-quote', '.signature']; // Don't clear Timer container
    document.querySelectorAll(els.join(',')).forEach(e => {
        e.innerHTML = ''; e.style.opacity = 0;
    });
    const timerC = document.querySelector('.timer-container');
    if (timerC) timerC.style.opacity = 0;

    const title = document.querySelector('.main-title');
    const q1 = document.querySelector('.love-quote:nth-of-type(1)');
    const q2 = document.querySelector('.love-quote:nth-of-type(2)');
    const sig = document.querySelector('.signature');

    // Start sequence
    setTimeout(() => {
        state = 1; // Start Tree Growth IMMEDIATELY with Text
        typeWriter(title, "All'amore della mia vita:", 50, () => {
            typeWriter(q1, "non ti darò mai modo di farti sentire in<br>competizione con nessuna.", 40, () => {
                typeWriter(q2, "perché non c'è persona che possa<br>piacermi più di te, non c'è sorriso<br>che possa amare più del tuo e<br>e non c'è altro profumo che mi<br>possa far sentire così a casa.", 40, () => {
                    typeWriter(sig, "— Ti Amo!", 100, () => {
                        if (timerC) {
                            timerC.style.transition = "opacity 1s";
                            timerC.style.opacity = 1;
                        }
                    });
                });
            });
        });
    }, 500);
}

function spawnBgHearts() {
    for (let i = 0; i < 40; i++) {
        const h = document.createElement('div');
        h.classList.add('bg-heart');
        h.innerHTML = '❤';
        h.style.left = Math.random() * 100 + 'vw';
        h.style.fontSize = Math.random() * 20 + 10 + 'px';
        h.style.animationDuration = Math.random() * 10 + 10 + 's';
        h.style.animationDelay = Math.random() * 5 + 's';
        document.body.appendChild(h);
    }
}

function onResize() {
    if (window.innerWidth <= 900) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight * 0.5; // Match CSS height roughly
    } else {
        width = canvas.width = window.innerWidth * 0.55;
        height = canvas.height = window.innerHeight;
    }
}
window.onresize = onResize;
window.onload = function () {
    onResize();
    spawnBgHearts();
    startAll();
    loop();
};
