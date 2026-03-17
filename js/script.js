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
                const response = await fetch('http://localhost:3000/api/contact', {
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
                const response = await fetch('http://localhost:3000/api/register', {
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
