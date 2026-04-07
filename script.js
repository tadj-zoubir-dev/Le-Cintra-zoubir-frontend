document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Reveal Animations on Scroll
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // Form Submission
    const reservationForm = document.getElementById('reservation-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    const notification = document.getElementById('notification');
    const notifTitle = document.getElementById('notif-title');
    const notifMessage = document.getElementById('notif-message');
    const notifClose = document.querySelector('.notif-close');

    // Set min date to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    const API_BASE_URL = 'http://127.0.0.1:5000/api'; 
    const serverStatus = document.getElementById('server-status');
    const statusDot = serverStatus?.querySelector('.status-dot');
    const statusText = serverStatus?.querySelector('.status-text');

    async function checkServerStatus() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            if (response.ok) {
                statusDot?.classList.add('online');
                if (statusText) statusText.innerText = 'Server: Online';
            } else {
                throw new Error('Server returned an error');
            }
        } catch (error) {
            statusDot?.classList.remove('online');
            if (statusText) statusText.innerText = 'Server: Offline';
            console.warn('Backend is currently offline.');
        }
    }

    // Check status on load and periodically
    checkServerStatus();
    setInterval(checkServerStatus, 30000);

    reservationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!reservationForm.checkValidity()) {
            showNotification('Error', 'Please fill all required fields correctly.', 'error');
            return;
        }

        const formData = new FormData(reservationForm);
        const data = Object.fromEntries(formData.entries());

        // UI Loading State
        submitBtn.disabled = true;
        btnText.style.opacity = '0';
        btnLoader.classList.remove('hidden');

        try {
            const response = await fetch(`${API_BASE_URL}/reserve`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            // Try to parse JSON, if it fails, it's likely a server error page (HTML)
            let result;
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                result = await response.json();
            } else {
                result = { message: "The server encountered an error and didn't return a valid response." };
            }

            if (response.ok) {
                showNotification('Success', result.message, 'success');
                reservationForm.reset();
            } else {
                // If status is 409, it's a conflict (already booked)
                const errorTitle = response.status === 409 ? 'Already Booked' : 'Booking Failed';
                showNotification(errorTitle, result.message || 'Something went wrong.', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Connection Error', 
                'Cannot reach the server. Please ensure the backend (app.py) is running on port 5000.', 
                'error');
        } finally {
            submitBtn.disabled = false;
            btnText.style.opacity = '1';
            btnLoader.classList.add('hidden');
        }
    });


    // Notification Logic
    function showNotification(title, message, type) {
        notifTitle.innerText = title;
        notifMessage.innerText = message;

        // Change color based on type
        const content = notification.querySelector('.notification-content');
        if (type === 'error') {
            content.style.borderLeft = '5px solid #ff4d4d';
        } else {
            content.style.borderLeft = '5px solid #c9a050';
        }

        notification.classList.remove('hidden');
        setTimeout(() => notification.classList.add('active'), 10);

        // Auto hide after 5 seconds
        setTimeout(hideNotification, 5000);
    }

    function hideNotification() {
        notification.classList.remove('active');
        setTimeout(() => notification.classList.add('hidden'), 400);
    }

    notifClose.addEventListener('click', hideNotification);

    // Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            // Toggle icon between bars and times
            const icon = mobileToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-times');
            } else {
                icon.classList.replace('fa-times', 'fa-bars');
            }
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
            });
        });
    }

});
