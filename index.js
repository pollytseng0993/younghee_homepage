/* ==========================================================================
   김영희 공식 플랫폼 - Interactive JavaScript Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. Header & GNB Scroll Effect & Mobile Drawer
    // ==========================================================================
    const header = document.getElementById('main-header');
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');

    // Sticky header class injection on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        highlightActiveSection();
    });

    // Mobile menu drawer toggle
    mobileToggle.addEventListener('click', () => {
        header.classList.toggle('nav-open');
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            header.classList.remove('nav-open');
        });
    });

    // ScrollSpy: highlight active GNB link
    const sections = document.querySelectorAll('section[id]');
    function highlightActiveSection() {
        let scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelector(`.nav-links a[href*=${sectionId}]`)?.classList.add('active');
            } else {
                document.querySelector(`.nav-links a[href*=${sectionId}]`)?.classList.remove('active');
            }
        });
    }


    // ==========================================================================
    // 2. Hero Section Typing Effect
    // ==========================================================================
    const typingTextEl = document.getElementById('typing-text');
    const words = ["공정하고 정의로운 국가 예산 개혁", "소외 없는 체감형 보건 복지 실천", "35년 경력이 검증한 정책 실천력", "차이가 차별이 되지 않는 기회 영토"];
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typeDelay = 100;

    function typeEffect() {
        const currentWord = words[wordIdx];
        
        if (isDeleting) {
            // Deleting character
            typingTextEl.textContent = currentWord.substring(0, charIdx - 1);
            charIdx--;
            typeDelay = 40;
        } else {
            // Adding character
            typingTextEl.textContent = currentWord.substring(0, charIdx + 1);
            charIdx++;
            typeDelay = 80;
        }

        // Handle word completion states
        if (!isDeleting && charIdx === currentWord.length) {
            typeDelay = 2000; // Wait at full word
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            typeDelay = 500; // Pause before typing next word
        }

        setTimeout(typeEffect, typeDelay);
    }
    
    // Start typing effect after short delay
    if (typingTextEl) {
        setTimeout(typeEffect, 1000);
    }


    // ==========================================================================
    // 3. Scroll Reveal & Timeline Animations (GSAP & ScrollTrigger)
    // ==========================================================================
    gsap.registerPlugin(ScrollTrigger);

    // .scroll-reveal 요소들 스르륵 나타나게 하기
    gsap.utils.toArray('.scroll-reveal').forEach(el => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none none"
            }
        });
    });

    // 타임라인 왼쪽 아이템: 왼쪽에서 날아오게 하기
    gsap.utils.toArray('.timeline-left').forEach(el => {
        gsap.to(el, {
            opacity: 1,
            x: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: el,
                start: "top 80%",
                toggleActions: "play none none none",
                onEnter: () => el.classList.add('revealed')
            }
        });
    });

    // 타임라인 오른쪽 아이템: 오른쪽에서 날아오게 하기
    gsap.utils.toArray('.timeline-right').forEach(el => {
        gsap.to(el, {
            opacity: 1,
            x: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: el,
                start: "top 80%",
                toggleActions: "play none none none",
                onEnter: () => el.classList.add('revealed')
            }
        });
    });

    // #policy 섹션 도달 시 SVG 차트 애니메이션 트리거
    ScrollTrigger.create({
        trigger: "#policy",
        start: "top 70%",
        once: true,
        onEnter: () => {
            const activeTab = document.querySelector('.tab-btn.active');
            if (activeTab) {
                const panelId = activeTab.getAttribute('aria-controls');
                const type = panelId.replace('tab-', '');
                animateActiveChart(type);
            } else {
                animateActiveChart('budget');
            }
        }
    });


    // ==========================================================================
    // 4. Interactive Policy Tabs & SVG Charts (GSAP Refactored)
    // ==========================================================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    let activeChartTweens = [];

    function killActiveChartTweens() {
        activeChartTweens.forEach(t => t.kill());
        activeChartTweens = [];
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active status
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabPanels.forEach(p => p.classList.remove('active'));

            // Set active state on clicked
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            
            const panelId = btn.getAttribute('aria-controls');
            const targetPanel = document.getElementById(panelId);
            targetPanel.classList.add('active');

            // Trigger corresponding chart animation
            const type = panelId.replace('tab-', '');
            animateActiveChart(type);
        });
    });

    // Chart animations handler
    function animateActiveChart(type) {
        killActiveChartTweens();

        if (type === 'budget') {
            const bars = document.querySelectorAll('#budget-chart .chart-bar');
            const values = document.querySelectorAll('#budget-chart .bar-value');
            
            // Reset state
            bars.forEach(bar => {
                gsap.set(bar, { attr: { height: 0, y: 140 } });
            });
            gsap.set(values, { opacity: 0 });
            
            // Animate bars
            bars.forEach(bar => {
                const targetH = parseFloat(bar.getAttribute('data-height'));
                const yPos = 140 - targetH;
                
                const t = gsap.to(bar, {
                    attr: { height: targetH, y: yPos },
                    duration: 1.2,
                    ease: "power2.out"
                });
                activeChartTweens.push(t);
            });
            
            // Animate text values
            const tVal = gsap.to(values, {
                opacity: 1,
                duration: 0.6,
                delay: 0.8,
                stagger: 0.1
            });
            activeChartTweens.push(tVal);

        } else if (type === 'welfare') {
            const arc = document.querySelector('#welfare-chart .chart-arc');
            if (arc) {
                const offset = parseFloat(arc.getAttribute('data-offset'));
                
                // Reset state
                gsap.set(arc, { strokeDashoffset: 408.4 });
                
                // Animate
                const t = gsap.to(arc, {
                    strokeDashoffset: offset,
                    duration: 1.5,
                    ease: "power2.out"
                });
                activeChartTweens.push(t);
            }

        } else if (type === 'rights') {
            const line = document.getElementById('rights-line');
            const area = document.getElementById('rights-area');
            const dots = document.querySelectorAll('#rights-chart .chart-dot');
            const chartBox = document.querySelector('#rights-chart').closest('.chart-box');

            if (line && area) {
                // Reset state
                gsap.set(line, { strokeDashoffset: 400 });
                gsap.set(area, { opacity: 0 });
                gsap.set(dots, { scale: 0, opacity: 0, transformOrigin: "center" });
                if (chartBox) chartBox.classList.remove('active-reveal');

                // Animate line
                const tLine = gsap.to(line, {
                    strokeDashoffset: 0,
                    duration: 1.5,
                    ease: "power2.out"
                });
                activeChartTweens.push(tLine);

                // Animate area
                const tArea = gsap.to(area, {
                    opacity: 1,
                    duration: 1.2,
                    delay: 0.4
                });
                activeChartTweens.push(tArea);

                // Animate dots
                const tDots = gsap.to(dots, {
                    scale: 1,
                    opacity: 1,
                    duration: 0.6,
                    stagger: 0.15,
                    ease: "back.out(1.7)",
                    delay: 0.3,
                    onComplete: () => {
                        if (chartBox) chartBox.classList.add('active-reveal');
                    }
                });
                activeChartTweens.push(tDots);
            }
        }
    }


    // ==========================================================================
    // 5. Interactive SVG Map of Korea/Gyeonggi
    // ==========================================================================
    const mapRegions = document.querySelectorAll('.map-region');
    const tooltipRegion = document.getElementById('tooltip-region');
    const tooltipSupport = document.getElementById('tooltip-support');
    const tooltipDesc = document.getElementById('tooltip-desc');

    mapRegions.forEach(region => {
        region.addEventListener('click', () => {
            // Remove active from all
            mapRegions.forEach(r => r.classList.remove('active'));
            
            // Activate current
            region.classList.add('active');

            // Update tooltip box
            const name = region.getAttribute('data-name');
            const support = region.getAttribute('data-support');
            const desc = region.getAttribute('data-desc');

            tooltipRegion.textContent = name;
            tooltipSupport.textContent = support;
            tooltipDesc.textContent = desc;
        });
    });


    // ==========================================================================
    // 6. Testimonial Slider Loop
    // ==========================================================================
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.slider-dots .dot');
    const prevBtn = document.getElementById('prev-slide');
    const nextBtn = document.getElementById('next-slide');
    let currentSlide = 0;
    let sliderTimer = null;

    function showSlide(index) {
        // Handle boundary conditions
        if (index >= testimonialCards.length) {
            currentSlide = 0;
        } else if (index < 0) {
            currentSlide = testimonialCards.length - 1;
        } else {
            currentSlide = index;
        }

        // Update classes
        testimonialCards.forEach((card, idx) => {
            if (idx === currentSlide) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        dots.forEach((dot, idx) => {
            if (idx === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function startSliderAutoPlay() {
        stopSliderAutoPlay();
        sliderTimer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 5000);
    }

    function stopSliderAutoPlay() {
        if (sliderTimer) {
            clearInterval(sliderTimer);
        }
    }

    // Bind slider controls
    prevBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
        startSliderAutoPlay();
    });

    nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
        startSliderAutoPlay();
    });

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            showSlide(idx);
            startSliderAutoPlay();
        });
    });

    // Start sliding
    if (testimonialCards.length > 0) {
        startSliderAutoPlay();
    }


    // ==========================================================================
    // 7. Live Ticker & Support Form Submitting
    // ==========================================================================
    const tickerScroll = document.getElementById('ticker-scroll');
    const supportForm = document.getElementById('support-form');
    
    // Default mock data to roll
    const simulatedEndorsements = [
        { name: "경기도 성남시 박*현", message: "미래 복지 재정 증진을 위한 연구소 설립을 지지합니다!" },
        { name: "경기도 고양시 최*정", message: "35년 검증된 행정력으로 연구소 설립을 기원합니다." },
        { name: "서울특별시 영등포구 강*훈", message: "예산 낭비 잡는 과장님의 추진력으로 연구소를 빛내주세요." },
        { name: "경기도 수원시 윤*아", message: "미래복지재정연구소 발기인으로 동참합니다." },
        { name: "경기도 부천시 정*우", message: "대통령 표창이 증명한 진짜 정책 리더 김영희 과장님 파이팅!" },
        { name: "전라남도 목포시 황*순", message: "낮은 곳에서 일하며 큰 길을 내온 인생 역정이 감동적입니다." }
    ];

    let tickerIdx = 0;
    
    // Add default mock items to ticker
    simulatedEndorsements.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'ticker-item';
        itemEl.textContent = `${item.name} 님이 연구소 발기인 동참 및 정책 제안에 참여하셨습니다. ("${item.message}")`;
        tickerScroll.appendChild(itemEl);
    });

    // Scrolling function
    setInterval(() => {
        const items = tickerScroll.querySelectorAll('.ticker-item');
        if (items.length > 1) {
            tickerIdx = (tickerIdx + 1) % items.length;
            // Move ticker by translating top
            tickerScroll.style.transform = `translateY(-${tickerIdx * 50}px)`;
        }
    }, 3500);

    // Support Form submit handler
    supportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('user-name');
        const regionInput = document.getElementById('user-region');
        const msgInput = document.getElementById('user-message');

        const name = nameInput.value.trim();
        const region = regionInput.value;
        const message = msgInput.value.trim();

        if (name && message) {
            // Mask name
            const maskedName = name.length > 2 
                ? name[0] + '*'.repeat(name.length - 2) + name[name.length - 1]
                : name[0] + '*';

            // Prepend new item to ticker
            const newTickerEl = document.createElement('div');
            newTickerEl.className = 'ticker-item';
            newTickerEl.textContent = `${region} ${maskedName} 님이 연구소 발기인 동참 및 정책 제안에 참여하셨습니다. ("${message}")`;
            
            // Append at current index so it shows up next
            tickerScroll.insertBefore(newTickerEl, tickerScroll.children[tickerIdx + 1] || null);

            // Mock saving confirmation with dynamic UI notification
            alert(`감사합니다, ${name} 님! 보내주신 소중한 발기인 신청과 의견이 김영희 정책 연구실 및 연구소 창립 준비 사무국에 성공적으로 전송되었습니다.`);

            // Reset form
            nameInput.value = '';
            msgInput.value = '';
        }
    });


    // ==========================================================================
    // 8. Video & Image Lightbox Modals Logic
    // ==========================================================================
    const videoTriggers = document.querySelectorAll('.video-trigger');
    const imgTriggers = document.querySelectorAll('.img-trigger');

    const videoModal = document.getElementById('video-modal');
    const videoModalClose = document.getElementById('video-modal-close');
    const modalVideoTitle = document.getElementById('modal-video-title');
    const modalVideoDesc = document.getElementById('modal-video-desc');
    const playerBg = document.getElementById('player-bg');
    const playerPlayBtn = document.getElementById('player-play-btn');
    const playerProgress = document.getElementById('player-progress');
    const playerCurrentTime = document.getElementById('player-current-time');
    const playerStatus = document.getElementById('player-status');

    const imgModal = document.getElementById('img-modal');
    const imgModalClose = document.getElementById('img-modal-close');
    const modalImage = document.getElementById('modal-image');
    const modalImgCaption = document.getElementById('modal-img-caption');

    let videoPlayTimer = null;
    let videoSeconds = 0;
    let isPlaying = false;

    // A. Video Modal triggers
    videoTriggers.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            const desc = card.getAttribute('data-desc');
            const videoId = card.getAttribute('data-video-id');
            const youtubeContainer = document.getElementById('youtube-player-container');
            const mockPlayer = document.getElementById('mock-player');

            modalVideoTitle.textContent = title;
            modalVideoDesc.textContent = desc;

            if (videoId && !videoId.startsWith('mock-')) {
                // 진짜 유튜브 비디오 재생
                youtubeContainer.style.display = 'block';
                mockPlayer.style.display = 'none';
                youtubeContainer.innerHTML = `<iframe width="100%" height="100%" src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="border-radius:12px 12px 0 0;"></iframe>`;
            } else {
                // 시뮬레이션 비디오
                youtubeContainer.style.display = 'none';
                mockPlayer.style.display = 'block';
                const thumbSrc = card.querySelector('.video-thumb img').getAttribute('src');
                playerBg.setAttribute('src', thumbSrc);
                resetPlayer();
            }

            // Open modal
            videoModal.classList.add('active');
        });
    });

    // Close Video Modal
    videoModalClose.addEventListener('click', () => {
        videoModal.classList.remove('active');
        resetPlayer();
        stopYoutubePlayer();
    });

    // Player Play/Pause simulation logic
    playerPlayBtn.addEventListener('click', () => {
        if (isPlaying) {
            pauseVideoSim();
        } else {
            playVideoSim();
        }
    });

    function playVideoSim() {
        isPlaying = true;
        playerStatus.textContent = "재생 중 (YouTube 시뮬레이션)";
        playerPlayBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
            </svg>`;
        
        videoPlayTimer = setInterval(() => {
            videoSeconds++;
            if (videoSeconds >= 225) { // 3:45 end
                resetPlayer();
            } else {
                updatePlayerUI();
            }
        }, 1000);
    }

    function pauseVideoSim() {
        isPlaying = false;
        playerStatus.textContent = "일시 중지됨";
        playerPlayBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>`;
        if (videoPlayTimer) {
            clearInterval(videoPlayTimer);
        }
    }

    function resetPlayer() {
        isPlaying = false;
        videoSeconds = 0;
        playerStatus.textContent = "시작하려면 클릭하세요";
        playerProgress.style.width = "0%";
        playerCurrentTime.textContent = "0:00";
        playerPlayBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>`;
        if (videoPlayTimer) {
            clearInterval(videoPlayTimer);
        }
    }

    function updatePlayerUI() {
        const mins = Math.floor(videoSeconds / 60);
        const secs = videoSeconds % 60;
        playerCurrentTime.textContent = `${mins}:${secs < 10 ? '0' + secs : secs}`;
        
        const percentage = (videoSeconds / 225) * 100;
        playerProgress.style.width = `${percentage}%`;
    }

    function stopYoutubePlayer() {
        const youtubeContainer = document.getElementById('youtube-player-container');
        if (youtubeContainer) {
            youtubeContainer.innerHTML = '';
            youtubeContainer.style.display = 'none';
        }
    }

    // B. Image Modal triggers
    imgTriggers.forEach(card => {
        card.addEventListener('click', () => {
            const imgSrc = card.getAttribute('data-img');
            const caption = card.getAttribute('data-caption');

            modalImage.setAttribute('src', imgSrc);
            modalImgCaption.textContent = caption;

            imgModal.classList.add('active');
        });
    });

    // Close Image Modal
    imgModalClose.addEventListener('click', () => {
        imgModal.classList.remove('active');
    });

    // Close Modals on click outside the card
    window.addEventListener('click', (e) => {
        if (e.target === videoModal) {
            videoModal.classList.remove('active');
            resetPlayer();
            stopYoutubePlayer();
        }
        if (e.target === imgModal) {
            imgModal.classList.remove('active');
        }
    });


    // ==========================================================================
    // 9. Mock PDF Download Actions
    // ==========================================================================
    const mockDownloads = document.querySelectorAll('.download-btn-mock');
    mockDownloads.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const fileName = btn.getAttribute('data-file');
            alert(`[다운로드 시뮬레이션]\n"${fileName}" 자료집 파일 다운로드가 시작되었습니다. (이 사이트는 목업 웹사이트이므로 실제 파일 다운로드는 생략됩니다.)`);
        });
    });

    // ==========================================================================
    // 10. Web Accessibility Features (Toolbar, Font scaling, Contrast, Easy Language, TTS)
    // ==========================================================================
    const accessibilityToolbar = document.getElementById('accessibility-toolbar');
    const accessibilityFloatBtn = document.getElementById('accessibility-float-btn');

    // Sub-buttons & Toggles
    const btnFontSmall = document.getElementById('access-font-small');
    const btnFontNormal = document.getElementById('access-font-normal');
    const btnFontLarge = document.getElementById('access-font-large');

    const btnThemeNormal = document.getElementById('access-theme-normal');
    const btnThemeContrast = document.getElementById('access-theme-contrast');
    const btnThemeSoothing = document.getElementById('access-theme-soothing');

    const btnEasyLang = document.getElementById('access-easy-lang');
    const btnTTS = document.getElementById('access-tts');

    // 1. Loading Settings from LocalStorage
    let isToolbarOpen = localStorage.getItem('access-toolbar-open') === 'true';
    let activeFontClass = localStorage.getItem('access-font-class') || '';
    let activeThemeClass = localStorage.getItem('access-theme-class') || '';
    let isEasyLangActive = localStorage.getItem('access-easy-lang-active') === 'true';
    let isTTSActive = localStorage.getItem('access-tts-active') === 'true';

    function initAccessibility() {
        // Toolbar state
        if (isToolbarOpen) {
            accessibilityToolbar.classList.add('open');
            accessibilityFloatBtn.classList.add('active-bar');
            document.documentElement.style.setProperty('--accessibility-bar-height', '48px');
        } else {
            accessibilityToolbar.classList.remove('open');
            accessibilityFloatBtn.classList.remove('active-bar');
            document.documentElement.style.setProperty('--accessibility-bar-height', '0px');
        }

        // Font scaling
        document.documentElement.classList.remove('accessibility-font-small', 'accessibility-font-large');
        if (activeFontClass) {
            document.documentElement.classList.add(activeFontClass);
        }
        updateFontButtons();

        // Color theme
        document.documentElement.classList.remove('theme-high-contrast', 'theme-low-contrast');
        if (activeThemeClass) {
            document.documentElement.classList.add(activeThemeClass);
        }
        updateThemeButtons();

        // Easy language
        if (isEasyLangActive) {
            document.documentElement.classList.add('easy-lang-active');
            setToggleState(btnEasyLang, true);
        } else {
            document.documentElement.classList.remove('easy-lang-active');
            setToggleState(btnEasyLang, false);
        }

        // TTS (Speech Synthesis)
        if (isTTSActive) {
            setToggleState(btnTTS, true);
            enableTTS();
        } else {
            setToggleState(btnTTS, false);
            disableTTS();
        }
    }

    // Toggle button UI utility
    function setToggleState(btn, isActive) {
        if (!btn) return;
        if (isActive) {
            btn.classList.remove('off');
            btn.classList.add('on');
            btn.querySelector('.toggle-text').textContent = '켜짐';
            btn.setAttribute('aria-pressed', 'true');
        } else {
            btn.classList.remove('on');
            btn.classList.add('off');
            btn.querySelector('.toggle-text').textContent = '꺼짐';
            btn.setAttribute('aria-pressed', 'false');
        }
    }

    // Update active font button UI
    function updateFontButtons() {
        if (!btnFontSmall || !btnFontNormal || !btnFontLarge) return;
        btnFontSmall.classList.remove('active');
        btnFontNormal.classList.remove('active');
        btnFontLarge.classList.remove('active');

        if (activeFontClass === 'accessibility-font-small') {
            btnFontSmall.classList.add('active');
        } else if (activeFontClass === 'accessibility-font-large') {
            btnFontLarge.classList.add('active');
        } else {
            btnFontNormal.classList.add('active');
        }
    }

    // Update active theme button UI
    function updateThemeButtons() {
        if (!btnThemeNormal || !btnThemeContrast || !btnThemeSoothing) return;
        btnThemeNormal.classList.remove('active');
        btnThemeContrast.classList.remove('active');
        btnThemeSoothing.classList.remove('active');

        if (activeThemeClass === 'theme-high-contrast') {
            btnThemeContrast.classList.add('active');
        } else if (activeThemeClass === 'theme-low-contrast') {
            btnThemeSoothing.classList.add('active');
        } else {
            btnThemeNormal.classList.add('active');
        }
    }

    // 2. Event Listeners for Toggles & Controls

    // Float button (toggles toolbar)
    if (accessibilityFloatBtn) {
        accessibilityFloatBtn.addEventListener('click', () => {
            isToolbarOpen = !isToolbarOpen;
            localStorage.setItem('access-toolbar-open', isToolbarOpen);
            
            if (isToolbarOpen) {
                accessibilityToolbar.classList.add('open');
                accessibilityFloatBtn.classList.add('active-bar');
                document.documentElement.style.setProperty('--accessibility-bar-height', '48px');
            } else {
                accessibilityToolbar.classList.remove('open');
                accessibilityFloatBtn.classList.remove('active-bar');
                document.documentElement.style.setProperty('--accessibility-bar-height', '0px');
            }
        });
    }

    // Font Sizing event handlers
    if (btnFontSmall) {
        btnFontSmall.addEventListener('click', () => {
            activeFontClass = 'accessibility-font-small';
            localStorage.setItem('access-font-class', activeFontClass);
            document.documentElement.classList.remove('accessibility-font-large');
            document.documentElement.classList.add(activeFontClass);
            updateFontButtons();
        });
    }

    if (btnFontNormal) {
        btnFontNormal.addEventListener('click', () => {
            activeFontClass = '';
            localStorage.setItem('access-font-class', activeFontClass);
            document.documentElement.classList.remove('accessibility-font-small', 'accessibility-font-large');
            updateFontButtons();
        });
    }

    if (btnFontLarge) {
        btnFontLarge.addEventListener('click', () => {
            activeFontClass = 'accessibility-font-large';
            localStorage.setItem('access-font-class', activeFontClass);
            document.documentElement.classList.remove('accessibility-font-small');
            document.documentElement.classList.add(activeFontClass);
            updateFontButtons();
        });
    }

    // Color Theme event handlers
    if (btnThemeNormal) {
        btnThemeNormal.addEventListener('click', () => {
            activeThemeClass = '';
            localStorage.setItem('access-theme-class', activeThemeClass);
            document.documentElement.classList.remove('theme-high-contrast', 'theme-low-contrast');
            updateThemeButtons();
        });
    }

    if (btnThemeContrast) {
        btnThemeContrast.addEventListener('click', () => {
            activeThemeClass = 'theme-high-contrast';
            localStorage.setItem('access-theme-class', activeThemeClass);
            document.documentElement.classList.remove('theme-low-contrast');
            document.documentElement.classList.add(activeThemeClass);
            updateThemeButtons();
        });
    }

    if (btnThemeSoothing) {
        btnThemeSoothing.addEventListener('click', () => {
            activeThemeClass = 'theme-low-contrast';
            localStorage.setItem('access-theme-class', activeThemeClass);
            document.documentElement.classList.remove('theme-high-contrast');
            document.documentElement.classList.add(activeThemeClass);
            updateThemeButtons();
        });
    }

    // Easy Language event handler
    if (btnEasyLang) {
        btnEasyLang.addEventListener('click', () => {
            isEasyLangActive = !isEasyLangActive;
            localStorage.setItem('access-easy-lang-active', isEasyLangActive);
            
            if (isEasyLangActive) {
                document.documentElement.classList.add('easy-lang-active');
                setToggleState(btnEasyLang, true);
            } else {
                document.documentElement.classList.remove('easy-lang-active');
                setToggleState(btnEasyLang, false);
            }
        });
    }

    // TTS Voice Guide event handler
    if (btnTTS) {
        btnTTS.addEventListener('click', () => {
            isTTSActive = !isTTSActive;
            localStorage.setItem('access-tts-active', isTTSActive);
            
            if (isTTSActive) {
                setToggleState(btnTTS, true);
                enableTTS();
                speakText("음성 안내가 켜졌습니다. 마우스를 올리시거나 탭 키로 이동하시면 소리 내어 읽어 드립니다.");
            } else {
                setToggleState(btnTTS, false);
                disableTTS();
                if (window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                }
            }
        });
    }

    // 3. Text-to-Speech (TTS) Engine using SpeechSynthesis API
    function speakText(text) {
        if (!window.speechSynthesis) return;
        
        window.speechSynthesis.cancel();
        if (!text) return;

        // Clean out easy language parenthesized details for standard screen readers/narration
        let cleanText = text.replace(/\(쉬운 말: [^\)]+\)/g, '').trim();
        if (cleanText === '') return;

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'ko-KR';
        utterance.rate = 1.0;
        
        window.speechSynthesis.speak(utterance);
    }

    function handleTTSHover(e) {
        const element = e.currentTarget;
        element.classList.add('tts-hovered');

        let textToRead = "";
        if (element.tagName === 'IMG') {
            textToRead = element.getAttribute('alt') || "설명이 없는 이미지입니다.";
        } else {
            textToRead = element.innerText;
        }

        speakText(textToRead);
    }

    function handleTTSLeave(e) {
        e.currentTarget.classList.remove('tts-hovered');
    }

    let readableElements = [];

    function enableTTS() {
        if (!accessibilityToolbar) return;
        
        readableElements = Array.from(document.querySelectorAll(
            'h1, h2, h3, h4, h5, h6, p, li, button:not(.access-btn):not(.access-toggle-btn):not(.accessibility-float-btn), a:not(.logo):not(.arrow-down), img'
        )).filter(el => !accessibilityToolbar.contains(el) && !accessibilityFloatBtn.contains(el));

        readableElements.forEach(el => {
            el.addEventListener('mouseenter', handleTTSHover);
            el.addEventListener('mouseleave', handleTTSLeave);
            el.addEventListener('focus', handleTTSHover);
            el.addEventListener('blur', handleTTSLeave);
        });
    }

    function disableTTS() {
        readableElements.forEach(el => {
            el.classList.remove('tts-hovered');
            el.removeEventListener('mouseenter', handleTTSHover);
            el.removeEventListener('mouseleave', handleTTSLeave);
            el.removeEventListener('focus', handleTTSHover);
            el.removeEventListener('blur', handleTTSLeave);
        });
        readableElements = [];
    }

    // Initialize state
    initAccessibility();

});


