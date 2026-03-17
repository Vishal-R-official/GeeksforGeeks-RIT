/**
 * GFG Premium Particle System
 * A lightweight, high-performance canvas particle system for section backgrounds.
 */

class ParticleSystem {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.options = {
            count: options.count || 40,
            speed: options.speed || 0.4,
            size: options.size || 2,
            color: options.color || '#2f8d46', // GFG Green
            connectionColor: options.connectionColor || 'rgba(47, 141, 70, 0.1)',
            connectParticles: options.connectParticles !== undefined ? options.connectParticles : true,
            ...options
        };

        this.init();
        this.animate();
        window.addEventListener('resize', () => this.resize());
    }

    init() {
        this.resize();
        this.particles = [];
        for (let i = 0; i < this.options.count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * this.options.speed,
                vy: (Math.random() - 0.5) * this.options.speed,
                size: Math.random() * this.options.size + 1
            });
        }
    }

    resize() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.offsetWidth;
        this.canvas.height = container.offsetHeight;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = this.options.color;
        
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            
            // Move
            p.x += p.vx;
            p.y += p.vy;

            // Bounce
            if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;

            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw connections
            if (this.options.connectParticles) {
                for (let j = i + 1; j < this.particles.length; j++) {
                    const p2 = this.particles[j];
                    const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (dist < 150) {
                        this.ctx.strokeStyle = this.options.connectionColor;
                        this.ctx.lineWidth = 0.5;
                        this.ctx.beginPath();
                        this.ctx.moveTo(p.x, p.y);
                        this.ctx.lineTo(p2.x, p2.y);
                        this.ctx.stroke();
                    }
                }
            }
        }
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
    // Hero Particles
    const heroInner = document.querySelector('.hero-section');
    if (heroInner) {
        const canvas = document.createElement('canvas');
        canvas.id = 'hero-particles';
        canvas.className = 'section-particles';
        heroInner.prepend(canvas);
        new ParticleSystem('hero-particles', { count: 50, color: 'rgba(47, 141, 70, 0.3)', connectionColor: 'rgba(47, 141, 70, 0.05)' });
    }

    // Activity Feed Particles
    const feed = document.getElementById('activity-feed');
    if (feed) {
        const canvas = document.createElement('canvas');
        canvas.id = 'feed-particles';
        canvas.className = 'section-particles';
        feed.prepend(canvas);
        new ParticleSystem('feed-particles', { count: 30, color: 'rgba(0, 170, 255, 0.2)', connectionColor: 'rgba(0, 170, 255, 0.03)' });
    }
});
