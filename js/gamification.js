/**
 * Gamification System for GFG RIT
 * Handles points, levels, and badges
 */

const Gamification = {
    points: parseInt(localStorage.getItem('gfg_points')) || 0,
    level: localStorage.getItem('gfg_level') || 'Beginner',
    badges: JSON.parse(localStorage.getItem('gfg_badges')) || [],

    init() {
        this.updateUI();
        console.log('Gamification initialized with', this.points, 'points');
    },

    addPoints(amount, reason) {
        this.points += amount;
        localStorage.setItem('gfg_points', this.points);
        this.checkLevel();
        this.showPopup(`+${amount} Points!`, reason);
        this.updateUI();
        
        // Trigger event for other components
        window.dispatchEvent(new CustomEvent('pointsUpdated', { detail: { points: this.points, reason } }));
    },

    checkLevel() {
        let newLevel = 'Beginner';
        if (this.points >= 2000) newLevel = 'Pro';
        else if (this.points >= 1000) newLevel = 'Advanced';
        else if (this.points >= 500) newLevel = 'Intermediate';

        if (newLevel !== this.level) {
            this.level = newLevel;
            localStorage.setItem('gfg_level', this.level);
            this.showPopup(`Level Up: ${this.level}!`, 'You are climbing the ranks.');
        }
    },

    addBadge(badgeName, icon) {
        if (!this.badges.includes(badgeName)) {
            this.badges.push(badgeName);
            localStorage.setItem('gfg_badges', JSON.stringify(this.badges));
            this.showPopup(`New Badge: ${badgeName}!`, 'Check your dashboard to see your collection.');
        }
    },

    showPopup(title, message) {
        const popup = document.createElement('div');
        popup.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: var(--clr-bg-card);
            border: 1px solid var(--clr-primary);
            border-radius: 12px;
            padding: 1.2rem;
            display: flex;
            align-items: center;
            gap: 1rem;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            z-index: 10000;
            animation: slideInUp 0.5s ease forwards, fadeOut 0.5s ease 4s forwards;
            min-width: 250px;
        `;

        popup.innerHTML = `
            <div style="width: 40px; height: 40px; background: rgba(47, 141, 70, 0.1); border-radius: 50%; color: var(--clr-primary); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
                <i class="fa-solid fa-bolt"></i>
            </div>
            <div>
                <strong style="display:block; color: var(--clr-text-heading); font-size: 1rem;">${title}</strong>
                <span style="font-size: 0.8rem; color: var(--clr-text-muted);">${message}</span>
            </div>
        `;

        document.body.appendChild(popup);
        
        // Keyframes if not in CSS
        if (!document.getElementById('gamification-styles')) {
            const style = document.createElement('style');
            style.id = 'gamification-styles';
            style.innerHTML = `
                @keyframes slideInUp {
                    from { transform: translateY(100px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                @keyframes fadeOut {
                    from { opacity: 1; }
                    to { opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => popup.remove(), 5000);
    },

    updateUI() {
        // Update points/level in navbar or dashboard if elements exist
        const pointsEl = document.getElementById('global-points-display');
        if (pointsEl) pointsEl.textContent = this.points;
        
        const levelEl = document.getElementById('global-level-display');
        if (levelEl) levelEl.textContent = this.level;
    }
};

// Auto-init
document.addEventListener('DOMContentLoaded', () => Gamification.init());

// Hook into existing events
window.addEventListener('userRegistered', () => Gamification.addPoints(50, 'New Membership'));
window.addEventListener('eventAttended', () => Gamification.addPoints(100, 'Event Participation'));
