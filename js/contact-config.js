const inquiryConfig = (() => {
    'use strict';

    // Web3Forms public form access key. To replace it, paste your new key here
    // in place of the current value. The unconfigured value is YOUR_WEB3FORMS_ACCESS_KEY.
    const accessKey = '9c197034-cf5a-4325-9c30-79c25ffb6c54';

    const budgetThresholds = [500, 750, 1000, 1500, 2000];
    const steps = ['Select Service', 'Project Details', 'Budget & Timeline', 'Contact Details', 'Review & Submit'];
    const field = (id, label, type = 'text', options = {}) => ({id, label, type, ...options});
    const select = (id, label, choices, options) => field(id, label, 'select', {choices, ...options});
    const area = (id, label, options) => field(id, label, 'textarea', options);
    const brandName = field('brand', 'Brand / Business name');
    const industry = field('industry', 'Industry');
    const projectName = field('project', 'Project name');

    const services = {
        book: {
            name: 'Book Cover Design', icon: 'book', packages: [
                {id: 'ebook', name: 'eBook Cover', price: 250},
                {id: 'print', name: 'Full Wrap Cover (Print Ready)', price: 400},
                {id: 'both', name: 'Full Wrap + eBook Cover', price: 500}
            ],
            fields: [
                select('binding', 'What type of printed book are you publishing?', ['Paperback', 'Hardcover', 'Both paperback and hardcover', 'Not decided yet'], {when: d => ['print', 'both'].includes(d.package)}),
                select('platform', 'Publishing platform', ['Amazon KDP', 'IngramSpark', 'Lulu', 'Independent Publisher', 'Other', 'Not decided yet'], {optional: true, when: d => ['print', 'both'].includes(d.package)}),
                field('title', 'Book title'),
                field('author', 'Author name'),
                select('genre', 'Book genre', ['Fantasy', 'Dark Fantasy', 'Horror', 'Thriller', 'Mystery & Crime', 'Science Fiction', 'Romance', 'Adventure', 'Historical Fiction', 'Young Adult', "Children's Fiction", 'Non-fiction', 'Other']),
                area('synopsis', 'What is your book about?'),
                area('direction', 'What do you envision for your cover?')
            ]
        },
        environment: {
            name: 'Environment Concept Art', price: 300, icon: 'landscape',
            note: 'I specialize in fully rendered environment concept art.',
            fields: [
                projectName,
                select('projectType', 'Project type', ['Video Game', 'Film / Television', 'Book / Publishing', 'Tabletop Game', 'Personal Project', 'Other']),
                field('quantity', 'Number of environments', 'number'),
                area('world', 'Tell me about your world.'),
                area('direction', 'Describe your desired environment.')
            ]
        },
        illustration: {
            name: 'Custom Illustration', price: 250, icon: 'pen',
            fields: [
                select('illustrationType', 'Illustration type', ['Poster & Art Print', 'Editorial Illustration', 'Advertising & Marketing', 'Other']),
                projectName,
                select('use', 'Intended use', ['Personal', 'Commercial']),
                field('quantity', 'Number of illustrations', 'number'),
                area('direction', 'Describe your illustration idea.')
            ]
        },
        album: {
            name: 'Album Cover Design', icon: 'disc', packages: [
                {id: 'digital', name: 'Digital Album Cover', price: 250},
                {id: 'physical', name: 'Physical Album Cover (Front & Back, Print Ready)', price: 400}
            ],
            fields: [
                select('format', 'Physical format', ['CD', 'Vinyl', 'Both', 'Other'], {when: d => d.package === 'physical'}),
                field('artist', 'Artist / Band name'),
                field('title', 'Release title'),
                select('release', 'Release type', ['Single', 'EP', 'Album']),
                field('genre', 'Music genre'),
                field('music', 'Link to your music', 'url', {optional: true, placeholder: 'https://'}),
                area('direction', 'Describe your visual direction.'),
                area('extras', 'Additional deliverables', {optional: true, placeholder: 'Do you need any additional artwork or materials? Let me know here...', hint: 'Additional deliverables will be considered in your personalized quote.'})
            ]
        },
        logo: {
            name: 'Logo Design', price: 200, icon: 'diamond',
            fields: [
                brandName, industry,
                select('status', 'Is this a new logo or a redesign?', ['New logo', 'Redesign']),
                select('style', 'Preferred visual style', ['Minimalist', 'Modern', 'Vintage', 'Illustrative', 'Other', 'Not sure yet']),
                area('vision', 'Tell me about your brand.')
            ]
        },
        branding: {
            name: 'Branding & Visual Identity', price: 700, icon: 'grid',
            fields: [
                brandName, industry,
                select('status', 'New brand or rebranding?', ['New brand', 'Rebranding']),
                area('vision', 'Tell me about your brand and vision.'),
                field('deliverables', 'What does your brand need?', 'multi', {
                    choices: ['Logo Design', 'Logo Variations', 'Business Cards', 'Color Palette', 'Typography System', 'Flyers & Leaflets', 'Brochures', 'Posters', 'Letterhead', 'Social Media Templates', 'Brand Guidelines', 'Other'],
                    count: true, optional: true
                }),
                area('other', 'Describe your additional requirements', {when: d => Array.isArray(d.deliverables) && d.deliverables.includes('Other')})
            ]
        },
        steam: {
            name: 'Steam Capsule Art', price: 200, icon: 'game',
            fields: [
                field('title', 'Game title'),
                field('genre', 'Game genre'),
                area('about', 'Tell me about your game.'),
                area('direction', 'Describe your desired artwork.'),
                field('assets', 'Which assets do you need?', 'multi', {
                    choices: ['Main Capsule', 'Header Capsule', 'Small Capsule', 'Vertical Capsule', 'Library Assets'],
                    selectAll: 'Complete Steam Capsule Package',
                    hint: 'Your quote will reflect the assets you select.'
                })
            ]
        },
        other: {
            name: 'Other Projects', price: null, icon: 'dots',
            fields: [area('about', 'Tell me about your project.')]
        }
    };

    const references = area('references', 'Visual references', {
        optional: true, placeholder: 'Pinterest, Google Drive, Dropbox or other reference links...'
    });
    const contactFields = [
        field('name', 'Full name', 'text', {autocomplete: 'name'}),
        field('email', 'Email address', 'email', {autocomplete: 'email'}),
        field('company', 'Company / Studio / Publisher', 'text', {optional: true, autocomplete: 'organization'}),
        area('more', 'Additional information', {optional: true})
    ];

    return {accessKey, budgetThresholds, steps, services, references, contactFields};
})();
