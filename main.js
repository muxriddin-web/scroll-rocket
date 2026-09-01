gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("smoke-canvas");
const ctx = canvas.getContext("2d");
const rocketEl = document.getElementById("custom-object");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Yangi elementlar uchun referenslar */
const blastGlow = document.getElementById("blast-glow");
const hudCount = document.getElementById("hud-count");
const hudAltitude = document.getElementById("hud-altitude");
const hudSpeed = document.getElementById("hud-speed");
const hudStatus = document.getElementById("hud-status");

/* Retina/HiDPI ekranlarda tutun xira chiqmasligi uchun canvas'ni
   device pixel ratio'ga moslab qayta o'lchaymiz. */
function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const MAX_PARTICLES = 1300;
const particles = [];

/* ============================================================
   REALISTIK TUTUN ZARRACHASI (Asl kodingiz bo'yicha)
============================================================ */
class SmokeParticle {
    constructor(x, y, kick, heat) {
        this.x = x + (Math.random() - 0.5) * 16;
        this.y = y + (Math.random() - 0.5) * 6;
        this.baseSize = Math.random() * 8 + 7;
        this.size = this.baseSize;
        this.heat = heat;
        this.isFire = Math.random() < heat * 0.55;
        this.speedY = Math.random() * 2.4 + 2.2 + kick * 1.6;
        this.driftX = (Math.random() - 0.5) * 1.4;
        this.wobbleSeed = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.03 + Math.random() * 0.04;
        this.grounded = false;
        this.opacity = 0.85;
        this.age = 0;
        this.maxAge = 200 + Math.random() * 110;

        this.puffs = [0, 1, 2, 3].map(() => ({
            dx: (Math.random() - 0.5) * this.baseSize,
            dy: (Math.random() - 0.5) * this.baseSize * 0.7,
            r: 0.5 + Math.random() * 0.55
        }));
    }

    update(groundY) {
        this.wobbleSeed += this.wobbleSpeed;
        const wobble = Math.sin(this.wobbleSeed) * 0.7;

        if (!this.grounded) {
            this.speedY = Math.min(this.speedY + 0.16, 27);
            this.y += this.speedY;
            this.x += this.driftX + wobble;
            this.size += 0.3;

            if (this.y >= groundY) {
                this.y = groundY;
                this.grounded = true;
                this.age = 0;
            }
        } else {
            this.age++;
            this.y -= 0.3;
            this.driftX += (Math.random() - 0.5) * 0.55;
            this.driftX = Math.max(-3.4, Math.min(3.4, this.driftX));
            this.x += this.driftX + wobble;
            this.size += this.isFire ? 0.6 : 1.15;
            this.opacity -= this.isFire ? 0.012 : 0.0045;

            if (this.age > this.maxAge) this.opacity -= 0.03;
        }
    }

    get dead() {
        return this.opacity <= 0.015 || this.size > 210;
    }

    draw() {
        ctx.save();
        ctx.globalCompositeOperation = this.isFire ? "lighter" : "source-over";
        const o = Math.max(0, this.opacity);

        for (const puff of this.puffs) {
            const px = this.x + puff.dx;
            const py = this.y + puff.dy;
            const r = Math.max(this.size * puff.r, 0.1);

            const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
            if (this.isFire) {
                grad.addColorStop(0, `rgba(255, 244, 214, ${o})`);
                grad.addColorStop(0.35, `rgba(251, 146, 60, ${o * 0.7})`);
                grad.addColorStop(1, "rgba(234, 88, 12, 0)");
            } else {
                const shade = 205 + this.heat * 25;
                grad.addColorStop(0, `rgba(${shade}, ${shade}, ${shade + 8}, ${o * 0.9})`);
                grad.addColorStop(0.45, `rgba(178, 190, 203, ${o * 0.45})`);
                grad.addColorStop(1, "rgba(148, 163, 184, 0)");
            }

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

/* ============================================================
   SCROLL TIMELINE (Asl mexanizm va scrub: 1.1)
============================================================ */
let scrollVelocity = 0;

const mainTimeline = gsap.timeline({
    scrollTrigger: {
        trigger: "#scroll-stage",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        onUpdate: (self) => {
            scrollVelocity = Math.abs(self.getVelocity()) / 1000;
        }
    }
});

mainTimeline
    .addLabel("shake")
    .to("#custom-object", {
        x: "+=3",
        yoyo: true,
        repeat: 12,
        duration: 0.1,
        ease: "none"
    })
    .addLabel("compress")
    .to("#custom-object", {
        scale: 0.95,
        duration: 0.8,
        ease: "power1.out"
    })
    .addLabel("liftoff")
    .to("#custom-object", {
        y: "-42vh",
        scale: 1.08,
        duration: 4,
        ease: "power2.inOut"
    }, "liftoff")
    .to("#ground", {
        y: "65vh",
        opacity: 0,
        duration: 3.4,
        ease: "power2.in"
    }, "liftoff")
    .to(".space-bg", {
        filter: "brightness(0.55) saturate(1.25)",
        duration: 4,
        ease: "none"
    }, "liftoff")
    .to(".stars", {
        opacity: 1,
        scale: 1.2,
        duration: 4,
        ease: "none"
    }, "liftoff")
    .addLabel("flightEnd", "liftoff+=4")
    .to("#custom-object", {
        y: "-165vh",
        scale: 0.85,
        duration: 2.2,
        ease: "power1.in"
    })
    .addLabel("exitEnd")
    .to("#launch-complete", {
        opacity: 1,
        duration: 1,
        ease: "power2.out",
        onStart: () => {
            const el = document.getElementById("launch-complete");
            if (el) el.classList.add("active");
        },
        onReverseComplete: () => {
            const el = document.getElementById("launch-complete");
            if (el) el.classList.remove("active");
        }
    }, "exitEnd-=0.4");

/* ============================================================
   YANGI: STOYKA, PLATFORMA, GORIZONT, BULUTLAR VA VENTLAR
   uchun qo'shimcha tween'lar — mavjud "shake" va "liftoff"
   label'lariga sinxronlangan, raketaga tegishli tween'lar
   yuqorida bir joyi ham o'zgartirilmagan.
============================================================ */
mainTimeline
    .to([
        ".tower-left", ".tower-right",
        ".launch-platform", ".blast-glow",
        ".horizon", ".cloud-1", ".cloud-2", ".cloud-3",
        ".vent-left", ".vent-right"
    ], {
        x: "+=2",
        yoyo: true,
        repeat: 12,
        duration: 0.1,
        ease: "none"
    }, "shake")
    .to(".arm-left", {
        rotate: -58,
        x: -16,
        duration: 1,
        ease: "power2.out"
    }, "liftoff")
    .to(".arm-right", {
        rotate: 58,
        x: 16,
        duration: 1,
        ease: "power2.out"
    }, "liftoff")
    .to([
        ".tower-left", ".tower-right", ".arm-left", ".arm-right",
        ".launch-platform", ".blast-glow",
        ".horizon", ".cloud-1", ".cloud-2", ".cloud-3",
        ".vent-left", ".vent-right"
    ], {
        y: "65vh",
        opacity: 0,
        duration: 3.4,
        ease: "power2.in"
    }, "liftoff")
    .to(".space-extras", {
        opacity: 1,
        duration: 3,
        ease: "power1.in"
    }, "liftoff")
    .fromTo("#ignition-flash", { opacity: 0 }, {
        opacity: 1,
        duration: 0.35,
        yoyo: true,
        repeat: 1,
        ease: "power2.out"
    }, "liftoff-=0.15");

if (reduceMotion) {
    mainTimeline.scrollTrigger.scrub = true;
    gsap.globalTimeline.timeScale(1);
}

const labels = mainTimeline.labels;
const liftoffFrac = labels.liftoff / labels.flightEnd;

function getBurnState() {
    const progress = gsap.utils.clamp(0, 1, mainTimeline.time() / labels.flightEnd);
    const engineOn = progress < 1;

    let heat;
    if (progress < liftoffFrac * 0.85) {
        heat = 0.22 + progress * 0.3;
    } else if (progress < liftoffFrac * 1.15) {
        heat = 1;
    } else {
        const tail = (progress - liftoffFrac * 1.15) / (1 - liftoffFrac * 1.15);
        heat = Math.max(0, 1 - tail * 1.4);
    }

    return { progress, engineOn, heat };
}

/* ============================================================
   YANGI: HUD (T-minus, balandlik, tezlik, status) — scroll
   progressiga bog'langan alohida ScrollTrigger orqali ishlaydi,
   asosiy mainTimeline mexanizmiga tegmaydi.
============================================================ */
const totalDuration = mainTimeline.duration();
const timeFracs = {
    shake: labels.shake / totalDuration,
    compress: labels.compress / totalDuration,
    liftoff: labels.liftoff / totalDuration,
    flightEnd: labels.flightEnd / totalDuration,
    exitEnd: labels.exitEnd / totalDuration
};

function hudStatusForProgress(p) {
    if (p < timeFracs.shake) return "STANDBY";
    if (p < timeFracs.compress) return "IGNITION SEQUENCE";
    if (p < timeFracs.liftoff) return "ENGINE COMPRESSION";
    if (p < timeFracs.liftoff + (timeFracs.flightEnd - timeFracs.liftoff) * 0.35) return "LIFTOFF";
    if (p < timeFracs.flightEnd) return "MAX-Q // ASCENT";
    if (p < timeFracs.exitEnd) return "STAGE SEPARATION";
    return "ORBIT ACHIEVED";
}

function updateHUD(progress) {
    if (!hudStatus) return;
    const p = gsap.utils.clamp(0, 1, progress);

    hudStatus.textContent = hudStatusForProgress(p);
    hudAltitude.textContent = Math.round(p * p * 340) + " km";
    hudSpeed.textContent = Math.round(p * 27000 * (0.3 + p * 0.7)) + " km/h";

    if (p < timeFracs.compress) {
        const count = Math.max(0, Math.ceil(10 - (p / timeFracs.compress) * 10));
        hudCount.textContent = "T-" + count;
        hudCount.style.opacity = 1;
    } else {
        hudCount.textContent = "T-0";
        hudCount.style.opacity = 0.4;
    }
}

ScrollTrigger.create({
    trigger: "#scroll-stage",
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => updateHUD(self.progress)
});
updateHUD(0);

/* ============================================================
   RENDER LOOP
============================================================ */
let prevEngineX = null;
let prevEngineY = null;

function animateParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const rect = rocketEl.getBoundingClientRect();
    const engineX = rect.left + rect.width / 2;
    const engineY = rect.bottom - rect.height * 0.04;
    const groundLevel = window.innerHeight - 30;

    if (prevEngineX === null) {
        prevEngineX = engineX;
        prevEngineY = engineY;
    }

    const { engineOn, heat } = getBurnState();
    scrollVelocity *= 0.92;

    /* YANGI: startovaya platformadagi alanga nurini dvigatel
       qizishiga (heat) qarab real vaqtda yoritadi. */
    if (blastGlow) {
        const glowStrength = engineOn ? Math.min(1, heat) : 0;
        blastGlow.style.opacity = glowStrength * 0.85;
        blastGlow.style.transform = `translateX(-50%) scale(${1 + glowStrength * 0.7})`;
    }

    if (engineOn) {
        const segDx = engineX - prevEngineX;
        const segDy = engineY - prevEngineY;
        const segmentLen = Math.hypot(segDx, segDy);

        const idleCount = 5 + Math.min(Math.round(scrollVelocity * 14), 26);
        const trailCount = Math.min(Math.round(segmentLen / 2.2), 46);
        const spawnCount = Math.max(idleCount, trailCount);

        for (let i = 0; i < spawnCount; i++) {
            if (particles.length >= MAX_PARTICLES) {
                let weakestIdx = 0;
                let weakestOpacity = particles[0] ? particles[0].opacity : 0;
                for (let j = 1; j < particles.length; j++) {
                    if (particles[j].opacity < weakestOpacity) {
                        weakestOpacity = particles[j].opacity;
                        weakestIdx = j;
                    }
                }
                particles.splice(weakestIdx, 1);
            }
            const t = spawnCount > 1 ? i / (spawnCount - 1) : 1;
            const sx = prevEngineX + segDx * t;
            const sy = prevEngineY + segDy * t;
            particles.push(new SmokeParticle(sx, sy, scrollVelocity, heat));
        }
    }

    prevEngineX = engineX;
    prevEngineY = engineY;

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update(groundLevel);
        particles[i].draw();
        if (particles[i].dead) particles.splice(i, 1);
    }

    requestAnimationFrame(animateParticles);
}

// Restart tugmasini ulash
document.addEventListener("DOMContentLoaded", () => {
    const restartBtn = document.getElementById("restart-btn");
    if (restartBtn) {
        restartBtn.addEventListener("click", (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }
});

animateParticles();
