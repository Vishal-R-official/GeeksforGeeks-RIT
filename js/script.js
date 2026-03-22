document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = hamburger.querySelector('i');
        if(navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.querySelector('i').classList.remove('fa-times');
            hamburger.querySelector('i').classList.add('fa-bars');
        });
    });

    // 2. Sticky Navbar on Scroll
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Scroll-triggered fade-in animations
    const revealElements = document.querySelectorAll('section, .card, .stat-card-premium, .chart-card, .resource-card, .event-card, .panel, .week-card, .team-card-post, .generator-card, .analyzer-card, .cta-section');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealElements.forEach(el => {
        el.classList.add('fade-in-up');
        revealObserver.observe(el);
    });

    // 3. Counter Animation for Stats
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // The lower the slower

    const animateCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 15);
                } else {
                    counter.innerText = target + "+";
                }
            };
            updateCount();
        });
    };

    // Intersection Observer to trigger counter animation when in view
    const statsSection = document.querySelector('.stats-container');
    if(statsSection) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if(entry.isIntersecting) {
                    animateCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(statsSection);
    }

    // 4. Tabs Functionality for Events
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes
            tabBtns.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked button
            btn.classList.add('active');
            
            // Show corresponding content
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // 5. Chatbot Widget Toggle and Logic
    const chatbotTrigger = document.getElementById('chatbot-trigger');
    const chatbotWidget = document.getElementById('chatbot-widget');
    const closeChat = document.querySelector('.close-chat');
    const chatInput = document.getElementById('chatbot-input-field');
    const chatSendBtn = document.getElementById('chatbot-send-btn');
    const chatBody = document.querySelector('.chatbot-body');

    if (chatbotTrigger && chatbotWidget) {
        chatbotTrigger.addEventListener('click', () => {
            chatbotWidget.style.display = 'flex';
            chatbotTrigger.style.display = 'none';
            setTimeout(() => chatbotWidget.classList.add('active'), 10);
            chatInput.focus();
        });

        closeChat.addEventListener('click', () => {
            chatbotWidget.classList.remove('active');
            setTimeout(() => {
                chatbotWidget.style.display = 'none';
                chatbotTrigger.style.display = 'flex';
            }, 300);
        });

        // Chatbot logic
        const responses = {
            'hello': 'Hi there! How can I help you with your coding journey today?',
            'hi': 'Hello! Welcome to GFG RIT. What are you looking for?',
            'event': 'We have several exciting events! Check out our "Events" page. Our next big one is the DSA Sprint. Would you like a link?',
            'register': 'You can register for the club or specific events by clicking "Join Us" at the top, or visiting the Events page.',
            'dsa': 'DSA is crucial! I recommend starting with our curated resources on the Resources page under the "Intermediate" tier.',
            'hackathon': 'Hackathons are a great way to build your skills. Check the Community page to find a team for the upcoming CodeRIT 2.0 hackathon.',
            'resource': 'We have a comprehensive list of learning resources for all levels. Visit the Resources section to build your roadmap!',
            'contact': 'You can reach us at gfgrub@rit.edu or through the Contact page.',
            'default': 'I am still learning, but you might find what you need in our Resources or Community sections. Is there a specific topic you are interested in?'
        };

        function addMessage(text, sender) {
            const msgDiv = document.createElement('div');
            msgDiv.classList.add('chat-message', sender);
            
            // Add custom styling for user vs bot messages dynamically
            if (sender === 'user') {
                msgDiv.style.backgroundColor = 'var(--clr-primary)';
                msgDiv.style.color = 'white';
                msgDiv.style.marginLeft = 'auto';
                msgDiv.style.marginRight = '0';
                msgDiv.style.borderBottomRightRadius = '0';
            } else {
                msgDiv.style.backgroundColor = 'var(--clr-bg-surface)';
                msgDiv.style.color = 'var(--clr-text-main)';
                msgDiv.style.marginRight = 'auto';
                msgDiv.style.marginLeft = '0';
                msgDiv.style.borderBottomLeftRadius = '0';
            }
            
            msgDiv.textContent = text;
            chatBody.appendChild(msgDiv);
            chatBody.scrollTop = chatBody.scrollHeight;
        }

        function handleChat() {
            const text = chatInput.value.trim();
            if (!text) return;
            
            addMessage(text, 'user');
            chatInput.value = '';

            // Typing indicator
            const typingDiv = document.createElement('div');
            typingDiv.classList.add('chat-message', 'bot');
            typingDiv.innerHTML = '<i class="fa-solid fa-ellipsis fa-fade"></i>';
            typingDiv.style.backgroundColor = 'var(--clr-bg-surface)';
            typingDiv.style.maxWidth = '50px';
            chatBody.appendChild(typingDiv);
            chatBody.scrollTop = chatBody.scrollHeight;

            // Generate response after a short delay
            setTimeout(() => {
                chatBody.removeChild(typingDiv);
                
                const lowerText = text.toLowerCase();
                let reply = responses.default;
                
                for (let key in responses) {
                    if (key !== 'default' && lowerText.includes(key)) {
                        reply = responses[key];
                        break;
                    }
                }
                
                addMessage(reply, 'bot');
            }, 800);
        }

        chatSendBtn.addEventListener('click', handleChat);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleChat();
        });
    }
});

// 6. Global Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Fix scrolling issue by removing inline style completely instead of setting to 'auto'
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// 7. Form Submissions to Backend
document.addEventListener('DOMContentLoaded', () => {
    // Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('contact-submit-btn');
            const feedback = document.getElementById('contact-feedback');
            
            const name = document.getElementById('contact-name').value;
            const email = document.getElementById('contact-email').value;
            const message = document.getElementById('contact-message').value;

            btn.innerText = 'Sending...';
            btn.disabled = true;

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });
                
                const result = await response.json();
                feedback.style.display = 'block';
                
                if (response.ok) {
                    feedback.style.color = '#38bdf8'; // Success color
                    feedback.innerText = result.message;
                    contactForm.reset();
                } else {
                    feedback.style.color = '#ef4444'; // Error color
                    feedback.innerText = result.message || 'Error sending message.';
                }
            } catch (error) {
                feedback.style.display = 'block';
                feedback.style.color = '#ef4444';
                feedback.innerText = 'Failed to connect to the server.';
                console.error('Error:', error);
            } finally {
                btn.innerText = 'Send Message';
                btn.disabled = false;
                setTimeout(() => feedback.style.display = 'none', 5000); // Hide after 5 seconds
            }
        });
    }

    // Event Registration Form
    const regForm = document.getElementById('registration-form');
    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('reg-submit-btn');
            const feedback = document.getElementById('reg-feedback');
            
            const fullName = document.getElementById('reg-name').value;
            const collegeId = document.getElementById('reg-college-id').value;
            const email = document.getElementById('reg-email').value;

            btn.innerText = 'Processing...';
            btn.disabled = true;

            try {
                const response = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ fullName, collegeId, email })
                });
                
                const result = await response.json();
                feedback.style.display = 'block';
                
                if (response.ok) {
                    feedback.style.color = '#38bdf8';
                    feedback.innerText = result.message;
                    regForm.reset();
                    // Optional: Close modal automatically after success
                    setTimeout(() => {
                        closeModal('event-modal');
                    }, 3000);
                } else {
                    feedback.style.color = '#ef4444';
                    feedback.innerText = result.message || 'Registration failed.';
                }
            } catch (error) {
                feedback.style.display = 'block';
                feedback.style.color = '#ef4444';
                feedback.innerText = 'Failed to connect to the server.';
                console.error('Error:', error);
            } finally {
                btn.innerText = 'Confirm Registration';
                btn.disabled = false;
            }
        });
    }
});

/**
 * ==========================================================================
 * Google Auth / User Session Management
 * ==========================================================================
 */

const GoogleAuth = {
    async init() {
        // ALWAYS check session immediately to paint the UI (Join Us or Profile)
        this.checkSession();

        try {
            // 1. Fetch Config
            const configRes = await fetch('/api/config');
            const { googleClientId } = await configRes.json();

            if (!googleClientId) {
                console.warn('Google Client ID not found in .env');
                return;
            }

            // 2. Initialize Google Auth safely (wait for async load if needed)
            const initGIS = () => {
                if (typeof google !== 'undefined') {
                    google.accounts.id.initialize({
                        client_id: googleClientId, // FIXED: Using the fetched .env variable instead of undefined 'this.clientId'
                        callback: this.handleCredentialResponse.bind(this),
                        auto_select: false,
                        cancel_on_tap_outside: true,
                        itp_support: true,
                        context: 'signin',
                        ux_mode: 'popup'
                    });

                    // Render Button if container exists
                    const container = document.getElementById('google-signin-container');
                    if (container) {
                        google.accounts.id.renderButton(container, { 
                            theme: "filled_black", 
                            size: "large",
                            type: "standard",
                            shape: "pill",
                            text: "continue_with",
                            logo_alignment: "left"
                        });
                    }
                }
            };

            if (typeof google !== 'undefined') {
                initGIS();
            } else {
                // Poll for GIS script to finish loading (async defer)
                let retries = 0;
                const pollGoogle = setInterval(() => {
                    if (typeof google !== 'undefined') {
                        clearInterval(pollGoogle);
                        initGIS();
                    } else if (retries++ > 30) {
                        clearInterval(pollGoogle);
                        console.warn('Google Auth script takes too long to load.');
                    }
                }, 100);
            }

        } catch (error) {
            console.error('Google Auth Init Error:', error);
        }
    },

    async handleCredentialResponse(response) {
        try {
            const token = response.credential;
            const res = await fetch('/api/auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token })
            });

            const data = await res.json();
            if (data.success) {
                this.login(data.user, token);
            } else {
                alert('Login failed: ' + data.message);
            }
        } catch (error) {
            console.error('Login Error:', error);
        }
    },

    login(user, token) {
        localStorage.setItem('gfg_user', JSON.stringify(user));
        localStorage.setItem('gfg_user_email', user.email);
        localStorage.setItem('gfg_user_name', user.name);
        if (token) localStorage.setItem('gfg_token', token);
        localStorage.setItem('gfg_session_time', Date.now().toString());
        this.updateUI(user);
        this.setupActivityTracker();
        
        // Custom events for components
        window.dispatchEvent(new CustomEvent('userLogin', { detail: user }));
    },

    logout() {
        localStorage.removeItem('gfg_user');
        localStorage.removeItem('gfg_user_email');
        localStorage.removeItem('gfg_user_name');
        localStorage.removeItem('gfg_user_display_name'); // Clear name so next account can choose theirs
        localStorage.removeItem('gfg_token');
        localStorage.removeItem('gfg_session_time');
        
        // Optional: google.accounts.id.disableAutoSelect();
        this.updateUI(null);
        window.dispatchEvent(new CustomEvent('userLogout'));
        window.location.reload(); // Refresh to clear states
    },

    checkSession() {
        const userJson = localStorage.getItem('gfg_user');
        const lastActive = localStorage.getItem('gfg_session_time');
        
        if (userJson && lastActive) {
            // Check for 1 hour timeout (3600000 ms)
            if (Date.now() - parseInt(lastActive) > 3600000) {
                console.log('Session expired due to inactivity');
                this.logout();
                return;
            }
            try {
                const user = JSON.parse(userJson);
                // Prompt for display name if it's missing (usually after fresh Google login)
                if (!localStorage.getItem('gfg_user_display_name') && !document.getElementById('display-name-modal')) {
                    this.promptDisplayName();
                } else {
                    this.updateUI(user);
                    this.setupActivityTracker();
                }
            } catch (e) {
                this.logout();
            }
        } else {
            this.updateUI(null);
        }
    },

    promptDisplayName() {
        if (document.getElementById('display-name-modal')) return;
        
        const modalHtml = `
            <div id="display-name-modal" class="modal-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:99999; display:flex; justify-content:center; align-items:center;">
                <div class="modal-content" style="background:var(--clr-bg-card); padding:2.5rem; border-radius:12px; border:1px solid #333; max-width:400px; width:90%; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
                    <h3 style="margin-bottom:1rem; color:var(--clr-primary); font-size:1.5rem;"><i class="fa-solid fa-user-tag"></i> Choose Display Name</h3>
                    <p style="margin-bottom:1.5rem; color:#ccc; font-size:0.95rem;">Welcome! What should we call you in the community?</p>
                    <input type="text" id="display-name-input" placeholder="e.g. CodeNinja99" style="width:100%; padding:12px; border-radius:8px; border:1px solid #444; background:#222; color:#fff; margin-bottom:1.5rem; font-family:var(--font-body);">
                    <button id="save-display-name-btn" class="btn btn-primary w-100" style="padding:12px; width:100%;">Save & Continue</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        document.getElementById('save-display-name-btn').addEventListener('click', () => {
            const val = document.getElementById('display-name-input').value.trim();
            if(val) {
                localStorage.setItem('gfg_user_display_name', val);
                document.getElementById('display-name-modal').remove();
                this.checkSession(); // Re-trigger UI update
            }
        });
    },

    setupActivityTracker() {
        if (this.trackerSetup) return;
        this.trackerSetup = true;
        
        const updateActivity = () => {
            if (localStorage.getItem('gfg_user')) {
                localStorage.setItem('gfg_session_time', Date.now().toString());
            }
        };

        // Update on major interactions
        window.addEventListener('mousemove', updateActivity, { passive: true });
        window.addEventListener('keydown', updateActivity, { passive: true });
        window.addEventListener('click', updateActivity, { passive: true });

        // Periodically check for timeout every minute
        setInterval(() => {
            const lastActive = localStorage.getItem('gfg_session_time');
            if (lastActive && Date.now() - parseInt(lastActive) > 3600000) {
                this.logout();
            }
        }, 60000);
    },

    updateUI(user) {
        // Universal navbar auth injection
        const authContainers = document.querySelectorAll('.nav-auth');
        
        authContainers.forEach(container => {
            if (user) {
                const displayName = localStorage.getItem('gfg_user_display_name') || user.name.split(' ')[0];
                container.innerHTML = `
                    <div class="user-profile active" id="user-profile" style="display:flex; align-items:center; gap:0.8rem; cursor:pointer;" onclick="this.classList.toggle('expanded')">
                        <img src="${user.picture || 'https://via.placeholder.com/32'}" id="user-avatar" alt="Avatar" style="width:36px; height:36px; border-radius:50%; border:2px solid var(--clr-primary);">
                        <span id="user-name" style="color:var(--clr-text-main); font-weight:600; font-size:0.9rem;">${displayName}</span>
                        <i class="fa-solid fa-chevron-down" style="font-size:0.8rem; color:#888;"></i>
                        <div class="profile-dropdown" style="position:absolute; top:110%; right:0; background:var(--clr-bg-card); border:1px solid #333; border-radius:8px; padding:0.5rem; width:150px; opacity:0; pointer-events:none; transition:0.3s; transform:translateY(10px); z-index:100; box-shadow:0 4px 15px rgba(0,0,0,0.4);">
                            <a href="dashboard.html" style="display:block; padding:8px; color:var(--clr-text-main); text-decoration:none; font-size:0.9rem; border-radius:4px;"><i class="fa-solid fa-chart-line"></i> Dashboard</a>
                            <button id="logout-btn" style="width:100%; text-align:left; padding:8px; background:none; border:none; color:#ef4444; font-size:0.9rem; font-family:var(--font-body); cursor:pointer; margin-top:5px; border-radius:4px;"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
                        </div>
                    </div>
                `;
                
                // Add tiny CSS to handle dropdown hover expanding natively
                if(!document.getElementById('dropdown-style-injection')) {
                    const style = document.createElement('style');
                    style.id = 'dropdown-style-injection';
                    style.innerHTML = `
                        .user-profile.expanded .profile-dropdown, .user-profile:hover .profile-dropdown {
                            opacity: 1 !important;
                            pointer-events: auto !important;
                            transform: translateY(0) !important;
                        }
                        .profile-dropdown a:hover, .profile-dropdown button:hover {
                            background: rgba(255,255,255,0.05);
                        }
                    `;
                    document.head.appendChild(style);
                }

                // Bind new logout button
                const logoutBtn = container.querySelector('#logout-btn');
                if(logoutBtn) logoutBtn.addEventListener('click', () => this.logout());
            } else {
                container.innerHTML = `
                    <a href="register.html" class="btn btn-primary small" style="text-decoration:none;"><i class="fa-solid fa-user-plus"></i> Join Us</a>
                `;
            }
        });
    }
};

// Initialize Google Auth on Page Load
document.addEventListener('DOMContentLoaded', () => {
    GoogleAuth.init();

    // Hook logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => GoogleAuth.logout());
    }
});
