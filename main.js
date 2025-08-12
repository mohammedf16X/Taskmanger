// Main JavaScript file for TaskFlow Pro
// Integrates Locomotive Scroll with GSAP and Three.js

class TaskFlowApp {
    constructor() {
        this.locomotiveScroll = null;
        this.isLoaded = false;
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initApp());
        } else {
            this.initApp();
        }
    }

    initApp() {
        this.showLoadingScreen();
        
        // Initialize components in sequence
        setTimeout(() => {
            this.initLocomotiveScroll();
            this.initScrollTrigger();
            this.bindGlobalEvents();
            this.hideLoadingScreen();
            this.isLoaded = true;
        }, 1000);
    }

    showLoadingScreen() {
        const loadingScreen = document.createElement('div');
        loadingScreen.id = 'loading-screen';
        loadingScreen.innerHTML = `
            <div class="loading-container">
                <div class="loading-logo">
                    <div class="logo-icon">T</div>
                    <h2>TaskFlow Pro</h2>
                </div>
                <div class="loading-spinner">
                    <div class="spinner-ring"></div>
                    <div class="spinner-ring"></div>
                    <div class="spinner-ring"></div>
                </div>
                <p class="loading-text">جاري التحميل...</p>
            </div>
        `;
        
        loadingScreen.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #0F0F23 0%, #1a1a2e 50%, #16213e 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            color: white;
            font-family: 'Inter', sans-serif;
        `;

        const style = document.createElement('style');
        style.textContent = `
            .loading-container {
                text-align: center;
                animation: fadeInUp 1s ease-out;
            }
            
            .loading-logo {
                margin-bottom: 2rem;
            }
            
            .logo-icon {
                width: 80px;
                height: 80px;
                background: linear-gradient(45deg, #6366f1, #f59e0b);
                border-radius: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 2rem;
                font-weight: bold;
                margin: 0 auto 1rem;
                animation: pulse 2s ease-in-out infinite;
            }
            
            .loading-logo h2 {
                font-size: 2rem;
                font-weight: 700;
                margin: 0;
                background: linear-gradient(45deg, #6366f1, #f59e0b);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }
            
            .loading-spinner {
                position: relative;
                width: 60px;
                height: 60px;
                margin: 2rem auto;
            }
            
            .spinner-ring {
                position: absolute;
                width: 100%;
                height: 100%;
                border: 3px solid transparent;
                border-top: 3px solid #6366f1;
                border-radius: 50%;
                animation: spin 1.5s linear infinite;
            }
            
            .spinner-ring:nth-child(2) {
                width: 80%;
                height: 80%;
                top: 10%;
                left: 10%;
                border-top-color: #f59e0b;
                animation-duration: 2s;
                animation-direction: reverse;
            }
            
            .spinner-ring:nth-child(3) {
                width: 60%;
                height: 60%;
                top: 20%;
                left: 20%;
                border-top-color: #10b981;
                animation-duration: 1s;
            }
            
            .loading-text {
                font-size: 1.1rem;
                color: #9ca3af;
                margin: 1rem 0 0;
                animation: pulse 2s ease-in-out infinite;
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
            
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(loadingScreen);
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            gsap.to(loadingScreen, {
                opacity: 0,
                duration: 0.8,
                ease: "power2.inOut",
                onComplete: () => {
                    loadingScreen.remove();
                }
            });
        }
    }

    initLocomotiveScroll() {
        // Initialize Locomotive Scroll
        this.locomotiveScroll = new LocomotiveScroll({
            el: document.querySelector('[data-scroll-container]'),
            smooth: true,
            multiplier: 1,
            class: 'is-revealed',
            scrollbarClass: 'c-scrollbar',
            scrollingClass: 'has-scroll-scrolling',
            draggingClass: 'has-scroll-dragging',
            smoothClass: 'has-scroll-smooth',
            initClass: 'has-scroll-init',
            getSpeed: true,
            getDirection: true,
            scrollFromAnywhere: false,
            smartphone: {
                smooth: true,
                breakpoint: 767
            },
            tablet: {
                smooth: true,
                breakpoint: 1024
            },
            reloadOnContextChange: true
        });

        // Update ScrollTrigger when Locomotive Scroll updates
        this.locomotiveScroll.on('scroll', ScrollTrigger.update);

        // Refresh ScrollTrigger and Locomotive Scroll on window resize
        ScrollTrigger.addEventListener('refresh', () => this.locomotiveScroll.update());
        ScrollTrigger.refresh();
    }

    initScrollTrigger() {
        // Configure ScrollTrigger to work with Locomotive Scroll
        ScrollTrigger.scrollerProxy('[data-scroll-container]', {
            scrollTop(value) {
                return arguments.length ? 
                    this.locomotiveScroll.scrollTo(value, 0, 0) : 
                    this.locomotiveScroll.scroll.instance.scroll.y;
            }.bind(this),
            getBoundingClientRect() {
                return {
                    top: 0,
                    left: 0,
                    width: window.innerWidth,
                    height: window.innerHeight
                };
            },
            pinType: document.querySelector('[data-scroll-container]').style.transform ? 'transform' : 'fixed'
        });

        // Custom scroll-triggered animations
        this.initCustomScrollAnimations();
    }

    initCustomScrollAnimations() {
        // Hero section parallax
        gsap.to('.hero-background', {
            yPercent: -50,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top bottom',
                end: 'bottom top',
                scroller: '[data-scroll-container]',
                scrub: true
            }
        });

        // Section reveals
        gsap.utils.toArray('[data-scroll]').forEach(element => {
            gsap.from(element, {
                y: 100,
                opacity: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 80%',
                    scroller: '[data-scroll-container]',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Progress indicator
        this.createProgressIndicator();

        // Scroll-based Three.js interactions
        this.initScrollThreeJSInteractions();
    }

    createProgressIndicator() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #6366f1, #f59e0b);
            z-index: 1000;
            transition: width 0.1s ease;
        `;
        document.body.appendChild(progressBar);

        this.locomotiveScroll.on('scroll', (instance) => {
            const progress = instance.scroll.y / (instance.limit.y || 1);
            progressBar.style.width = `${Math.min(progress * 100, 100)}%`;
        });
    }

    initScrollThreeJSInteractions() {
        if (window.threeBackground) {
            this.locomotiveScroll.on('scroll', (instance) => {
                const progress = instance.scroll.y / (instance.limit.y || 1);
                
                // Change Three.js scene mood based on scroll position
                if (progress < 0.25) {
                    window.threeBackground.setSceneMood('focused');
                } else if (progress < 0.5) {
                    window.threeBackground.setSceneMood('productive');
                } else if (progress < 0.75) {
                    window.threeBackground.setSceneMood('creative');
                } else {
                    window.threeBackground.setSceneMood('relaxed');
                }
            });
        }
    }

    bindGlobalEvents() {
        // Smooth scroll for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target && this.locomotiveScroll) {
                    this.locomotiveScroll.scrollTo(target, {
                        duration: 1500,
                        easing: [0.25, 0.0, 0.35, 1.0]
                    });
                }
            });
        });

        // Window resize handler
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Keyboard shortcuts
        this.initKeyboardShortcuts();

        // Performance monitoring
        this.initPerformanceMonitoring();

        // Accessibility enhancements
        this.initAccessibilityFeatures();
    }

    handleResize() {
        // Debounce resize events
        clearTimeout(this.resizeTimeout);
        this.resizeTimeout = setTimeout(() => {
            if (this.locomotiveScroll) {
                this.locomotiveScroll.update();
            }
            ScrollTrigger.refresh();
        }, 250);
    }

    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Escape key - scroll to top
            if (e.key === 'Escape') {
                if (this.locomotiveScroll) {
                    this.locomotiveScroll.scrollTo('top', {
                        duration: 1000,
                        easing: [0.25, 0.0, 0.35, 1.0]
                    });
                }
            }

            // Space key - scroll down one viewport
            if (e.key === ' ' && !e.target.matches('input, textarea')) {
                e.preventDefault();
                if (this.locomotiveScroll) {
                    const currentScroll = this.locomotiveScroll.scroll.instance.scroll.y;
                    const viewportHeight = window.innerHeight;
                    this.locomotiveScroll.scrollTo(currentScroll + viewportHeight, {
                        duration: 800,
                        easing: [0.25, 0.0, 0.35, 1.0]
                    });
                }
            }

            // Arrow keys for navigation
            if (e.key === 'ArrowDown' && e.ctrlKey) {
                e.preventDefault();
                this.scrollToNextSection();
            }

            if (e.key === 'ArrowUp' && e.ctrlKey) {
                e.preventDefault();
                this.scrollToPreviousSection();
            }
        });
    }

    scrollToNextSection() {
        const sections = document.querySelectorAll('section');
        const currentScroll = this.locomotiveScroll.scroll.instance.scroll.y;
        
        for (let section of sections) {
            const sectionTop = section.offsetTop;
            if (sectionTop > currentScroll + 100) {
                this.locomotiveScroll.scrollTo(section, {
                    duration: 1000,
                    easing: [0.25, 0.0, 0.35, 1.0]
                });
                break;
            }
        }
    }

    scrollToPreviousSection() {
        const sections = Array.from(document.querySelectorAll('section')).reverse();
        const currentScroll = this.locomotiveScroll.scroll.instance.scroll.y;
        
        for (let section of sections) {
            const sectionTop = section.offsetTop;
            if (sectionTop < currentScroll - 100) {
                this.locomotiveScroll.scrollTo(section, {
                    duration: 1000,
                    easing: [0.25, 0.0, 0.35, 1.0]
                });
                break;
            }
        }
    }

    initPerformanceMonitoring() {
        // Monitor FPS
        let lastTime = performance.now();
        let frameCount = 0;
        let fps = 0;

        const measureFPS = (currentTime) => {
            frameCount++;
            if (currentTime >= lastTime + 1000) {
                fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                frameCount = 0;
                lastTime = currentTime;
                
                // Adjust quality based on performance
                if (fps < 30 && window.threeBackground) {
                    // Reduce Three.js quality for better performance
                    console.log('Low FPS detected, reducing visual quality');
                }
            }
            requestAnimationFrame(measureFPS);
        };

        requestAnimationFrame(measureFPS);
    }

    initAccessibilityFeatures() {
        // Reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            // Disable smooth scrolling and reduce animations
            if (this.locomotiveScroll) {
                this.locomotiveScroll.destroy();
                this.locomotiveScroll = null;
            }
            
            // Reduce GSAP animations
            gsap.globalTimeline.timeScale(0.5);
            
            console.log('Reduced motion mode enabled');
        }

        // Focus management
        this.initFocusManagement();

        // High contrast mode detection
        const prefersHighContrast = window.matchMedia('(prefers-contrast: high)');
        if (prefersHighContrast.matches) {
            document.body.classList.add('high-contrast');
        }
    }

    initFocusManagement() {
        // Skip to main content link
        const skipLink = document.createElement('a');
        skipLink.href = '#dashboard';
        skipLink.textContent = 'تخطي إلى المحتوى الرئيسي';
        skipLink.className = 'skip-link';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: #6366f1;
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 1000;
            transition: top 0.3s;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);

        // Focus trap for modals
        this.initFocusTrap();
    }

    initFocusTrap() {
        const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                const modal = document.querySelector('.modal.active');
                if (modal) {
                    const focusable = modal.querySelectorAll(focusableElements);
                    const firstFocusable = focusable[0];
                    const lastFocusable = focusable[focusable.length - 1];
                    
                    if (e.shiftKey) {
                        if (document.activeElement === firstFocusable) {
                            lastFocusable.focus();
                            e.preventDefault();
                        }
                    } else {
                        if (document.activeElement === lastFocusable) {
                            firstFocusable.focus();
                            e.preventDefault();
                        }
                    }
                }
            }
        });
    }

    // Public methods for external use
    scrollTo(target, options = {}) {
        if (this.locomotiveScroll) {
            this.locomotiveScroll.scrollTo(target, {
                duration: 1000,
                easing: [0.25, 0.0, 0.35, 1.0],
                ...options
            });
        }
    }

    update() {
        if (this.locomotiveScroll) {
            this.locomotiveScroll.update();
        }
        ScrollTrigger.refresh();
    }

    destroy() {
        if (this.locomotiveScroll) {
            this.locomotiveScroll.destroy();
        }
        ScrollTrigger.killAll();
        
        if (window.threeBackground) {
            window.threeBackground.dispose();
        }
    }

    // Method to handle task interactions with scroll effects
    onTaskComplete(taskElement) {
        // Add completion effect to Three.js scene
        if (window.threeBackground) {
            const rect = taskElement.getBoundingClientRect();
            const position = new THREE.Vector3(
                (rect.left / window.innerWidth) * 2 - 1,
                -(rect.top / window.innerHeight) * 2 + 1,
                0
            );
            window.threeBackground.addTaskCompletionEffect(position);
        }

        // Smooth scroll to show the completed task
        if (this.locomotiveScroll) {
            this.locomotiveScroll.scrollTo(taskElement, {
                duration: 800,
                easing: [0.25, 0.0, 0.35, 1.0],
                offset: -100
            });
        }
    }
}

// Initialize the main application
window.taskFlowApp = new TaskFlowApp();

// Export for external use
window.TaskFlowApp = TaskFlowApp;

