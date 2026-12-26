(function () {
    'use strict';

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
                description: 'Explore the live ETI course catalogue, compare learning paths and review published cohort dates, fees and application status.'
            },
            programs: {
                title: 'Our Programmes | Elora Tech Institute',
                description: 'Explore ETI learning areas, the capabilities they support and how learning connects to practical experience.'
            },
            ecosystem: {
                title: 'The ETI Ecosystem | Elora Tech Institute',
                description: 'Explore ETI learning platforms and resources, how they connect, and the initiatives the institution is building towards.'
            },
            faq: {
                title: 'Frequently Asked Questions | Elora Tech Institute',
                description: 'Answers about ETI programmes, eligibility, fees, learning formats, support, certificates and applications.'
            },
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
            if (page === 'courses' && this.hasAttribute('data-scroll-to-cohorts')) {
                window.setTimeout(() => document.getElementById('cohorts')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
            }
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

    function initFaqSearch() {
        const input = document.getElementById('faqSearch');
        const status = document.getElementById('faqSearchStatus');
        const empty = document.getElementById('faqNoResults');
        const categories = [...document.querySelectorAll('[data-faq-category]')];
        if (!input || !categories.length) return;
        const allItems = categories.flatMap(category => [...category.querySelectorAll('[data-faq-item]')]);
        function update() {
            const query = input.value.trim().toLowerCase();
            let visibleCount = 0;
            let visibleCategories = 0;
            categories.forEach(category => {
                const items = [...category.querySelectorAll('[data-faq-item]')];
                let categoryVisible = 0;
                items.forEach(item => {
                    const match = !query || item.textContent.toLowerCase().includes(query);
                    item.hidden = !match;
                    if (match) {
                        categoryVisible++;
                        if (query) item.open = true;
                    } else {
                        item.open = false;
                    }
                });
                category.hidden = categoryVisible === 0;
                if (categoryVisible) visibleCategories++;
                visibleCount += categoryVisible;
            });
            if (!query) allItems.forEach(item => { item.open = false; });
            if (status) status.textContent = query
                ? `${visibleCount} matching ${visibleCount === 1 ? 'answer' : 'answers'} across ${visibleCategories} ${visibleCategories === 1 ? 'topic' : 'topics'}`
                : `${allItems.length} answers across ${categories.length} topics`;
            if (empty) empty.hidden = visibleCount !== 0;
        }
        input.addEventListener('input', update);
        update();
    }

    // ================================================================
    //  LIVE COURSE CATALOGUE
    // ================================================================
    let COURSES_DATA = [];
    let COURSE_COHORTS = [];
    let courseLoadState = 'loading';
    let cohortLoadState = 'loading';
    let courseQuery = '';
    const courseFilters = { category: '', level: '', format: '', duration: '', availability: '' };

    const COURSE_AVAILABILITY = {
        open: 'Open for registration',
        coming: 'Coming soon',
        full: 'Full',
        closed: 'Registration closed',
        none: 'No cohort scheduled',
        checking: 'Checking cohort availability',
        unavailable: 'Availability unavailable'
    };

    function courseAvailability(course) {
        if (cohortLoadState === 'loading') return { key: 'checking', label: COURSE_AVAILABILITY.checking };
        if (cohortLoadState !== 'loaded') return { key: 'unavailable', label: COURSE_AVAILABILITY.unavailable };
        const linked = COURSE_COHORTS.filter(cohort => cohort.curriculumId && cohort.curriculumId === course.id);
        if (linked.some(cohort => cohort.status === 'open' && cohort.applicationUrl)) {
            return { key: 'open', label: COURSE_AVAILABILITY.open };
        }
        if (linked.some(cohort => cohort.status === 'coming' || cohort.status === 'soon')) {
            return { key: 'coming', label: COURSE_AVAILABILITY.coming };
        }
        if (linked.some(cohort => cohort.status === 'full')) return { key: 'full', label: COURSE_AVAILABILITY.full };
        if (linked.length) return { key: 'closed', label: COURSE_AVAILABILITY.closed };
        return { key: 'none', label: COURSE_AVAILABILITY.none };
    }

    function populateCourseFilter(id, placeholder, values) {
        const select = document.getElementById(id);
        if (!select) return;
        const selected = select.value;
        select.replaceChildren();
        const initial = document.createElement('option');
        initial.value = '';
        initial.textContent = placeholder;
        select.append(initial);
        [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b)).forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            select.append(option);
        });
        if ([...select.options].some(option => option.value === selected)) select.value = selected;
    }

    function setCourseFilters() {
        populateCourseFilter('courseCategory', 'All learning areas', COURSES_DATA.map(course => course.category));
        populateCourseFilter('courseLevel', 'All experience levels', COURSES_DATA.map(course => course.level));
        populateCourseFilter('courseFormat', 'All formats', COURSES_DATA.map(course => course.format));
        populateCourseFilter('courseDuration', 'All durations', COURSES_DATA.map(course => course.duration));
        populateCourseFilter('courseAvailability', 'All availability', Object.values(COURSE_AVAILABILITY));
    }

    function makeCourseEmptyState(title, description, actions = []) {
        const box = document.createElement('div');
        box.className = 'catalogue-empty-state';
        const heading = document.createElement('h3');
        heading.textContent = title;
        const copy = document.createElement('p');
        copy.textContent = description;
        box.append(heading, copy);
        if (actions.length) {
            const actionRow = document.createElement('div');
            actionRow.className = 'catalogue-empty-actions';
            actions.forEach(action => actionRow.append(action));
            box.append(actionRow);
        }
        return box;
    }

    function coursePageButton(label, page, className = 'btn btn-secondary') {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.textContent = label;
        button.addEventListener('click', () => navigateTo(page));
        return button;
    }

    function renderCourses() {
        const container = document.getElementById('courseCardContainer');
        const countDisplay = document.getElementById('resultCount');
        if (!container) return;

        if (courseLoadState === 'error') return;
        if (courseLoadState === 'loading') {
            container.replaceChildren(Object.assign(document.createElement('p'), { className: 'no-courses', textContent: 'Loading published courses…' }));
            if (countDisplay) countDisplay.textContent = 'Loading published courses…';
            return;
        }
        if (!COURSES_DATA.length) {
            if (countDisplay) countDisplay.textContent = 'No published courses yet';
            container.replaceChildren(makeCourseEmptyState(
                'We’re preparing the next learning experience.',
                'The course catalogue is being updated. Explore ETI programmes, connect with the community or contact our team about future learning opportunities.',
                [coursePageButton('Explore our programmes', 'programs', 'btn btn-primary'), coursePageButton('Contact ETI', 'contact'), (() => { const link = document.createElement('a'); link.className = 'btn btn-secondary'; link.href = 'https://t.me/eloratechinstitute'; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Join the ETI Community'; return link; })()]
            ));
            return;
        }

        const query = courseQuery.trim().toLowerCase();
        const filtered = COURSES_DATA.filter(course => {
            const availability = courseAvailability(course);
            const searchable = [course.name, course.description, course.category, course.level, ...(course.tags || [])].join(' ').toLowerCase();
            return (!courseFilters.category || course.category === courseFilters.category)
                && (!courseFilters.level || course.level === courseFilters.level)
                && (!courseFilters.format || course.format === courseFilters.format)
                && (!courseFilters.duration || course.duration === courseFilters.duration)
                && (!courseFilters.availability || availability.label === courseFilters.availability)
                && (!query || searchable.includes(query));
        });
        container.replaceChildren();
        if (countDisplay) countDisplay.textContent = `${filtered.length} ${filtered.length === 1 ? 'course' : 'courses'}${courseFilters.availability && cohortLoadState === 'loading' ? ' · checking cohort availability' : ''}`;
        if (!filtered.length) {
            const clear = document.createElement('button');
            clear.type = 'button';
            clear.className = 'btn btn-secondary';
            clear.textContent = 'Clear filters';
            clear.addEventListener('click', () => {
                courseQuery = '';
                Object.keys(courseFilters).forEach(key => { courseFilters[key] = ''; });
                const search = document.getElementById('courseSearch');
                if (search) search.value = '';
                ['courseCategory', 'courseLevel', 'courseFormat', 'courseDuration', 'courseAvailability'].forEach(id => {
                    const select = document.getElementById(id);
                    if (select) select.value = '';
                });
                renderCourses();
            });
            container.append(makeCourseEmptyState('No courses match those filters.', 'Try another skill, technology or learning area.', [clear]));
            if (countDisplay) countDisplay.textContent = 'No matching courses';
            return;
        }

        for (const course of filtered) {
            const card = document.createElement('article');
            card.className = 'course-card';
            const category = document.createElement('span');
            category.className = 'course-badge';
            category.textContent = course.category || 'ETI programme';
            const title = document.createElement('h3');
            title.textContent = course.name;
            const description = document.createElement('p');
            description.textContent = course.description || 'Explore the course page for its learning details and requirements.';
            const details = document.createElement('dl');
            details.className = 'course-details';
            [[ 'Experience level', course.level ], [ 'Format', course.format ], [ 'Duration', course.duration ]].forEach(([label, value]) => {
                if (!value) return;
                const group = document.createElement('div');
                const term = document.createElement('dt'); term.textContent = label;
                const detail = document.createElement('dd'); detail.textContent = value;
                group.append(term, detail); details.append(group);
            });
            const tags = document.createElement('div');
            tags.className = 'course-tags';
            (course.tags || []).slice(0, 6).forEach(value => {
                const tag = document.createElement('span'); tag.textContent = value; tags.append(tag);
            });
            const status = courseAvailability(course);
            const availability = document.createElement('p');
            availability.className = `course-availability availability-${status.key}`;
            availability.textContent = status.label;
            const link = document.createElement('a');
            link.className = 'btn btn-primary btn-sm';
            link.href = `https://cohort.eloratechinstitute.com/courses/${encodeURIComponent(course.id)}`;
            link.textContent = 'Explore course';
            card.append(category, title, description, details);
            if (tags.childElementCount) card.append(tags);
            card.append(availability, link);
            container.append(card);
        }
    }

    function renderCourseLoadError() {
        const container = document.getElementById('courseCardContainer');
        const countDisplay = document.getElementById('resultCount');
        if (!container) return;
        if (countDisplay) countDisplay.textContent = 'Could not load courses';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'btn btn-primary';
        retry.textContent = 'Try again';
        retry.addEventListener('click', initCourses);
        container.replaceChildren(makeCourseEmptyState(
            'We couldn’t load the catalogue right now.',
            'Please try again. If the problem continues, contact ETI and we’ll help you find current programme information.',
            [retry, coursePageButton('Contact ETI', 'contact')]
        ));
    }

    async function initCourses() {
        const container = document.getElementById('courseCardContainer');
        if (!container) return;
        const search = document.getElementById('courseSearch');
        if (search && !search.dataset.bound) {
            search.dataset.bound = 'true';
            search.addEventListener('input', () => { courseQuery = search.value; renderCourses(); });
        }
        [['courseCategory', 'category'], ['courseLevel', 'level'], ['courseFormat', 'format'], ['courseDuration', 'duration'], ['courseAvailability', 'availability']].forEach(([id, key]) => {
            const select = document.getElementById(id);
            if (select && !select.dataset.bound) {
                select.dataset.bound = 'true';
                select.addEventListener('change', () => { courseFilters[key] = select.value; renderCourses(); });
            }
        });
        courseLoadState = 'loading';
        renderCourses();
        try {
            const response = await fetch('/api/courses', { cache: 'no-store' });
            if (!response.ok) throw new Error('Course catalogue unavailable');
            const body = await response.json();
            if (!Array.isArray(body.courses)) throw new Error('Invalid course catalogue');
            COURSES_DATA = body.courses.filter(course => course && course.id && course.name).map(course => ({
                ...course,
                category: course.category || 'Other',
                level: course.level || '',
                format: course.format || '',
                duration: course.duration || '',
                tags: Array.isArray(course.tags) ? course.tags : []
            }));
            courseLoadState = 'loaded';
            setCourseFilters();
            const updated = document.querySelector('[data-catalogue-updated]');
            if (updated) updated.textContent = `Live listings refreshed ${new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())}`;
            renderCourses();
        } catch {
            courseLoadState = 'error';
            renderCourseLoadError();
        }
    }

    function initPrintCatalogue() {
        document.querySelectorAll('[data-print-catalogue]').forEach(button => {
            button.addEventListener('click', () => {
                if (courseLoadState === 'loading') {
                    showToast('The live catalogue is still loading. Please try again in a moment.', 'info');
                    return;
                }
                if (courseLoadState === 'error') {
                    showToast('The live catalogue could not be loaded. Try again before saving it.', 'error');
                    return;
                }
                window.print();
            });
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

    function updateCohortSummary(cohorts, state = 'loaded') {
        const summary = document.querySelector('[data-cohort-summary]');
        const availability = document.querySelector('[data-cohort-availability]');
        if (state !== 'loaded') {
            if (summary) summary.textContent = 'Cohort availability unavailable';
            if (availability) availability.textContent = 'We could not load cohort dates or application status. Please retry.';
            return;
        }
        const openCount = cohorts.filter(cohort => cohort.status === 'open' && cohort.applicationUrl).length;
        const upcomingCount = cohorts.filter(cohort => cohort.status !== 'completed').length;
        if (summary) summary.textContent = openCount ? `${openCount} ${openCount === 1 ? 'Cohort' : 'Cohorts'} Open` : upcomingCount ? 'Upcoming Cohorts' : 'Explore ETI Cohorts';
        if (availability) availability.textContent = openCount
            ? `Applications are open for ${openCount} ${openCount === 1 ? 'cohort' : 'cohorts'}. Explore the listings for dates, format and fees.`
            : upcomingCount ? 'Explore upcoming cohorts and check each listing for dates, format and fees.'
                : 'Explore ETI programmes and check back for newly published cohort dates.';
    }

    async function renderCohorts() {
        const container = document.getElementById('cohortsContainer');
        if (!container) return;
        container.textContent = 'Loading upcoming cohorts…';
        cohortLoadState = 'loading';
        renderCourses();
        let cohorts;
        try {
            cohorts = await getCohorts();
        } catch {
            cohortLoadState = 'error';
            COURSE_COHORTS = [];
            updateCohortSummary([], 'error');
            const retry = document.createElement('button');
            retry.type = 'button';
            retry.className = 'btn btn-primary';
            retry.textContent = 'Try again';
            retry.addEventListener('click', renderCohorts);
            const message = makeCourseEmptyState('We couldn’t load cohort information right now.', 'Course availability and application dates could not be checked. Please try again.', [retry]);
            container.replaceChildren(message);
            renderCourses();
            return;
        }
        COURSE_COHORTS = cohorts;
        const hasCourseLinks = cohorts.every(cohort => Object.hasOwn(cohort, 'curriculumId'));
        cohortLoadState = hasCourseLinks ? 'loaded' : 'unavailable';
        updateCohortSummary(cohorts, 'loaded');
        container.replaceChildren();
        if (!cohorts.length) {
            const community = document.createElement('a');
            community.className = 'btn btn-primary';
            community.href = 'https://t.me/eloratechinstitute';
            community.target = '_blank';
            community.rel = 'noopener noreferrer';
            community.textContent = 'Join the ETI Community';
            container.append(makeCourseEmptyState('No new cohorts have been announced yet.', 'We’re preparing future learning opportunities. Join the ETI Community for programme announcements and registration dates.', [community]));
            renderCourses();
            return;
        }
        function element(tag, className, text) {
            const node = document.createElement(tag);
            node.className = className;
            if (text) node.textContent = text;
            return node;
        }
        for (const cohort of cohorts) {
            const card = element('article', 'cohort-card');
            const status = Object.hasOwn(COHORT_STATUS_LABELS, cohort.status) ? cohort.status : 'coming';
            card.append(element('span', 'cohort-status status-' + (status === 'completed' ? 'full' : status), COHORT_STATUS_LABELS[status]));
            card.append(element('span', 'cohort-program', cohort.program));
            card.append(element('h3', '', cohort.title));
            if (cohort.description) card.append(element('p', 'cohort-desc', cohort.description));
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
            card.append(actions);
            container.append(card);
        }
        renderCourses();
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
                const body = Object.entries(payload).map(([key, value]) => `${key}: ${value || 'Not provided'}`).join('\n');
                window.location.href = 'mailto:eloratechinstitute@gmail.com?subject=' + encodeURIComponent('ETI project enquiry: ' + payload.service) + '&body=' + encodeURIComponent(body);
                showToast('Your email app should open with your enquiry. Please send the email to complete your request.', 'info');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            }
        });
    }

    // --- Initialise all ---
    const footerYear = document.getElementById('footerYear');
    if (footerYear) footerYear.textContent = String(new Date().getFullYear());
    initFromHash();
    initFaqSearch();
    initCourses();
    initPrintCatalogue();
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
