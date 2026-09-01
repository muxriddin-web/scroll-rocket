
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

