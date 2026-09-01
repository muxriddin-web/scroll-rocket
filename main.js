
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


