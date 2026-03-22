/**
 * Gamification System for GFG RIT
 * Handles points, levels, badges, and visual notifications
 */

const Gamification = {
    points: parseInt(localStorage.getItem('gfg_points')) || 0,
    level: localStorage.getItem('gfg_level') || 'Beginner',
    badges: JSON.parse(localStorage.getItem('gfg_badges')) || [],

    // Badge definitions
    badgeDefs: [
        { name: 'DSA Starter', icon: '🌱', desc: 'Solved 10 problems', threshold: 'auto' },
        { name: 'Problem Solver', icon: '🧩', desc: 'Solved 50 problems', threshold: 'auto' },
        { name: 'Contest Warrior', icon: '⚔️', desc: 'Participated in 3 contests', threshold: 'auto' },
        { name: 'Event Champion', icon: '🏅', desc: 'Attended 5+ events', threshold: 'auto' },
        { name: 'Streak Master', icon: '🔥', desc: '7-day coding streak', threshold: 'auto' },
        { name: 'Mentor', icon: '🎓', desc: 'Helped 10+ peers', threshold: 'auto' },
    ],

    init() {
        this.updateUI();
        this.updateStreak();
    },

    addPoints(amount, reason) {
        this.points += amount;
        localStorage.setItem('gfg_points', this.points);
        this.checkLevel();
        this.showPopup(`+${amount} Points!`, reason, 'fa-bolt');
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
            this.showPopup(`🎉 Level Up: ${this.level}!`, 'You are climbing the ranks.', 'fa-star');
        }
    },

    addBadge(badgeName) {
        if (!this.badges.includes(badgeName)) {
            this.badges.push(badgeName);
            localStorage.setItem('gfg_badges', JSON.stringify(this.badges));

            const def = this.badgeDefs.find(b => b.name === badgeName);
            const icon = def ? def.icon : '🏆';
            this.showPopup(`New Badge: ${icon} ${badgeName}!`, 'Check your dashboard to see your collection.', 'fa-award');
        }
    },

    updateStreak() {
        const today = new Date().toDateString();
        const lastActive = localStorage.getItem('gfg_last_active');
        let streak = parseInt(localStorage.getItem('gfg_streak')) || 0;

        if (lastActive !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (lastActive === yesterday) {
                streak++;
            } else if (lastActive) {
                streak = 1; // Reset streak
            } else {
                streak = 1;
            }
            localStorage.setItem('gfg_streak', streak);
            localStorage.setItem('gfg_last_active', today);

            // Award streak badge at 7 days
            if (streak >= 7) this.addBadge('Streak Master');
        }
    },

    showPopup(title, message, iconClass = 'fa-bolt') {
        const popup = document.createElement('div');
        popup.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: rgba(13, 17, 23, 0.95);
            border: 1px solid rgba(47, 141, 70, 0.5);
            border-radius: 14px;
            padding: 1.2rem 1.5rem;
            display: flex;
            align-items: center;
            gap: 1rem;
            box-shadow: 0 10px 40px rgba(0,0,0,0.6), 0 0 20px rgba(47,141,70,0.15);
            z-index: 10000;
            animation: slideInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            min-width: 260px;
            backdrop-filter: blur(10px);
        `;

        popup.innerHTML = `
            <div style="width: 42px; height: 42px; background: rgba(47, 141, 70, 0.12); border-radius: 50%; color: #2f8d46; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; flex-shrink: 0;">
                <i class="fa-solid ${iconClass}"></i>
            </div>
            <div>
                <strong style="display:block; color: #f0f6fc; font-size: 0.95rem;">${title}</strong>
                <span style="font-size: 0.78rem; color: #8b949e;">${message}</span>
            </div>`;

        document.body.appendChild(popup);

        // Inject animation keyframes once
        if (!document.getElementById('gamification-styles')) {
            const style = document.createElement('style');
            style.id = 'gamification-styles';
            style.innerHTML = `
                @keyframes slideInUp {
                    from { transform: translateY(100px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }

        // Fade out after 4 seconds
        setTimeout(() => {
            popup.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            popup.style.opacity = '0';
            popup.style.transform = 'translateY(20px)';
            setTimeout(() => popup.remove(), 400);
        }, 4000);
    },

    updateUI() {
        // Update points/level displays if elements exist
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
