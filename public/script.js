(function () {
    'use strict';

    // --- Ecosystem page external links (single source of truth) ---
    // Update URLs here — do not hardcode them elsewhere in the page.
    var ECOSYSTEM_LINKS = {
        community: 'https://t.me/eloratechinstitute',
        // Not live yet: set this once the ETI documentation Google Drive
        // folder exists, then re-run initEcosystemLinks (or reload).
        documentation: 'https://drive.google.com/drive/folders/1a1MxFSQQhHxj6E6ur1deg09lZVHtX9bU?usp=sharing'
    };

    // --- DOM refs ---
    const header = document.getElementById('siteHeader');
    const navLinks = document.getElementById('navLinks');
    const mobileToggle = document.getElementById('mobileToggle');
    const pages = document.querySelectorAll('.page-section');
    const navAnchors = document.querySelectorAll('[data-page]');
    const contactForm = document.getElementById('contactForm');

    // --- Page navigation ---
    function navigateTo(pageId) {
        // Hide all pages
        pages.forEach(p => p.classList.remove('active'));

        // Show target
        const target = document.getElementById('page-' + pageId);
        if (target) target.classList.add('active');

        // Update nav active state
        navAnchors.forEach(a => {
            a.classList.toggle('active', a.dataset.page === pageId);
        });

        // Close mobile menu
        navLinks.classList.remove('open');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // --- Per-page SEO updates ---
        const SEO_BY_PAGE = {
            courses: {
                title: 'Courses & Upcoming Cohorts | Elora Tech Institute',
                description: 'Explore practical, career-focused technology courses and upcoming cohorts from Elora Tech Institute. Download the course catalogue and apply today.'
            },
            programs: {
                title: 'Programs | Elora Tech Institute',
                description: 'Explore ETI\'s structured technology learning pathways — Software Engineering, AI, Product Design, and more — from beginner fundamentals to real-world projects.'
            },
            services: {
                title: 'Work With ETI — Software, Web & Design Services | Elora Tech Institute',
                description: 'Need technology built for your business, startup, or organization? ETI designs and builds websites, web apps, software, UI/UX, and AI-powered solutions.'
            }
        };

        const seo = SEO_BY_PAGE[pageId];
        if (seo) {
            document.title = seo.title;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) metaDesc.setAttribute('content', seo.description);
        } else {
            // For other pages, restore default meta if needed (optional)
            // The static meta in index.html will be used.
        }
    }

    // --- Nav click handler ---
    navAnchors.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const page = this.dataset.page;
            if (page) navigateTo(page);
            // Update URL hash
            if (page) window.location.hash = '#' + page;
        });
    });

    // --- Mobile toggle ---
    mobileToggle.addEventListener('click', function () {
        navLinks.classList.toggle('open');
        const icon = this.querySelector('i');
        if (navLinks.classList.contains('open')) {
            icon.className = 'fas fa-times';
        } else {
            icon.className = 'fas fa-bars';
        }
    });

    // --- Header scroll effect ---
    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Toast system ---
    const toastContainer = document.getElementById('toastContainer');

    function showToast(message, type = 'info', duration = 4500) {
        if (!toastContainer) return;

        const types = {
            success: { icon: 'fa-check-circle', label: 'Success' },
            error: { icon: 'fa-exclamation-circle', label: 'Error' },
            info: { icon: 'fa-info-circle', label: 'Info' }
        };

        const config = types[type] || types.info;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
        <div class="toast-icon"><i class="fas ${config.icon}"></i></div>
        <div class="toast-content">
            <strong>${config.label}</strong>
            <p>${message}</p>
        </div>
        <button class="toast-close" aria-label="Close"><i class="fas fa-times"></i></button>
    `;

        // Auto-remove after duration
        toastContainer.appendChild(toast);

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', function () {
            toast.remove();
        });

        // Auto dismiss
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, duration);
    }

    // --- Contact form handler with backend API ---
    if (contactForm) {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.innerHTML : '';

        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            // Gather fields
            const name = document.getElementById('contactName').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const subject = document.getElementById('contactSubject').value;
            const message = document.getElementById('contactMessage').value.trim();

            // --- Validation ---
            if (!name) {
                showToast('Please enter your full name.', 'error');
                document.getElementById('contactName').focus();
                return;
            }
            if (!email) {
                showToast('Please enter your email address.', 'error');
                document.getElementById('contactEmail').focus();
                return;
            }
            if (!email.includes('@') || !email.includes('.')) {
                showToast('Please enter a valid email address (e.g., name@domain.com).', 'error');
                document.getElementById('contactEmail').focus();
                return;
            }
            if (!message) {
                showToast('Please write a message.', 'error');
                document.getElementById('contactMessage').focus();
                return;
            }

            // --- Show loading state ---
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            }

            try {
                // --- Send to backend API ---
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ name, email, subject, message }),
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to send message.');
                }

                // --- Success ---
                showToast(
                    `Thank you, ${name}! We've received your message and will respond within 24 hours.`,
                    'success'
                );
                contactForm.reset();

            } catch (err) {
                // --- Error ---
                showToast(
                    err.message || 'Something went wrong. Please try again later.',
                    'error'
                );
            } finally {
                // --- Reset button state ---
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            }
        });
    }

    // --- Handle initial page from URL hash ---
    function initFromHash() {
        const hash = window.location.hash.replace('#', '');
        if (hash && document.getElementById('page-' + hash)) {
            navigateTo(hash);
        } else {
            navigateTo('home');
        }
    }

    // --- Hash change ---
    window.addEventListener('hashchange', function () {
        const hash = window.location.hash.replace('#', '');
        if (hash && document.getElementById('page-' + hash)) {
            navigateTo(hash);
        }
    });

    // --- Wire up Ecosystem page links from ECOSYSTEM_LINKS ---
    function initEcosystemLinks() {
        var communityLink = document.getElementById('ecosystemCommunityLink');
        if (communityLink && ECOSYSTEM_LINKS.community) {
            communityLink.href = ECOSYSTEM_LINKS.community;
        }

        // Documentation has no real destination yet — leave the card as a
        // plain, non-clickable div (its current behavior) until
        // ECOSYSTEM_LINKS.documentation is set above.
        var docCard = document.getElementById('ecosystemDocumentationLink');
        if (docCard && ECOSYSTEM_LINKS.documentation) {
            var docLink = document.createElement('a');
            docLink.id = docCard.id;
            docLink.className = docCard.className;
            docLink.href = ECOSYSTEM_LINKS.documentation;
            docLink.target = '_blank';
            docLink.rel = 'noopener noreferrer';
            docLink.innerHTML = docCard.innerHTML;
            docCard.replaceWith(docLink);
        }
    }

    // ================================================================
    //  COURSE CATALOGUE – NEW FUNCTIONALITY
    // ================================================================

    let COURSES_DATA = [];
    let activeCourseCategory = '';
    let courseQuery = '';

    function renderCourses() {
        const container = document.getElementById('courseCardContainer');
        const countDisplay = document.getElementById('resultCount');
        if (!container) return;
        const query = courseQuery.trim().toLowerCase();
        const filtered = COURSES_DATA.filter(course =>
            (!activeCourseCategory || course.category === activeCourseCategory) &&
            [course.title, course.description, course.category, course.level].join(' ').toLowerCase().includes(query));
        if (countDisplay) countDisplay.textContent = `${filtered.length} ${filtered.length === 1 ? 'course' : 'courses'}`;
        container.replaceChildren();
        if (!filtered.length) {
            const empty = document.createElement('p');
            empty.className = 'no-courses';
            empty.textContent = COURSES_DATA.length ? 'No courses match your search.' : 'No courses have been published yet.';
            container.append(empty);
            return;
        }
        for (const course of filtered) {
            const card = document.createElement('article');
            card.className = 'course-card';
            const badge = document.createElement('span');
            badge.className = 'course-badge';
            badge.textContent = [course.category, course.level].filter(Boolean).join(' · ');
            const title = document.createElement('h3');
            title.textContent = course.title;
            const description = document.createElement('p');
            description.textContent = course.description;
            const meta = document.createElement('div');
            meta.className = 'course-meta';
            meta.textContent = [course.duration, course.format].filter(Boolean).join(' · ');
            const tags = document.createElement('div');
            tags.className = 'course-tags';
            for (const value of (course.tags || []).slice(0, 5)) {
                const tag = document.createElement('span');
                tag.textContent = value;
                tags.append(tag);
            }
            const link = document.createElement('a');
            link.className = 'btn btn-primary btn-sm';
            link.href = `https://cohort.eloratechinstitute.com/courses/${encodeURIComponent(course.id)}`;
            link.textContent = 'View course';
            card.append(badge, title, description, meta, tags, link);
            container.append(card);
        }
    }

    async function initCourses() {
        const container = document.getElementById('courseCardContainer');
        if (!container) return;
        const search = document.getElementById('courseSearch');
        const category = document.getElementById('courseCategory');
        if (search) search.addEventListener('input', () => { courseQuery = search.value; renderCourses(); });
        if (category) category.addEventListener('change', () => { activeCourseCategory = category.value; renderCourses(); });
        try {
            const response = await fetch('/api/courses');
            if (!response.ok) throw new Error('Course catalogue unavailable');
            const body = await response.json();
            if (!Array.isArray(body.courses)) throw new Error('Invalid course catalogue');
            COURSES_DATA = body.courses.map(course => ({ ...course, title: course.name }));
            if (category) {
                for (const value of [...new Set(COURSES_DATA.map(course => course.category))].sort()) {
                    const option = document.createElement('option');
                    option.value = value;
                    option.textContent = value;
                    category.append(option);
                }
            }
        } catch {
            COURSES_DATA = [];
            const message = document.createElement('p');
            message.className = 'no-courses';
            message.textContent = 'The course catalogue is temporarily unavailable. Please try again later.';
            container.replaceChildren(message);
            const unavailableCount = document.getElementById('resultCount');
            if (unavailableCount) unavailableCount.textContent = 'Courses temporarily unavailable';
            return;
        }
        renderCourses();
    }

    // ================================================================
    //  COURSE CATALOGUE PDF DOWNLOAD
    // ================================================================
    // Single source of truth for the downloadable catalogue file.
    // Replace `url` once the official ETI course catalogue PDF is ready —
    // nothing else on the page needs to change.
    const CATALOGUE_CONFIG = {
        // TODO: replace with the real path once the PDF exists, e.g.
        // '/assets/eti-course-catalogue.pdf'
        url: 'ETI-Course-Catalogue-2026-Premium-Edition.pdf',
        filename: 'ETI-Course-Catalogue.pdf'
    };

    function initCatalogueDownload() {
        const buttons = document.querySelectorAll('[data-catalogue-download]');
        if (!buttons.length) return;

        buttons.forEach(btn => {
            if (CATALOGUE_CONFIG.url) {
                btn.setAttribute('href', CATALOGUE_CONFIG.url);
                btn.setAttribute('download', CATALOGUE_CONFIG.filename);
                btn.removeAttribute('aria-disabled');
            } else {
                // No PDF supplied yet — keep the button visible but inert,
                // and tell the visitor honestly rather than 404-ing.
                btn.setAttribute('href', '#');
                btn.setAttribute('aria-disabled', 'true');
                btn.addEventListener('click', function (e) {
                    e.preventDefault();
                    showToast('The course catalogue PDF is coming soon. In the meantime, browse the courses below.', 'info');
                });
            }
        });
    }

    // ================================================================
    //  UPCOMING COHORTS
    // ================================================================
    async function getCohorts() {
        const response = await fetch('/api/cohorts');
        if (!response.ok) throw new Error('Cohorts unavailable');
        const body = await response.json();
        if (!Array.isArray(body.cohorts)) throw new Error('Invalid cohort list');
        return body.cohorts;
    }

    const COHORT_STATUS_LABELS = {
        open: 'Applications Open', soon: 'Starting Soon', full: 'Full', coming: 'Coming Soon', completed: 'Completed'
    };

    function formatCohortDate(value) {
        if (!value || value === 'TBA') return 'TBA';
        const date = new Date(value + 'T12:00:00Z');
        return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-US', {
            month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
        });
    }

    function updateCohortSummary(cohorts) {
        const summary = document.querySelector('[data-cohort-summary]');
        const availability = document.querySelector('[data-cohort-availability]');
        const openCount = cohorts.filter(cohort => cohort.status === 'open' && cohort.applicationUrl).length;
        const upcomingCount = cohorts.filter(cohort => cohort.status !== 'completed').length;
        if (summary) {
            summary.textContent = openCount
                ? `${openCount} ${openCount === 1 ? 'Cohort' : 'Cohorts'} Open`
                : upcomingCount ? 'Upcoming Cohorts' : 'Explore ETI Cohorts';
        }
        if (availability) {
            availability.textContent = openCount
                ? `Applications are open for ${openCount} ${openCount === 1 ? 'cohort' : 'cohorts'}. Explore the listings for dates, format and fees.`
                : upcomingCount
                    ? 'Explore upcoming cohorts and check each listing for dates, format and fees.'
                    : 'Explore ETI programmes and check back for newly published cohort dates.';
        }
    }

    async function renderCohorts() {
        const container = document.getElementById('cohortsContainer');
        if (!container) return;
        container.textContent = 'Loading upcoming cohorts…';
        let cohorts;
        try {
            cohorts = await getCohorts();
        } catch {
            updateCohortSummary([]);
            container.textContent = 'Upcoming cohorts are temporarily unavailable. Please check back soon.';
            return;
        }
        updateCohortSummary(cohorts);
        container.replaceChildren();
        if (!cohorts.length) {
            container.textContent = 'No upcoming cohorts are published yet. Check back soon.';
            return;
        }
        function element(tag, className, text) {
            const node = document.createElement(tag);
            node.className = className;
            if (text) node.textContent = text;
            return node;
        }
        for (const cohort of cohorts) {
            const card = element('div', 'cohort-card');
            const status = Object.hasOwn(COHORT_STATUS_LABELS, cohort.status) ? cohort.status : 'coming';
            card.append(element('span', 'cohort-status status-' + (status === 'completed' ? 'full' : status), COHORT_STATUS_LABELS[status]));
            card.append(element('span', 'cohort-program', cohort.program));
            card.append(element('h3', '', cohort.title));
            card.append(element('p', 'cohort-desc', cohort.description));
            const meta = element('div', 'cohort-meta');
            for (const value of [formatCohortDate(cohort.startDate), cohort.duration, cohort.format, cohort.tuition]) {
                if (value) meta.append(element('span', '', value));
            }
            card.append(meta);
            const actions = element('div', 'cohort-actions');
            if (cohort.applicationUrl) {
                const apply = element('a', 'btn btn-primary btn-sm', 'Apply Now');
                apply.href = cohort.applicationUrl;
                actions.append(apply);
            }
            const details = element('a', 'btn btn-secondary btn-sm', 'View Cohort');
            details.href = cohort.viewUrl;
            actions.append(details);
            if (!cohort.applicationUrl && status !== 'completed') {
                const notify = element('a', 'btn btn-secondary btn-sm', 'Get Notified');
                notify.href = '#contact';
                notify.addEventListener('click', function (event) {
                    event.preventDefault();
                    navigateTo('contact');
                    window.location.hash = '#contact';
                });
                actions.append(notify);
            }
            card.append(actions);
            container.append(card);
        }
    }


    // ================================================================
    //  PROJECT ENQUIRY FORM ("Work With ETI")
    // ================================================================
    // Submission logic is isolated here so a real backend/API can be
    // wired in later without touching the markup. Mirrors the pattern
    // already used by the contact form (POST to a JSON endpoint).
    // TODO(API): /api/project-enquiry does not exist yet — connect it
    // to ETI's backend once available.
    function initProjectForm() {
        const form = document.getElementById('projectForm');
        if (!form) return;

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.innerHTML : '';

        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            const getVal = id => {
                const el = document.getElementById(id);
                return el ? el.value.trim() : '';
            };

            const payload = {
                name: getVal('projectName'),
                email: getVal('projectEmail'),
                phone: getVal('projectPhone'),
                organization: getVal('projectOrg'),
                service: getVal('projectService'),
                budget: getVal('projectBudget'),
                timeline: getVal('projectTimeline'),
                heardFrom: getVal('projectHeard'),
                description: getVal('projectDescription')
            };

            if (!payload.name) {
                showToast('Please enter your full name.', 'error');
                document.getElementById('projectName').focus();
                return;
            }
            if (!payload.email || !payload.email.includes('@') || !payload.email.includes('.')) {
                showToast('Please enter a valid email address.', 'error');
                document.getElementById('projectEmail').focus();
                return;
            }
            if (!payload.description) {
                showToast('Please tell us a little about your project.', 'error');
                document.getElementById('projectDescription').focus();
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            }

            try {
                const response = await fetch('/api/project-enquiry', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to send your request.');
                }

                showToast(`Thanks, ${payload.name}! We've received your project details and will be in touch soon.`, 'success');
                form.reset();
            } catch (err) {
                showToast(
                    err.message || 'Something went wrong sending your request. Please try again or email us directly.',
                    'error'
                );
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            }
        });
    }

    // --- Initialise all ---
    initFromHash();
    initEcosystemLinks();
    initCourses();
    initCatalogueDownload();
    renderCohorts();
    initProjectForm();

    // --- Logo click goes home ---
    document.querySelectorAll('.logo').forEach(logo => {
        logo.addEventListener('click', function (e) {
            e.preventDefault();
            navigateTo('home');
            window.location.hash = '#home';
        });
    });

    // --- Close mobile menu on outside click ---
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.header-inner')) {
            navLinks.classList.remove('open');
            const icon = mobileToggle.querySelector('i');
            if (icon) icon.className = 'fas fa-bars';
        }
    });

})();
