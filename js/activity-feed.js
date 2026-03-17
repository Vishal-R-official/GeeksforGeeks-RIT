/**
 * Live Activity Feed
 * Fetches recent registrations from MongoDB via the backend API
 * and displays them as a real-time animated feed on the homepage.
 */
const API_BASE = 'http://localhost:3000';

function timeAgo(dateStr) {
    const diff = (Date.now() - new Date(dateStr)) / 1000;
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

function getInitials(name) {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) : '?';
}

async function loadActivityFeed() {
    const list = document.getElementById('activity-list');
    const totalMembers = document.getElementById('total-members');
    const totalMessages = document.getElementById('total-messages');
    if (!list) return;

    try {
        const [regRes, conRes] = await Promise.all([
            fetch(`${API_BASE}/api/activity/registrations`),
            fetch(`${API_BASE}/api/activity/contacts`)
        ]);

        const regData = await regRes.json();
        const conData = await conRes.json();

        const registrations = regData.data || [];
        const contacts = conData.data || [];

        // Update stat counts
        if (totalMembers) totalMembers.textContent = regData.total || registrations.length;
        if (totalMessages) totalMessages.textContent = conData.total || contacts.length;

        // Merge all items and deduplicate by email (keep newest per email)
        const combined = [
            ...registrations.map(r => ({ type: 'joined', name: r.fullName, email: r.email, date: r.registeredAt })),
            ...contacts.map(c => ({ type: 'messaged', name: c.name, email: c.email, date: c.submittedAt }))
        ].sort((a, b) => new Date(b.date) - new Date(a.date));

        // Deduplicate: keep only the most recent entry per email
        const seen = new Set();
        const allItems = combined.filter(item => {
            if (seen.has(item.email)) return false;
            seen.add(item.email);
            return true;
        }).slice(0, 10);

        if (allItems.length === 0) {
            list.innerHTML = `
                <div class="activity-item">
                    <div class="activity-avatar">GFG</div>
                    <div class="activity-text"><strong>No activity yet</strong><span>Register now to be the first!</span></div>
                </div>`;
            return;
        }

        list.innerHTML = allItems.map(item => `
            <div class="activity-item">
                <div class="activity-avatar">${getInitials(item.name)}</div>
                <div class="activity-text">
                    <strong>${item.name}</strong>
                    <span>${item.type === 'joined' ? '🎉 Joined the GFG Club' : '💬 Sent us a message'}</span>
                </div>
                <div class="activity-time">${timeAgo(item.date)}</div>
            </div>
        `).join('');
    } catch (err) {
        if (list) list.innerHTML = `
            <div class="activity-item">
                <div class="activity-avatar">⚡</div>
                <div class="activity-text"><strong>Server offline</strong><span>Start the Node.js server to see live activity</span></div>
            </div>`;
    }
}

// Load on page ready and refresh every 30 seconds
document.addEventListener('DOMContentLoaded', () => {
    loadActivityFeed();
    setInterval(loadActivityFeed, 30000);
});
