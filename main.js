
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


