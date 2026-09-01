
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

    if (engineOn) {
        const segDx = engineX - prevEngineX;
        const segDy = engineY - prevEngineY;
        const segmentLen = Math.hypot(segDx, segDy);

        const idleCount = 5 + Math.min(Math.round(scrollVelocity * 14), 26);
        const trailCount = Math.min(Math.round(segmentLen / 2.2), 46);
        const spawnCount = Math.max(idleCount, trailCount);


