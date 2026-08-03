/* ============================================
   BIRTHDAY WEBSITE - APP LOGIC
   For Israt Jahan Inaya
   ============================================ */

(function() {
    'use strict';

    // =============================================
    // STARFIELD CANVAS - Always Alive
    // =============================================
    const canvas = document.getElementById('starfield');
    const ctx = canvas.getContext('2d');
    let stars = [];
    let shootingStars = [];
    let floatingParticles = [];
    let animFrame;
    let scrollProgress = 0;
    let isDaytime = false;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function createStars(count) {
        stars = [];
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 1.5 + 0.3,
                opacity: Math.random() * 0.8 + 0.2,
                twinkleSpeed: Math.random() * 0.02 + 0.005,
                twinkleOffset: Math.random() * Math.PI * 2,
                parallaxFactor: Math.random() * 0.3 + 0.05
            });
        }
    }

    function spawnShootingStar() {
        if (shootingStars.length > 2) return;
        shootingStars.push({
            x: Math.random() * canvas.width * 0.8,
            y: Math.random() * canvas.height * 0.4,
            length: Math.random() * 80 + 50,
            speed: Math.random() * 6 + 4,
            opacity: 1,
            angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3
        });
    }

    function createFloatingParticle() {
        return {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.2 + 0.3,
            opacity: Math.random() * 0.3 + 0.05,
            vx: (Math.random() - 0.5) * 0.15,
            vy: (Math.random() - 0.5) * 0.15,
            life: Math.random() * 500 + 200,
            maxLife: 0
        };
    }

    function initParticles() {
        floatingParticles = [];
        for (let i = 0; i < 60; i++) {
            const p = createFloatingParticle();
            p.maxLife = p.life;
            floatingParticles.push(p);
        }
    }

    function drawLightRays(time) {
        const rayCount = 3;
        for (let i = 0; i < rayCount; i++) {
            const angle = (i / rayCount) * Math.PI * 2 + time * 0.0001;
            const gradient = ctx.createLinearGradient(
                canvas.width / 2, canvas.height / 2,
                canvas.width / 2 + Math.cos(angle) * canvas.width,
                canvas.height / 2 + Math.sin(angle) * canvas.height
            );
            gradient.addColorStop(0, 'rgba(212, 165, 116, 0.015)');
            gradient.addColorStop(0.5, 'rgba(212, 165, 116, 0.005)');
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    // Mouse/touch parallax tracking
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    document.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouseX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
            mouseY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
        }
    }, { passive: true });

    function drawStarfield(time) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Background gradient - transitions from night to dawn
        const dawnFactor = Math.max(0, (scrollProgress - 0.85) / 0.15);
        const r = Math.round(10 + dawnFactor * 30);
        const g = Math.round(10 + dawnFactor * 15);
        const b = Math.round(26 + dawnFactor * 10);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Light rays (subtle)
        if (!isDaytime) {
            drawLightRays(time);
        }

        // Stars with parallax
        const starOpacity = 1 - dawnFactor;
        stars.forEach(star => {
            const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset) * 0.5 + 0.5;
            const alpha = star.opacity * twinkle * starOpacity;
            if (alpha < 0.01) return;
            const px = star.x + mouseX * star.parallaxFactor * 8;
            const py = star.y + mouseY * star.parallaxFactor * 8;
            ctx.beginPath();
            ctx.arc(px, py, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(240, 230, 210, ${alpha})`;
            ctx.fill();

            // Glow for larger stars
            if (star.radius > 1) {
                ctx.beginPath();
                ctx.arc(px, py, star.radius * 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 165, 116, ${alpha * 0.15})`;
                ctx.fill();
            }
        });

        // Shooting stars
        shootingStars.forEach((ss, i) => {
            ss.x += Math.cos(ss.angle) * ss.speed;
            ss.y += Math.sin(ss.angle) * ss.speed;
            ss.opacity -= 0.012;

            if (ss.opacity <= 0) {
                shootingStars.splice(i, 1);
                return;
            }

            const endX = ss.x - Math.cos(ss.angle) * ss.length;
            const endY = ss.y - Math.sin(ss.angle) * ss.length;

            const grad = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${ss.opacity})`);
            grad.addColorStop(0.3, `rgba(240, 201, 135, ${ss.opacity * 0.6})`);
            grad.addColorStop(1, 'transparent');

            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(endX, endY);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Head glow
            ctx.beginPath();
            ctx.arc(ss.x, ss.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${ss.opacity})`;
            ctx.fill();
        });

        // Floating particles
        floatingParticles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;

            if (p.life <= 0 || p.x < -10 || p.x > canvas.width + 10 || p.y < -10 || p.y > canvas.height + 10) {
                floatingParticles[i] = createFloatingParticle();
                floatingParticles[i].maxLife = floatingParticles[i].life;
                return;
            }

            const lifeRatio = p.life / p.maxLife;
            const alpha = p.opacity * (lifeRatio < 0.2 ? lifeRatio / 0.2 : lifeRatio > 0.8 ? (1 - lifeRatio) / 0.2 : 1) * starOpacity;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(240, 201, 135, ${alpha})`;
            ctx.fill();
        });
    }

    function animateStarfield(time) {
        drawStarfield(time);
        animFrame = requestAnimationFrame(animateStarfield);
    }

    // Random shooting stars
    setInterval(() => {
        if (Math.random() < 0.4 && !isDaytime) {
            spawnShootingStar();
        }
    }, 3000);

    // Init starfield
    resizeCanvas();
    createStars(220);
    initParticles();
    animateStarfield(0);

    window.addEventListener('resize', () => {
        resizeCanvas();
        createStars(220);
    });

    // =============================================
    // PROGRESS BAR
    // =============================================
    const progressBar = document.getElementById('progress-bar');
    const progressFill = document.getElementById('progress-fill');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress = docHeight > 0 ? scrollTop / docHeight : 0;
        progressFill.style.width = (scrollProgress * 100) + '%';
    });

    // =============================================
    // HEART INTERACTION
    // =============================================
    const heartScreen = document.getElementById('heart-screen');
    const heartSvg = document.getElementById('heart-svg');
    const heartContainer = document.getElementById('heart-container');
    const heartParticlesEl = document.getElementById('heart-particles');
    const musicIndicator = document.getElementById('music-indicator');
    const muteBtn = document.getElementById('mute-btn');
    const mainContent = document.getElementById('main-content');
    const bgMusic = document.getElementById('bg-music');
    let heartActivated = false;
    let isMuted = false;

    function createHeartParticles() {
        const rect = heartContainer.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        for (let i = 0; i < 40; i++) {
            const particle = document.createElement('div');
            particle.className = 'heart-particle';
            const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.5;
            const distance = Math.random() * 150 + 60;
            const size = Math.random() * 5 + 2;

            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.left = cx + 'px';
            particle.style.top = cy + 'px';
            particle.style.opacity = '1';

            heartParticlesEl.appendChild(particle);

            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
            ], {
                duration: Math.random() * 800 + 600,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'forwards'
            });
        }
    }

    function activateHeart() {
        if (heartActivated) return;
        heartActivated = true;

        // Glow golden
        heartSvg.classList.add('activated');

        // Android vibration
        if (navigator.vibrate) {
            navigator.vibrate([50, 30, 50, 30, 100]);
        }

        // Particles
        createHeartParticles();

        // Start music with retry
        bgMusic.volume = 0.4;
        playMusic();

        // After particles + glow, transition
        setTimeout(() => {
            heartScreen.classList.add('leaving');

            // Show controls
            musicIndicator.classList.remove('hidden');
            muteBtn.classList.remove('hidden');
            progressBar.classList.add('visible');

            // Show main content
            mainContent.classList.remove('hidden');

            // Remove heart screen after transition
            setTimeout(() => {
                heartScreen.classList.remove('active');
                heartScreen.style.display = 'none';
                startCountdown();
            }, 1000);
        }, 1200);
    }

    function playMusic() {
        bgMusic.volume = 0.4;
        var playPromise = bgMusic.play();
        if (playPromise !== undefined) {
            playPromise.then(function() {
                // Music started successfully
                musicIndicator.classList.remove('hidden');
            }).catch(function(error) {
                // First attempt failed — wait for audio to be ready, then retry
                bgMusic.addEventListener('canplaythrough', function onReady() {
                    bgMusic.removeEventListener('canplaythrough', onReady);
                    bgMusic.play().catch(function() {});
                });
            });
        }
    }

    let touchFired = false;
    heartContainer.addEventListener('touchstart', (e) => {
        if (touchFired) return;
        touchFired = true;
        e.preventDefault();
        activateHeart();
    }, { passive: false });
    heartContainer.addEventListener('click', (e) => {
        if (touchFired) { touchFired = false; return; }
        activateHeart();
    });

    // =============================================
    // MUSIC CONTROLS
    // =============================================
    const unmutedIcon = document.getElementById('unmuted-icon');
    const mutedIcon = document.getElementById('muted-icon');
    const musicBars = document.querySelector('.music-bars');

    muteBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        bgMusic.muted = isMuted;
        unmutedIcon.classList.toggle('hidden', isMuted);
        mutedIcon.classList.toggle('hidden', !isMuted);
        musicBars.classList.toggle('paused', isMuted);
    });

    // =============================================
    // COUNTDOWN
    // =============================================
    function startCountdown() {
        const hoursEl = document.getElementById('cd-hours');
        const minutesEl = document.getElementById('cd-minutes');
        const secondsEl = document.getElementById('cd-seconds');
        const countdownSection = document.getElementById('countdown-section');
        let total = 5;

        const interval = setInterval(() => {
            total--;
            const s = total % 60;
            const m = Math.floor(total / 60) % 60;
            const h = Math.floor(total / 3600);
            hoursEl.textContent = String(h).padStart(2, '0');
            minutesEl.textContent = String(m).padStart(2, '0');
            secondsEl.textContent = String(s).padStart(2, '0');

            if (total <= 0) {
                clearInterval(interval);
                // Fade out countdown, show reveal
                gsap.to(countdownSection, {
                    opacity: 0,
                    y: -40,
                    duration: 0.8,
                    ease: 'power2.in',
                    onComplete: () => {
                        countdownSection.style.display = 'none';
                        revealBirthday();
                    }
                });
            }
        }, 1000);
    }

    // =============================================
    // BIRTHDAY REVEAL
    // =============================================
    function revealBirthday() {
        const revealSection = document.getElementById('reveal-section');
        revealSection.style.opacity = '1';

        // Create sparkles
        const sparkleField = document.querySelector('.sparkle-field');
        for (let i = 0; i < 20; i++) {
            const sp = document.createElement('div');
            sp.className = 'sparkle';
            sp.style.left = Math.random() * 100 + '%';
            sp.style.top = Math.random() * 100 + '%';
            sp.style.animationDelay = Math.random() * 3 + 's';
            sp.style.animationDuration = (Math.random() * 2 + 2) + 's';
            sparkleField.appendChild(sp);
        }

        const tl = gsap.timeline();
        tl.from('.reveal-happy', { opacity: 0, y: 20, duration: 1, ease: 'power2.out' })
          .from('.reveal-name', { opacity: 0, y: 30, scale: 0.9, duration: 1.2, ease: 'power2.out' }, '-=0.5')
          .from('.reveal-divider', { opacity: 0, scaleX: 0, duration: 0.8, ease: 'power2.out' }, '-=0.6')
          .from('.reveal-subtitle', { opacity: 0, y: 15, duration: 0.8, ease: 'power2.out' }, '-=0.3');

        // Initialize scroll-based animations after reveal
        setTimeout(initScrollAnimations, 2000);
    }

    // =============================================
    // SCROLL ANIMATIONS
    // =============================================
    function initScrollAnimations() {
        gsap.registerPlugin(ScrollTrigger);

        // Journey timeline cards
        document.querySelectorAll('.timeline-card').forEach((card, i) => {
            gsap.to(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                opacity: 1,
                x: 0,
                duration: 0.8,
                delay: i * 0.05,
                ease: 'power2.out',
                onComplete: () => card.classList.add('visible')
            });
        });

        // Quality cards
        document.querySelectorAll('.quality-card').forEach((card, i) => {
            gsap.to(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                opacity: 1,
                y: 0,
                duration: 0.7,
                delay: i * 0.08,
                ease: 'power2.out',
                onComplete: () => card.classList.add('visible')
            });
        });

        // Letter line-by-line reveal
        const letterLines = document.querySelectorAll('.letter-line');
        letterLines.forEach((line, i) => {
            ScrollTrigger.create({
                trigger: line,
                start: 'top 85%',
                onEnter: () => line.classList.add('revealed'),
                onLeaveBack: () => line.classList.remove('revealed')
            });
        });

        // Final surprise
        ScrollTrigger.create({
            trigger: '#surprise-section',
            start: 'top 60%',
            onEnter: () => {
                const shootingStar = document.getElementById('shooting-star-big');
                const surpriseText = document.querySelector('.surprise-text');

                gsap.to(shootingStar, {
                    opacity: 1,
                    x: window.innerWidth + 200,
                    duration: 1.5,
                    ease: 'power2.in',
                    onComplete: () => {
                        gsap.to(surpriseText, {
                            opacity: 1,
                            scale: 1,
                            duration: 1.5,
                            ease: 'power2.out'
                        });
                    }
                });
            },
            once: true
        });

        // Ending section
        ScrollTrigger.create({
            trigger: '#ending-section',
            start: 'top 70%',
            onEnter: () => {
                isDaytime = true;
                const sunriseGlow = document.querySelector('.sunrise-glow');
                sunriseGlow.style.opacity = '1';

                gsap.to('.ending-line-1', { opacity: 1, y: 0, duration: 1, delay: 0.3, ease: 'power2.out' });
                gsap.to('.ending-line-2', { opacity: 1, y: 0, duration: 1.2, delay: 0.8, ease: 'power2.out' });
                gsap.to('.ending-line-3', { opacity: 1, y: 0, duration: 1, delay: 1.3, ease: 'power2.out' });
                gsap.to('.ending-divider', { opacity: 0.5, duration: 1.5, delay: 1.8 });
                gsap.to('.ending-year', { opacity: 1, duration: 1.5, delay: 2.1 });
            },
            once: true
        });
    }

    // =============================================
    // CAKE BLOW DETECTION
    // =============================================
    let candlesBlown = false;
    let audioContext = null;
    let analyser = null;
    let microphone = null;
    let blowCheckInterval = null;

    function initBlowDetection() {
        const blowHint = document.getElementById('blow-hint');
        const blowFallback = document.getElementById('blow-fallback');

        // Try to access microphone
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            // No mic support, show fallback
            blowHint.textContent = 'Tap below to make your wish come true';
            blowFallback.classList.remove('hidden');
            blowFallback.addEventListener('click', blowCandles);
            return;
        }

        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            microphone = audioContext.createMediaStreamSource(stream);
            microphone.connect(analyser);
            analyser.fftSize = 256;

            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            let blowCount = 0;

            blowCheckInterval = setInterval(() => {
                if (candlesBlown) {
                    clearInterval(blowCheckInterval);
                    stream.getTracks().forEach(t => t.stop());
                    return;
                }
                analyser.getByteFrequencyData(dataArray);

                // Check low frequency energy (blow is low freq)
                let lowFreqEnergy = 0;
                for (let i = 0; i < 10; i++) {
                    lowFreqEnergy += dataArray[i];
                }
                lowFreqEnergy /= 10;

                if (lowFreqEnergy > 150) {
                    blowCount++;
                    if (blowCount >= 3) {
                        blowCandles();
                    }
                } else {
                    blowCount = Math.max(0, blowCount - 1);
                }
            }, 200);

            // Also show fallback after delay
            setTimeout(() => {
                if (!candlesBlown) {
                    blowHint.textContent = 'Or tap below if you prefer';
                    blowFallback.classList.remove('hidden');
                    blowFallback.addEventListener('click', blowCandles);
                }
            }, 8000);

        }).catch(() => {
            // Mic denied
            blowHint.textContent = 'Tap below to make your wish come true';
            blowFallback.classList.remove('hidden');
            blowFallback.addEventListener('click', blowCandles);
        });
    }

    function blowCandles() {
        if (candlesBlown) return;
        candlesBlown = true;

        // Clean up mic if active
        if (blowCheckInterval) clearInterval(blowCheckInterval);

        document.getElementById('blow-hint').style.opacity = '0';
        document.getElementById('blow-fallback').classList.add('hidden');

        // Extinguish flames one by one
        const flames = [document.getElementById('flame-1'), document.getElementById('flame-2'), document.getElementById('flame-3')];
        const smokes = [document.getElementById('smoke-1'), document.getElementById('smoke-2'), document.getElementById('smoke-3')];

        flames.forEach((flame, i) => {
            setTimeout(() => {
                flame.classList.add('out');
                smokes[i].classList.add('rising');
            }, i * 300);
        });

        // Trigger confetti after all candles are out
        setTimeout(launchConfetti, 1200);
    }

    // Init blow detection when cake section is visible
    const cakeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !candlesBlown) {
                initBlowDetection();
                cakeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    cakeObserver.observe(document.getElementById('cake-section'));

    // =============================================
    // CONFETTI
    // =============================================
    function launchConfetti() {
        const confettiCanvas = document.getElementById('confetti-canvas');
        const cCtx = confettiCanvas.getContext('2d');
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;

        const colors = ['#f0c987', '#d4a574', '#fff8e7', '#e8c8a0', '#ff9f68', '#ffd700'];
        const confettiPieces = [];

        for (let i = 0; i < 150; i++) {
            confettiPieces.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                w: Math.random() * 8 + 4,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 3,
                vy: Math.random() * 3 + 2,
                opacity: 1,
                shape: Math.random() > 0.5 ? 'rect' : 'circle'
            });
        }

        let confettiFrame;
        let startTime = Date.now();

        function drawConfetti() {
            const elapsed = Date.now() - startTime;
            cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

            if (elapsed > 4000) {
                confettiCanvas.style.pointerEvents = 'none';
                return;
            }

            confettiPieces.forEach(p => {
                p.x += p.vx;
                p.vy += 0.05;
                p.y += p.vy;
                p.rotation += p.rotationSpeed;

                if (elapsed > 2500) {
                    p.opacity = Math.max(0, 1 - (elapsed - 2500) / 1500);
                }

                cCtx.save();
                cCtx.translate(p.x, p.y);
                cCtx.rotate((p.rotation * Math.PI) / 180);
                cCtx.globalAlpha = p.opacity;
                cCtx.fillStyle = p.color;

                if (p.shape === 'rect') {
                    cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                } else {
                    cCtx.beginPath();
                    cCtx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
                    cCtx.fill();
                }

                cCtx.restore();
            });

            confettiFrame = requestAnimationFrame(drawConfetti);
        }

        drawConfetti();
    }

    // =============================================
    // STORYBOOK DRAG SCROLL
    // =============================================
    (function() {
        const container = document.querySelector('.storybook-scroll-container');
        let isDown = false;
        let startX;
        let scrollLeft;

        container.addEventListener('mousedown', (e) => {
            isDown = true;
            startX = e.pageX - container.offsetLeft;
            scrollLeft = container.scrollLeft;
        });
        container.addEventListener('mouseleave', () => isDown = false);
        container.addEventListener('mouseup', () => isDown = false);
        container.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - container.offsetLeft;
            const walk = (x - startX) * 1.5;
            container.scrollLeft = scrollLeft - walk;
        });
    })();

    // =============================================
    // IMAGE LOAD HANDLING
    // =============================================
    document.querySelectorAll('.polaroid-photo img').forEach(function(img) {
        if (img.complete && img.naturalHeight > 0) {
            img.classList.add('loaded');
        } else {
            img.addEventListener('load', function() {
                img.classList.add('loaded');
            });
            img.addEventListener('error', function() {
                img.style.display = 'none';
                var parent = img.parentElement;
                parent.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#b8a88a;font-size:0.75rem;font-style:italic;padding:12px;text-align:center;">Photo not found</div>';
            });
        }
    });

    // =============================================
    // INITIAL STATE SETUP
    // =============================================
    // Hide reveal section initially
    document.getElementById('reveal-section').style.opacity = '0';

})();
