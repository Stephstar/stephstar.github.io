(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Theme */
    document.getElementById('themeToggle').addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });

    /* Header and mobile menu */
    var header = document.getElementById('siteHeader');
    var menuToggle = document.getElementById('menuToggle');
    var navLinks = document.getElementById('navLinks');
    var backToTop = document.getElementById('backToTop');
    var hero = document.getElementById('hero');

    function setMenu(open) {
        navLinks.classList.toggle('is-open', open);
        header.classList.toggle('is-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
    }

    menuToggle.addEventListener('click', function () {
        setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (e) {
        if (!header.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            menuToggle.focus();
        }
    });

    function onScroll() {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
        backToTop.classList.toggle('is-visible', window.scrollY > hero.offsetHeight);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* Active nav link */
    var navAnchors = navLinks.querySelectorAll('a');
    if ('IntersectionObserver' in window) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navAnchors.forEach(function (a) {
                    var active = a.getAttribute('href') === '#' + entry.target.id;
                    a.classList.toggle('is-active', active);
                    if (active) a.setAttribute('aria-current', 'true');
                    else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        document.querySelectorAll('main section[id]').forEach(function (s) { navObserver.observe(s); });
    }

    /* Hero headline + tagline rotation */
    var headlines = document.getElementById('headlineRotator').children;
    var taglines = document.getElementById('taglineRotator').children;
    var pager = document.getElementById('heroPager');
    var pagerCount = document.getElementById('pagerCount');
    var total = Math.min(headlines.length, taglines.length);
    var current = 0;
    var timer = null;
    var stopped = reduceMotion;

    function show(index) {
        current = (index + total) % total;
        for (var i = 0; i < total; i++) {
            headlines[i].classList.toggle('is-active', i === current);
            taglines[i].classList.toggle('is-active', i === current);
        }
        pagerCount.textContent = (current + 1) + ' / ' + total;
    }
    function play() {
        if (stopped || timer) return;
        timer = setInterval(function () { show(current + 1); }, 6000);
    }
    function pause() {
        clearInterval(timer);
        timer = null;
    }
    function step(delta) {
        stopped = true;
        pause();
        show(current + delta);
    }

    pager.hidden = false;
    document.getElementById('pagerPrev').addEventListener('click', function () { step(-1); });
    document.getElementById('pagerNext').addEventListener('click', function () { step(1); });
    hero.addEventListener('mouseenter', pause);
    hero.addEventListener('mouseleave', play);
    hero.addEventListener('focusin', pause);
    hero.addEventListener('focusout', play);
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) pause(); else play();
    });
    play();

    /* Dialogs */
    var projectData = {
        vr: {
            title: 'VR for BME Education',
            status: 'In Development · Phase 2 of 4',
            imgSrc: 'vr.png',
            desc: 'A virtual reality platform designed to enhance biomedical engineering education through immersive 3D simulations, making complex anatomical concepts accessible in resource-constrained learning environments.',
            tech: ['Unity', 'C#', 'Oculus Integration', '3D Modeling', 'XR Interaction Toolkit'],
            problem: 'Limited access to cadavers and expensive lab equipment makes hands-on anatomy education difficult.',
            impact: 'Making BME education more engaging and accessible, reducing dependence on costly physical resources.',
            lesson: 'VR in education requires careful pedagogical design, not just technical execution.'
        },
        telehealth: {
            title: 'Telehealth Pro',
            status: 'Live · Active Development',
            imgSrc: 'telehealth.png',
            desc: 'A comprehensive telemedicine web application featuring secure video consultations and electronic health records, designed for users with varying digital literacy levels in underserved communities.',
            tech: ['React', 'Node.js', 'WebRTC', 'PostgreSQL', 'Supabase'],
            problem: 'Rural patients in Uganda travel long distances for basic consultations, leading to delayed care.',
            impact: 'Bridges the gap between rural patients and healthcare providers, reducing travel burden significantly.',
            lesson: 'Offline-first design is non-negotiable in low-connectivity environments.'
        },
        projectflow: {
            title: 'ProjectFlow',
            status: 'Concept · Early Development',
            imgSrc: 'project.png',
            desc: 'A project supervision platform that streamlines MSc and undergraduate research workflows, helping students organize milestones, track progress, and communicate effectively with supervisors.',
            tech: ['React', 'Firebase', 'Node.js', 'Project Management'],
            problem: 'Student research projects suffer from poor organization, missed deadlines, and limited supervisor visibility.',
            impact: 'Improves tracking, communication, and accountability while reducing administrative overhead.',
            lesson: 'Powerful tools must stay simple — users need to focus on their research, not on learning software.'
        }
    };

    var projectModal = document.getElementById('projectModal');
    var lightbox = document.getElementById('photoLightbox');

    function el(tag, text) {
        var node = document.createElement(tag);
        if (text) node.textContent = text;
        return node;
    }

    function openProject(key) {
        var d = projectData[key];
        if (!d) return;

        var img = el('img');
        img.src = d.imgSrc;
        img.alt = d.title;
        document.getElementById('modalImage').replaceChildren(img);
        document.getElementById('modalTitle').textContent = d.title;
        document.getElementById('modalStatus').textContent = d.status;
        document.getElementById('modalDesc').textContent = d.desc;
        document.getElementById('modalTech').replaceChildren.apply(
            document.getElementById('modalTech'),
            d.tech.map(function (t) { return el('li', t); })
        );

        var meta = document.getElementById('modalMeta');
        meta.replaceChildren();
        [['Problem', d.problem], ['Impact', d.impact], ['Lesson', d.lesson]].forEach(function (item) {
            var group = el('div');
            group.append(el('dt', item[0]), el('dd', item[1]));
            meta.append(group);
        });

        projectModal.showModal();
        projectModal.scrollTop = 0;
    }

    document.querySelectorAll('[data-project]').forEach(function (btn) {
        btn.addEventListener('click', function () { openProject(btn.getAttribute('data-project')); });
    });
    document.getElementById('avatarBtn').addEventListener('click', function () { lightbox.showModal(); });

    [projectModal, lightbox].forEach(function (dialog) {
        dialog.addEventListener('click', function (e) {
            if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
        });
    });

    /* Contact form (FormSubmit AJAX + mailto fallback) */
    var form = document.getElementById('contactForm');
    var formStatus = document.getElementById('formStatus');

    function setStatus(message, type) {
        formStatus.textContent = message;
        formStatus.setAttribute('data-type', type);
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = document.getElementById('formName').value.trim();
        var email = document.getElementById('formEmail').value.trim();
        var subject = document.getElementById('formSubject').value.trim();
        var message = document.getElementById('formMessage').value.trim();

        if (!name || !email || !message) {
            setStatus('Please fill in all required fields.', 'error');
            return;
        }

        var btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Sending...';
        setStatus('', 'success');

        fetch('https://formsubmit.co/ajax/stephenodong849@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                name: name,
                email: email,
                _subject: subject || 'Portfolio Message',
                message: message
            })
        })
            .then(function (r) { return r.json(); })
            .then(function () {
                setStatus('Message sent! I\'ll get back to you soon.', 'success');
                form.reset();
            })
            .catch(function () {
                setStatus('Opening your email app as fallback...', 'success');
                var body = 'From: ' + name + ' (' + email + ')\n\n' + message;
                window.location.href = 'mailto:stephenodong849@gmail.com?subject=' +
                    encodeURIComponent(subject || 'Portfolio Message') +
                    '&body=' + encodeURIComponent(body);
            })
            .finally(function () {
                btn.disabled = false;
                btn.textContent = 'Send Message';
            });
    });

    document.getElementById('currentYear').textContent = new Date().getFullYear();
})();
