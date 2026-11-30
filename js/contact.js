(() => {
    'use strict';

    const {accessKey, budgetThresholds, steps, services, references, contactFields} = inquiryConfig;

    const byId = id => document.getElementById(id);
    const form = byId('inquiry-form');
    const panel = byId('inquiry-panel');
    const next = byId('inquiry-next');
    const back = byId('inquiry-back');
    const error = byId('inquiry-error');
    const clear = byId('inquiry-clear');
    const menu = byId('contact-menu');
    const menuButton = document.querySelector('.contact-page .hamburger');
    const draftKey = 'towerjunkieart-inquiry-v1';
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0});
    const flexible = 'My deadline is flexible';
    const specific = 'I have a specific deadline';
    const timelineFields = [
        {id: 'timeline', label: 'When do you need your project completed?', type: 'radio', choices: [flexible, specific]},
        {id: 'deadline', label: 'Project deadline', type: 'date', when: d => d.timeline === specific}
    ];
    const icons = {
        book: 'M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4z M12 6v15',
        landscape: 'M3 4h18v16H3z M3 17l6-7 4 5 3-3 5 5 M16 8h1',
        pen: 'M4 20l1-5L16 4l4 4L9 19z M13 7l4 4',
        disc: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
        diamond: 'M3 10l4-6h10l4 6-9 10z M3 10h18 M10 4l-2 6 4 10 4-10-2-6',
        grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
        game: 'M5 7h14l3 8-2 3-5-3H9l-5 3-2-3z M7 9v5 M4.5 11.5h5 M17 10h1 M19 13h1',
        dots: 'M4 12h2 M11 12h2 M18 12h2'
    };
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
    const clean = value => String(value ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
    const blank = () => ({step: 0, service: '', details: {}, contact: {}, timeline: {}});
    let state = blank();
    let sending = false;

    function setMenu(show) {
        menu.classList.toggle('active', show);
        menuButton.classList.toggle('open', show);
        menuButton.setAttribute('aria-expanded', String(show));
        menuButton.setAttribute('aria-label', show ? 'Close menu' : 'Open menu');
        byId('main-content').inert = show;
        document.querySelector('.site-footer').inert = show;
        if (show) menu.querySelector('a').focus();
    }
    menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('active')));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('active')) {
            setMenu(false);
            menuButton.focus();
        }
    });
    matchMedia('(max-width: 768px)').addEventListener('change', event => {
        if (!event.matches) setMenu(false);
    });

    function restore() {
        try {
            const saved = JSON.parse(localStorage.getItem(draftKey));
            if (saved && Number.isInteger(saved.step) && saved.step >= 0 && saved.step < steps.length &&
                (!saved.service || Object.hasOwn(services, saved.service))) {
                state = {...blank(), ...saved};
                if (state.step > 0 && !state.service) state.step = 0;
                clear.hidden = false;
            }
        } catch {
            // The form remains usable when browser storage is unavailable.
        }
    }
    function save() {
        try {
            localStorage.setItem(draftKey, JSON.stringify(state));
            clear.hidden = false;
            byId('inquiry-draft-status').textContent = '';
        } catch {
            byId('inquiry-draft-status').textContent = 'Draft saving is unavailable in this browser.';
        }
    }
    function clearDraft() {
        try {
            localStorage.removeItem(draftKey);
            return true;
        } catch {
            byId('inquiry-draft-status').textContent = 'Your browser could not remove the saved draft.';
            return false;
        }
    }

    const service = () => services[state.service];
    const details = (id = state.service) => state.details[id] ?? {};
    const packageFor = (id = state.service) => services[id]?.packages?.find(option => option.id === details(id).package);
    function startingPrice(id = state.service) {
        const selected = services[id];
        if (!selected) return null;
        return selected.packages ? packageFor(id)?.price ?? Math.min(...selected.packages.map(item => item.price)) : selected.price;
    }
    const priceLabel = price => price === null ? 'Custom quote' : 'From ' + usd.format(price);
    function budgetChoices() {
        let lower = startingPrice();
        const end = budgetThresholds.at(-1);
        const ranges = [];
        if (lower === null) {
            lower = budgetThresholds[0];
            ranges.push('Under ' + usd.format(lower));
        }
        for (const threshold of budgetThresholds.filter(amount => amount > lower)) {
            ranges.push(usd.format(lower) + '–' + usd.format(threshold - 1));
            lower = threshold;
        }
        ranges.push(usd.format(Math.max(lower, end)) + '+');
        return ranges;
    }
    const budgetField = () => ({id: 'budget', label: 'What is your estimated budget?', type: 'select', choices: budgetChoices()});
    const projectFields = () => [
        ...(service()?.packages ? [{id: 'package', label: 'Cover package', type: 'select', choices: service().packages.map(option => ({
            id: option.id, name: option.name + ' — ' + priceLabel(option.price)
        }))}] : []),
        ...(service()?.fields ?? []),
        references
    ];
    function today() {
        const now = new Date();
        return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    }
    const fieldName = f => 'inquiry-' + f.id;
    const visible = (f, data) => !f.when || f.when(data);

    function renderField(f, data) {
        const name = fieldName(f);
        const value = data[f.id] ?? '';
        const required = f.optional ? '' : ' required';
        const hint = f.hint ? '<p class="inquiry-hint" id="' + name + '-hint">' + escape(f.hint) + '</p>' : '';
        const described = f.hint ? ' aria-describedby="' + name + '-hint"' : '';
        const label = escape(f.label) + (f.optional ? ' <small>(optional)</small>' : '');
        const wrap = (html, wide = false) => '<div class="inquiry-field' + (wide ? ' inquiry-wide' : '') + (f.when ? ' inquiry-conditional' : '') +
            '" data-field="' + f.id + '"' + (visible(f, data) ? '' : ' hidden') + '>' + html + '</div>';
        if (f.type === 'multi' || f.type === 'radio') {
            const multi = f.type === 'multi';
            const selected = Array.isArray(value) ? value : [];
            const opts = f.choices.map(choice => '<label class="inquiry-choice"><input type="' + (multi ? 'checkbox' : 'radio') +
                '" name="' + name + '" value="' + escape(choice) + '"' + ((multi ? selected.includes(choice) : value === choice) ? ' checked' : '') +
                (multi ? '' : required) + '><span>' + escape(choice) + '</span></label>');
            if (f.selectAll) opts.unshift('<label class="inquiry-choice inquiry-wide"><input type="checkbox" data-select-all="' + f.id + '"><span>' + escape(f.selectAll) + '</span></label>');
            return wrap('<fieldset' + described + '><legend>' + label + '</legend>' + hint +
                '<div class="inquiry-options">' + opts.join('') + '</div>' +
                (f.count ? '<p class="inquiry-hint" data-count="' + f.id + '" role="status"></p>' : '') + '</fieldset>', true);
        }
        let input;
        const attrs = ' id="' + name + '" name="' + name + '"' + required + described +
            (f.placeholder ? ' placeholder="' + escape(f.placeholder) + '"' : '') +
            (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : '');
        if (f.type === 'select') {
            const opts = f.choices.map(option => {
                const id = option.id ?? option;
                return '<option value="' + escape(id) + '"' + (value === id ? ' selected' : '') + '>' + escape(option.name ?? option) + '</option>';
            });
            input = '<select' + attrs + '><option value="">Choose an option</option>' + opts.join('') + '</select>';
        } else if (f.type === 'textarea') {
            input = '<textarea' + attrs + ' rows="4" maxlength="5000">' + escape(value) + '</textarea>';
        } else {
            input = '<input type="' + f.type + '"' + attrs + ' value="' + escape(value) + '"' +
                (f.type === 'number' ? ' min="1" step="1"' : f.type === 'date' ? ' min="' + today() + '"' : ' maxlength="254"') + '>';
        }
        return wrap('<label for="' + name + '">' + label + '</label>' + input + hint, f.type === 'textarea');
    }

    function updateConditions(root, fields, data) {
        for (const f of fields) {
            const group = root.querySelector('[data-field="' + f.id + '"]');
            const active = visible(f, data);
            group.hidden = !active;
            group.querySelectorAll('input, textarea, select').forEach(input => { input.disabled = !active; });
            if (f.type !== 'multi') continue;
            const selected = Array.isArray(data[f.id]) ? data[f.id] : [];
            const count = group.querySelector('[data-count]');
            if (count) count.textContent = selected.length + ' selected';
            const master = group.querySelector('[data-select-all]');
            if (master) {
                master.checked = selected.length === f.choices.length;
                master.indeterminate = selected.length > 0 && !master.checked;
            }
        }
    }

    function rows(fields, data) {
        return fields.filter(f => visible(f, data)).flatMap(f => {
            const value = data[f.id];
            const text = Array.isArray(value) ? value.join(', ') : clean(value);
            return text ? [[f.label, text]] : [];
        });
    }
    function review() {
        const chosen = service();
        const selectedPackage = packageFor();
        const price = startingPrice();
        const project = [
            ...(selectedPackage ? [['Cover package', selectedPackage.name]] : []),
            ...rows([...(chosen?.fields ?? []), references], details())
        ];
        return [
            {title: 'Service', edit: 0, rows: [['Selected service', chosen?.name ?? '']]},
            {title: 'Project details', edit: 1, rows: project},
            {title: 'Budget & timeline', edit: 2, rows: [
                ['Starting price', price === null ? 'Custom quote' : usd.format(price) + ' USD'],
                ...rows([budgetField()], state.timeline).map(([, value]) => ['Estimated budget', value]),
                ['Deadline', state.timeline.timeline === specific ? state.timeline.deadline : state.timeline.timeline]
            ]},
            {title: 'Contact details', edit: 3, rows: rows(contactFields, state.contact)}
        ];
    }

    function stepContent(step) {
        if (step === 0) {
            return '<p class="inquiry-hint">All prices are in USD.</p><fieldset><legend class="inquiry-sr">Choose a service</legend><div class="inquiry-cards">' +
                Object.entries(services).map(([id, item]) =>
                    '<label class="inquiry-card"><input type="radio" name="service" value="' + id + '" required' + (state.service === id ? ' checked' : '') + '>' +
                    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[item.icon] + '"/></svg><span><strong>' +
                    escape(item.name) + '</strong><small>' + priceLabel(item.packages ? Math.min(...item.packages.map(option => option.price)) : item.price) + '</small></span></label>'
                ).join('') + '</div></fieldset>';
        }
        if (step === 4) {
            return '<div class="inquiry-review">' + review().map(section => '<section><div class="inquiry-review-head"><h3>' +
                escape(section.title) + '</h3><button type="button" data-edit="' + section.edit + '" aria-label="Edit ' + escape(steps[section.edit]) +
                '">Edit</button></div><dl>' + section.rows.map(([label, value]) => '<div><dt>' + escape(label) + '</dt><dd>' +
                escape(value) + '</dd></div>').join('') + '</dl></section>').join('') +
                '</div><p class="inquiry-notice">Submitting this inquiry does not constitute a booking or payment obligation. Your final personalized quote will be provided via email.</p>';
        }
        const [fields, data] = fieldsFor(step);
        let intro = '';
        if (step === 1) {
            intro = '<p class="inquiry-hint">' + escape(service()?.name) + '</p>';
            if (service()?.note) intro += '<p class="inquiry-note">' + escape(service().note) + '</p>';
        }
        if (step === 2) {
            const price = startingPrice();
            intro = '<div class="inquiry-notice"><strong>' + (price === null ? 'Custom quote' : 'Starting price · ' + usd.format(price) + ' USD') +
                '</strong><p>Starting prices represent the minimum cost of each service. Final pricing is determined individually based on the scope, complexity and specific requirements of your project. A personalized quote will be provided via email.</p></div>';
        }
        return intro + '<div class="inquiry-fields">' + fields.map(f => renderField(f, data)).join('') + '</div>';
    }
    function fieldsFor(step) {
        if (step === 1) return [projectFields(), details()];
        if (step === 2) return [[budgetField(), ...timelineFields], state.timeline];
        if (step === 3) return [contactFields, state.contact];
        return [[], {}];
    }
    function render(focus = false) {
        byId('step-caption').textContent = 'Step ' + (state.step + 1) + ' of ' + steps.length;
        byId('inquiry-steps').innerHTML = steps.map((title, i) => '<li' + (i === state.step ? ' aria-current="step"' : '') +
            (i < state.step ? ' class="is-complete"' : '') + '>' + (i < state.step ?
                '<button type="button" data-edit="' + i + '">' + escape(title) + '</button>' : '<span>' + escape(title) + '</span>') + '</li>').join('');
        byId('inquiry-progress').style.setProperty('--step-progress', (state.step + 1) / steps.length);
        panel.innerHTML = '<h2 id="inquiry-step-title" tabindex="-1">' + (state.step === 3 ? 'Nice to meet you.' : escape(steps[state.step])) +
            '</h2>' + stepContent(state.step);
        updateConditions(panel, ...fieldsFor(state.step));
        back.hidden = state.step === 0;
        next.textContent = state.step === 4 ? 'Submit Project Inquiry' : 'Continue';
        error.textContent = '';
        if (focus) moveFocus(byId('inquiry-step-title'));
    }
    function moveFocus(element) {
        element.focus({preventScroll: true});
        element.scrollIntoView({block: 'start', behavior: motion.matches ? 'instant' : 'smooth'});
    }
    function go(step) {
        state.step = step;
        save();
        render(true);
    }
    function updateAnswer(target) {
        if (target.name === 'service') {
            const oldPrice = startingPrice();
            state.service = target.value;
            if (oldPrice !== startingPrice()) delete state.timeline.budget;
            error.textContent = '';
            save();
            return;
        }
        const [fields, data] = fieldsFor(state.step);
        const f = fields.find(item => fieldName(item) === target.name || item.id === target.dataset.selectAll);
        if (!f || target.disabled) return;
        if (state.step === 1) state.details[state.service] = data;
        const oldPrice = startingPrice();
        if (f.type === 'multi') {
            const inputs = [...panel.querySelectorAll('[name="' + fieldName(f) + '"]')];
            if (target.dataset.selectAll) inputs.forEach(input => {input.checked = target.checked;});
            data[f.id] = inputs.filter(input => input.checked).map(input => input.value);
        } else {
            data[f.id] = target.value;
        }
        if (f.id === 'package' && oldPrice !== startingPrice()) delete state.timeline.budget;
        target.setCustomValidity('');
        error.textContent = '';
        updateConditions(panel, fields, data);
        save();
    }
    form.addEventListener('input', event => updateAnswer(event.target));

    function invalidField(root, step) {
        if (step === 2) root.querySelector('[type="date"]').min = today();
        for (const input of root.querySelectorAll('input, textarea, select')) {
            if (input.disabled) continue;
            input.setCustomValidity('');
            if (input.required && ['text', 'textarea'].includes(input.type) && input.value && !clean(input.value)) {
                input.setCustomValidity('Please enter an answer.');
            }
            if (input.type === 'url' && input.value && !/^https?:\/\//i.test(input.value)) {
                input.setCustomValidity('Enter a web link beginning with https:// or http://.');
            }
            if (input.name === 'inquiry-assets' && !root.querySelector('[name="inquiry-assets"]:checked')) {
                input.setCustomValidity('Choose at least one asset.');
            }
            if (!input.validity.valid) return input;
        }
        return null;
    }
    function validate(step) {
        const current = state.step === step;
        const root = current ? panel : document.createElement('div');
        if (!current) {
            root.innerHTML = stepContent(step);
            updateConditions(root, ...fieldsFor(step));
        }
        if (!invalidField(root, step)) return true;
        if (!current) go(step);
        const input = invalidField(panel, step);
        error.textContent = input.validationMessage;
        input.reportValidity();
        return false;
    }
    function setBusy(busy) {
        sending = busy;
        form.setAttribute('aria-busy', String(busy));
        for (const button of byId('inquiry-wizard').querySelectorAll('button')) button.disabled = busy;
        next.textContent = busy ? 'Submitting…' : 'Submit Project Inquiry';
    }
    async function submitInquiry() {
        if (![0, 1, 2, 3].every(validate)) return;
        if (form.elements.botcheck.checked) {
            error.textContent = 'This inquiry could not be submitted. Please refresh and try again.';
            return;
        }
        if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
            error.textContent = 'Project inquiries are temporarily unavailable.';
            return;
        }
        const name = clean(state.contact.name).replace(/\s+/g, ' ');
        const email = clean(state.contact.email);
        // The review and the email share a source so conditional answers stay in sync.
        const message = review().map(section => section.title.toUpperCase() + '\n' +
            section.rows.map(([label, answer]) => label + ': ' + clean(answer)).join('\n')).join('\n\n');
        setBusy(true);
        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {'Content-Type': 'application/json', Accept: 'application/json'},
                body: JSON.stringify({
                    access_key: accessKey, from_name: 'TowerJunkieArt', name, email, replyto: email,
                    subject: 'Project inquiry — ' + service().name + ' — ' + name,
                    botcheck: false, message
                }),
                signal: AbortSignal.timeout(20000)
            });
            const result = await response.json();
            if (!response.ok || result.success !== true) {
                error.textContent = 'Your inquiry could not be submitted. Your answers are still here. Please try again in a moment.';
                return;
            }
            clearDraft();
            state = blank();
            byId('inquiry-intro').hidden = true;
            byId('inquiry-workspace').hidden = true;
            const success = byId('inquiry-success');
            success.hidden = false;
            moveFocus(success.querySelector('h1'));
        } catch {
            error.textContent = 'We couldn’t confirm submission. Your answers are still here. Check your connection before trying again.';
        } finally {
            setBusy(false);
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (sending) return;
        if (state.step === 4) void submitInquiry();
        else if (validate(state.step)) go(state.step + 1);
    });
    byId('inquiry-wizard').addEventListener('click', event => {
        const edit = event.target.closest('[data-edit]');
        if (edit && !sending) go(Number(edit.dataset.edit));
    });
    back.addEventListener('click', () => go(state.step - 1));
    clear.addEventListener('click', () => {
        if (!confirm('Clear your saved inquiry and start again?')) return;
        if (clearDraft()) {
            state = blank();
            form.reset();
            clear.hidden = true;
            byId('inquiry-draft-status').textContent = 'Saved draft cleared.';
            render(true);
        }
    });
    restore();
    render();
    byId('inquiry-wizard').hidden = false;
    byId('inquiry-unavailable').hidden = true;
})();
