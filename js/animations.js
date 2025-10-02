// Advanced animations and visual effects

// GSAP-like animation utilities (lightweight implementation)
class AnimationEngine {
    constructor() {
        this.animations = new Map();
        this.rafId = null;
        this.isRunning = false;
    }
    
    animate(element, properties, options = {}) {
        const id = Math.random().toString(36).substr(2, 9);
        const animation = {
            element,
            properties,
            duration: options.duration || 1000,
            delay: options.delay || 0,
            easing: options.easing || 'easeOutCubic',
            onComplete: options.onComplete || null,
            startTime: null,
            startValues: {},
            targetValues: {}
        };
        
        // Store initial values
        Object.keys(properties).forEach(prop => {
            animation.startValues[prop] = this.getCurrentValue(element, prop);
            animation.targetValues[prop] = properties[prop];
        });
        
        this.animations.set(id, animation);
        
        if (!this.isRunning) {
            this.start();
        }
        
        return id;
    }
    
    getCurrentValue(element, property) {
        const style = window.getComputedStyle(element);
        switch (property) {
            case 'opacity':
                return parseFloat(style.opacity);
            case 'translateX':
            case 'translateY':
                const transform = style.transform;
                if (transform === 'none') return 0;
                const match = transform.match(/translate[XY]?\(([^)]+)\)/);
                return match ? parseFloat(match[1]) : 0;
            case 'scale':
                const scaleMatch = style.transform.match(/scale\(([^)]+)\)/);
                return scaleMatch ? parseFloat(scaleMatch[1]) : 1;
            case 'rotate':
                const rotateMatch = style.transform.match(/rotate\(([^)]+)deg\)/);
                return rotateMatch ? parseFloat(rotateMatch[1]) : 0;
            default:
                return parseFloat(style[property]) || 0;
        }
    }
    
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    easeOutElastic(t) {
        const c4 = (2 * Math.PI) / 3;
        return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }
    
    applyTransform(element, property, value) {
        const currentTransform = element.style.transform || '';
        const transformRegex = new RegExp(`${property}\\([^)]*\\)`, 'g');
        
        let newTransform;
        if (currentTransform.includes(property)) {
            newTransform = currentTransform.replace(transformRegex, `${property}(${value}${this.getUnit(property)})`);
        } else {
            newTransform = `${currentTransform} ${property}(${value}${this.getUnit(property)})`.trim();
        }
        
        element.style.transform = newTransform;
    }
    
    getUnit(property) {
        switch (property) {
            case 'translateX':
            case 'translateY':
                return 'px';
            case 'rotate':
                return 'deg';
            case 'scale':
                return '';
            default:
                return 'px';
        }
    }
    
    update(currentTime) {
        this.animations.forEach((animation, id) => {
            if (!animation.startTime) {
                if (currentTime >= animation.delay) {
                    animation.startTime = currentTime - animation.delay;
                }
                return;
            }
            
            const elapsed = currentTime - animation.startTime;
            const progress = Math.min(elapsed / animation.duration, 1);
            const easedProgress = this[animation.easing](progress);
            
            Object.keys(animation.properties).forEach(prop => {
                const startValue = animation.startValues[prop];
                const targetValue = animation.targetValues[prop];
                const currentValue = startValue + (targetValue - startValue) * easedProgress;
                
                if (['translateX', 'translateY', 'rotate', 'scale'].includes(prop)) {
                    this.applyTransform(animation.element, prop, currentValue);
                } else {
                    animation.element.style[prop] = currentValue + (prop === 'opacity' ? '' : 'px');
                }
            });
            
            if (progress >= 1) {
                if (animation.onComplete) {
                    animation.onComplete();
                }
                this.animations.delete(id);
            }
        });
        
        if (this.animations.size > 0) {
            this.rafId = requestAnimationFrame((time) => this.update(time));
        } else {
            this.isRunning = false;
        }
    }
    
    start() {
        this.isRunning = true;
        this.rafId = requestAnimationFrame((time) => this.update(time));
    }
    
    stop(id) {
        if (id) {
            this.animations.delete(id);
        } else {
            this.animations.clear();
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
            }
            this.isRunning = false;
        }
    }
}

// Initialize animation engine
const animator = new AnimationEngine();

// Particle system for background effects
class ParticleSystem {
    constructor(container, options = {}) {
        this.container = container;
        this.particles = [];
        this.options = {
            count: options.count || 50,
            speed: options.speed || 1,
            size: options.size || 2,
            color: options.color || '#00d4ff',
            ...options
        };
        
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.container.appendChild(this.canvas);
        
        this.resize();
        this.createParticles();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = this.container.offsetWidth;
        this.canvas.height = this.container.offsetHeight;
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '1';
    }
    
    createParticles() {
        for (let i = 0; i < this.options.count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * this.options.speed,
                vy: (Math.random() - 0.5) * this.options.speed,
                size: Math.random() * this.options.size + 1,
                opacity: Math.random() * 0.5 + 0.2
            });
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = this.options.color;
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fill();
        });
        
        // Draw connections
        this.drawConnections();
        
        requestAnimationFrame(() => this.animate());
    }
    
    drawConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = this.options.color;
                    this.ctx.globalAlpha = (100 - distance) / 100 * 0.2;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }
    }
}

// Text scramble effect
class TextScramble {
    constructor(element) {
        this.element = element;
        this.chars = '!<>-_\\/[]{}—=+*^?#________';
        this.update = this.update.bind(this);
    }
    
    setText(newText) {
        const oldText = this.element.innerText;
        const length = Math.max(oldText.length, newText.length);
        const promise = new Promise((resolve) => this.resolve = resolve);
        
        this.queue = [];
        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }
        
        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        
        return promise;
    }
    
    update() {
        let output = '';
        let complete = 0;
        
        for (let i = 0, n = this.queue.length; i < n; i++) {
            let { from, to, start, end, char } = this.queue[i];
            
            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.getRandomChar();
                    this.queue[i].char = char;
                }
                output += char;
            } else {
                output += from;
            }
        }
        
        this.element.innerHTML = output;
        
        if (complete === this.queue.length) {
            this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(this.update);
            this.frame++;
        }
    }
    
    getRandomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
}

// Advanced scroll animations
class ScrollAnimations {
    constructor() {
        this.elements = new Map();
        this.init();
    }
    
    init() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -10% 0px'
        });
        
        this.observeElements();
    }
    
    observeElements() {
        // Fade in animations
        document.querySelectorAll('[data-animate="fade-in"]').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            this.observer.observe(el);
        });
        
        // Slide in from left
        document.querySelectorAll('[data-animate="slide-in-left"]').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateX(-50px)';
            this.observer.observe(el);
        });
        
        // Slide in from right
        document.querySelectorAll('[data-animate="slide-in-right"]').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateX(50px)';
            this.observer.observe(el);
        });
        
        // Scale in
        document.querySelectorAll('[data-animate="scale-in"]').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'scale(0.8)';
            this.observer.observe(el);
        });
        
        // Rotate in
        document.querySelectorAll('[data-animate="rotate-in"]').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'rotate(-10deg) scale(0.9)';
            this.observer.observe(el);
        });
    }
    
    animateElement(element) {
        const animation = element.getAttribute('data-animate');
        const delay = parseInt(element.getAttribute('data-delay')) || 0;
        const duration = parseInt(element.getAttribute('data-duration')) || 800;
        
        setTimeout(() => {
            switch (animation) {
                case 'fade-in':
                    animator.animate(element, {
                        opacity: 1,
                        translateY: 0
                    }, {
                        duration,
                        easing: 'easeOutCubic'
                    });
                    break;
                    
                case 'slide-in-left':
                    animator.animate(element, {
                        opacity: 1,
                        translateX: 0
                    }, {
                        duration,
                        easing: 'easeOutCubic'
                    });
                    break;
                    
                case 'slide-in-right':
                    animator.animate(element, {
                        opacity: 1,
                        translateX: 0
                    }, {
                        duration,
                        easing: 'easeOutCubic'
                    });
                    break;
                    
                case 'scale-in':
                    animator.animate(element, {
                        opacity: 1,
                        scale: 1
                    }, {
                        duration,
                        easing: 'easeOutElastic'
                    });
                    break;
                    
                case 'rotate-in':
                    animator.animate(element, {
                        opacity: 1,
                        rotate: 0,
                        scale: 1
                    }, {
                        duration,
                        easing: 'easeOutElastic'
                    });
                    break;
            }
        }, delay);
        
        this.observer.unobserve(element);
    }
}

// Magnetic buttons effect
class MagneticEffect {
    constructor() {
        this.init();
    }
    
    init() {
        document.querySelectorAll('.btn, .portfolio-item, .skill-item').forEach(element => {
            element.addEventListener('mousemove', this.handleMouseMove.bind(this));
            element.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
        });
    }
    
    handleMouseMove(e) {
        const element = e.currentTarget;
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        const moveX = x * 0.1;
        const moveY = y * 0.1;
        
        element.style.transform = `translate(${moveX}px, ${moveY}px)`;
    }
    
    handleMouseLeave(e) {
        const element = e.currentTarget;
        element.style.transform = 'translate(0, 0)';
    }
}

// Cursor trail effect
class CursorTrail {
    constructor() {
        this.dots = [];
        this.mouse = { x: 0, y: 0 };
        this.init();
    }
    
    init() {
        // Create trail dots
        for (let i = 0; i < 15; i++) {
            const dot = document.createElement('div');
            dot.className = 'cursor-dot';
            dot.style.cssText = `
                position: fixed;
                width: 6px;
                height: 6px;
                background: #00d4ff;
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                opacity: ${1 - i * 0.1};
                transform: scale(${1 - i * 0.05});
                transition: opacity 0.3s ease;
            `;
            document.body.appendChild(dot);
            this.dots.push({
                element: dot,
                x: 0,
                y: 0
            });
        }
        
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        document.addEventListener('mouseenter', () => {
            this.dots.forEach(dot => {
                dot.element.style.opacity = dot.element.style.opacity;
            });
        });
        
        document.addEventListener('mouseleave', () => {
            this.dots.forEach(dot => {
                dot.element.style.opacity = '0';
            });
        });
        
        this.animate();
    }
    
    animate() {
        let previousDot = this.mouse;
        
        this.dots.forEach((dot, index) => {
            dot.x += (previousDot.x - dot.x) * 0.3;
            dot.y += (previousDot.y - dot.y) * 0.3;
            
            dot.element.style.left = dot.x + 'px';
            dot.element.style.top = dot.y + 'px';
            
            previousDot = dot;
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize advanced animations
document.addEventListener('DOMContentLoaded', function() {
    // Initialize scroll animations
    new ScrollAnimations();
    
    // Initialize magnetic effect
    new MagneticEffect();
    
    // Initialize cursor trail (only on non-touch devices)
    if (!('ontouchstart' in window)) {
        new CursorTrail();
    }
    
    // Initialize particle system for hero section
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        new ParticleSystem(heroSection, {
            count: 30,
            speed: 0.6,
            size: 2,
            color: '#00d4ff'
        });
    }
    
    // Initialize particle system for skills section
    const skillsSection = document.querySelector('.skills');
    if (skillsSection) {
        new ParticleSystem(skillsSection, {
            count: 25,
            speed: 0.6,
            size: 1.5,
            color: '#7b68ee'
        });
    }
    
    // Text scramble effect for hero title
    const heroTitle = document.querySelector('.glitch');
    if (heroTitle) {
        const scramble = new TextScramble(heroTitle);
        const phrases = [
            heroTitle.textContent,
            'DEVELOPER',
            'DESIGNER',
            'CREATOR',
            heroTitle.textContent
        ];
        
        let counter = 0;
        const next = () => {
            scramble.setText(phrases[counter]).then(() => {
                setTimeout(next, 3000);
            });
            counter = (counter + 1) % phrases.length;
        };
        
        setTimeout(next, 2000);
    }
    
    // Staggered animation for portfolio items
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    portfolioItems.forEach((item, index) => {
        item.setAttribute('data-animate', 'fade-in');
        item.setAttribute('data-delay', index * 100);
    });
    
    // Staggered animation for skill items
    const skillItems = document.querySelectorAll('.skill-item');
    skillItems.forEach((item, index) => {
        item.setAttribute('data-animate', 'scale-in');
        item.setAttribute('data-delay', index * 150);
    });
    
    // Enhanced hover effects for portfolio items
    portfolioItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            const overlay = this.querySelector('.portfolio-overlay');
            if (overlay) {
                animator.animate(overlay, {
                    opacity: 1
                }, {
                    duration: 300,
                    easing: 'easeOutCubic'
                });
            }
        });
        
        item.addEventListener('mouseleave', function() {
            const overlay = this.querySelector('.portfolio-overlay');
            if (overlay) {
                animator.animate(overlay, {
                    opacity: 0
                }, {
                    duration: 300,
                    easing: 'easeOutCubic'
                });
            }
        });
    });
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AnimationEngine,
        ParticleSystem,
        TextScramble,
        ScrollAnimations,
        MagneticEffect,
        CursorTrail
    };
}
