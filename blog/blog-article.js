(() => {
    const normalizeText = (element) => element?.textContent?.replace(/\s+/g, ' ').trim() || '';

    const slugify = (text) => text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section';

    const formatDate = (date) => {
        const parsed = new Date(`${date}T00:00:00Z`);
        if (Number.isNaN(parsed.getTime())) return null;
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        }).format(parsed);
    };

    const setDate = (element, value) => {
        if (!element || !value) return;
        const formattedDate = formatDate(value);
        if (!formattedDate) {
            console.error(`Invalid blog article date: ${value}`);
            return;
        }
        element.dateTime = value;
        element.textContent = formattedDate;
    };

    const buildTableOfContents = (article, list) => {
        if (!list) return;
        const headings = [...article.querySelectorAll('h2')];
        const usedIds = new Set([...article.querySelectorAll('[id]')].map((element) => element.id));

        headings.forEach((heading, index) => {
            if (!heading.id) {
                const baseId = slugify(normalizeText(heading));
                let id = baseId;
                let suffix = 2;
                while (usedIds.has(id)) {
                    id = `${baseId}-${suffix}`;
                    suffix += 1;
                }
                heading.id = id;
                usedIds.add(id);
            }

            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = `#${heading.id}`;
            link.textContent = `${String(index + 1).padStart(2, '0')}. ${normalizeText(heading)}`;
            item.append(link);
            list.append(item);
        });
    };

    const addAuthorBox = (main, box) => {
        if (!box) return;
        const name = main.dataset.authorName;
        const jobTitle = main.dataset.authorJobTitle;
        const bio = main.dataset.authorBio;
        const secondaryBio = main.dataset.authorBioSecondary;
        const expertise = main.dataset.authorExpertise;
        const linkedin = main.dataset.authorLinkedin;
        if (!name || !jobTitle || !bio || !secondaryBio || !expertise || !linkedin) {
            console.error('Blog author metadata is incomplete. Set the name, job title, both bio paragraphs, expertise, and LinkedIn URL.');
            return;
        }

        const avatar = document.createElement('div');
        avatar.className = 'blog-author-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = name.charAt(0).toUpperCase();

        const details = document.createElement('div');
        const heading = document.createElement('h2');
        heading.textContent = 'About the Author';
        const authorName = document.createElement('h3');
        authorName.className = 'mt-2 text-sm font-bold text-slate-800';
        authorName.textContent = name;
        const authorRole = document.createElement('p');
        authorRole.className = 'mt-1 text-xs font-semibold text-amber-700';
        authorRole.textContent = jobTitle;
        const biography = document.createElement('p');
        biography.textContent = bio;
        const secondaryBiography = document.createElement('p');
        secondaryBiography.textContent = secondaryBio;
        const profile = document.createElement('a');
        profile.href = linkedin;
        profile.target = '_blank';
        profile.rel = 'nofollow noopener noreferrer';
        profile.className = 'inline-block mt-3 text-sm font-semibold text-amber-700 hover:text-amber-800';
        profile.textContent = 'Connect on LinkedIn';

        details.append(heading, authorName, authorRole, biography, secondaryBiography, profile);
        box.replaceChildren(avatar, details);
    };

    const findSection = (article, selector, headingPattern) => {
        if (selector) {
            const selectedSection = article.querySelector(selector);
            if (selectedSection) return selectedSection;
        }
        return [...article.querySelectorAll('section')].find((section) =>
            headingPattern.test(normalizeText(section.querySelector('h2')))
        );
    };

    const buildSchema = (main, article, title) => {
        const canonical = document.querySelector('link[rel="canonical"]')?.href;
        const description = document.querySelector('meta[name="description"]')?.content;
        const image = document.querySelector('meta[property="og:image"]')?.content;
        const published = main.dataset.published;
        const updated = main.dataset.updated;
        const authorName = main.dataset.authorName;
        const authorJobTitle = main.dataset.authorJobTitle;
        const authorBio = main.dataset.authorBio;
        const authorBioSecondary = main.dataset.authorBioSecondary;
        const authorExpertise = main.dataset.authorExpertise;
        const authorLinkedin = main.dataset.authorLinkedin;
        if (!canonical || !description || !image || !formatDate(published) || !formatDate(updated)
            || !authorName || !authorJobTitle || !authorBio || !authorBioSecondary || !authorExpertise || !authorLinkedin) {
            console.error('Cannot generate article schema: check the canonical URL, description, image, publication dates, and author metadata.');
            return;
        }

        const howToSection = findSection(article, main.dataset.howtoSection, /\bhow to\b|step-by-step/i);
        const faqSection = findSection(article, main.dataset.faqSection, /frequently asked questions|\bfaqs?\b/i);
        const steps = howToSection ? [...howToSection.querySelectorAll('h3')].map((heading) => ({
            '@type': 'HowToStep',
            name: normalizeText(heading),
            text: normalizeText(heading.parentElement?.querySelector('p'))
                || normalizeText(heading.nextElementSibling)
        })).filter((step) => step.name && step.text) : [];
        const questions = faqSection ? [...faqSection.querySelectorAll('button')].map((button) => {
            const question = normalizeText(button.querySelector('span'));
            const answer = normalizeText(button.parentElement?.querySelector('.accordion-content'));
            return question && answer ? {
                '@type': 'Question',
                name: question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: answer
                }
            } : null;
        }).filter(Boolean) : [];
        const graph = [{
            '@type': 'Article',
            '@id': `${canonical}#article`,
            headline: title,
            description,
            image,
            datePublished: published,
            dateModified: updated,
            author: {
                '@type': 'Person',
                name: authorName,
                jobTitle: authorJobTitle,
                url: authorLinkedin,
                sameAs: [authorLinkedin],
                description: `${authorBio} ${authorBioSecondary}`,
                knowsAbout: authorExpertise.split(',').map((item) => item.trim()).filter(Boolean)
            },
            publisher: {
                '@type': 'Organization',
                name: 'Bitumen Calculator',
                url: `${window.location.origin}/`,
                logo: {
                    '@type': 'ImageObject',
                    url: new URL('/Logo.png', window.location.origin).href
                }
            },
            mainEntityOfPage: canonical
        }];

        if (steps.length) {
            graph.push({
                '@type': 'HowTo',
                '@id': `${canonical}#how-to`,
                name: normalizeText(howToSection.querySelector('h2')) || title,
                description: normalizeText(howToSection.querySelector('p')),
                image,
                step: steps
            });
        } else {
            console.error('Article schema: add an h2 How-To section with h3 steps and a paragraph for each step.');
        }

        if (questions.length) {
            graph.push({
                '@type': 'FAQPage',
                '@id': `${canonical}#faq`,
                mainEntity: questions
            });
        } else {
            console.error('Article schema: add a FAQ section with question buttons and answer paragraphs.');
        }

        const schemaScript = document.createElement('script');
        schemaScript.type = 'application/ld+json';
        schemaScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
        document.head.append(schemaScript);
    };

    const initializeBlogArticle = () => {
        const main = document.querySelector('main[data-published][data-updated]');
        const article = main?.querySelector('[data-article-content]');
        const title = normalizeText(article?.querySelector('h1')) || normalizeText(document.querySelector('h1'));
        if (!main || !article || !title) return;

        setDate(main.querySelector('[data-article-published]'), main.dataset.published);
        setDate(main.querySelector('[data-article-updated]'), main.dataset.updated);

        const wordCount = normalizeText(article).split(/\s+/).filter(Boolean).length;
        const readingTime = Math.max(1, Math.ceil(wordCount / 200));
        const readingTimeElement = main.querySelector('[data-reading-time]');
        if (readingTimeElement) readingTimeElement.textContent = `${readingTime} min read`;

        buildTableOfContents(article, main.querySelector('[data-toc-list]'));
        addAuthorBox(main, main.querySelector('[data-author-box]'));
        buildSchema(main, article, title);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeBlogArticle, { once: true });
    } else {
        initializeBlogArticle();
    }
})();
