(() => {
  const get = (id) => document.getElementById(id);
  function switcher(id, render) {
    const buttons = [...get(id).querySelectorAll('button')];
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          buttons.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
          render(i);
        }),
    );
    render(0);
  }
  {
    // Resume analysis that runs entirely in the browser. Pure functions, unit tested.

    // Canonical skill -> aliases (lowercase). Matching is whole-word.
    const SKILLS = {
      // languages
      JavaScript: ['javascript', 'js', 'es6', 'ecmascript'],
      TypeScript: ['typescript', 'ts'],
      Python: ['python'],
      Java: ['java'],
      'C++': ['c++', 'cpp'],
      'C#': ['c#', 'csharp'],
      Go: ['golang', 'go lang'],
      Rust: ['rust'],
      PHP: ['php'],
      Ruby: ['ruby'],
      Kotlin: ['kotlin'],
      Swift: ['swift'],
      SQL: ['sql'],
      HTML: ['html', 'html5'],
      CSS: ['css', 'css3'],
      Bash: ['bash', 'shell scripting'],
      // frontend
      React: ['react', 'react.js', 'reactjs'],
      'Next.js': ['next.js', 'nextjs'],
      Vue: ['vue', 'vue.js', 'vuejs'],
      Angular: ['angular'],
      Svelte: ['svelte'],
      Redux: ['redux'],
      'Tailwind CSS': ['tailwind', 'tailwindcss', 'tailwind css'],
      Sass: ['sass', 'scss'],
      Vite: ['vite'],
      Webpack: ['webpack'],
      'Three.js': ['three.js', 'threejs'],
      'Framer Motion': ['framer motion'],
      'Responsive design': ['responsive design', 'responsive', 'mobile-first', 'mobile first'],
      Accessibility: ['accessibility', 'a11y', 'wcag'],
      // backend
      'Node.js': ['node.js', 'nodejs', 'node'],
      Express: ['express', 'express.js', 'expressjs'],
      Django: ['django'],
      Flask: ['flask'],
      FastAPI: ['fastapi'],
      Spring: ['spring', 'spring boot'],
      'REST APIs': ['rest', 'rest api', 'rest apis', 'restful'],
      GraphQL: ['graphql'],
      PostgreSQL: ['postgresql', 'postgres'],
      MySQL: ['mysql'],
      MongoDB: ['mongodb', 'mongo'],
      SQLite: ['sqlite'],
      Redis: ['redis'],
      Supabase: ['supabase'],
      Firebase: ['firebase'],
      Prisma: ['prisma'],
      // cloud / devops
      AWS: ['aws', 'amazon web services'],
      Azure: ['azure'],
      GCP: ['gcp', 'google cloud'],
      Docker: ['docker'],
      Kubernetes: ['kubernetes', 'k8s'],
      'CI/CD': ['ci/cd', 'ci cd', 'continuous integration', 'github actions', 'gitlab ci', 'jenkins'],
      Git: ['git', 'github', 'gitlab'],
      Linux: ['linux'],
      Vercel: ['vercel'],
      Netlify: ['netlify'],
      Serverless: ['serverless', 'lambda'],
      // testing / quality
      Testing: ['testing', 'unit tests', 'unit testing', 'test-driven', 'tdd'],
      Jest: ['jest'],
      Vitest: ['vitest'],
      Cypress: ['cypress'],
      Playwright: ['playwright'],
      Performance: ['performance optimization', 'web vitals', 'lighthouse'],
      // data / AI
      'Machine learning': ['machine learning', 'ml'],
      Pandas: ['pandas'],
      NumPy: ['numpy'],
      'scikit-learn': ['scikit-learn', 'sklearn'],
      TensorFlow: ['tensorflow'],
      PyTorch: ['pytorch'],
      LLMs: ['llm', 'llms', 'openai', 'gemini', 'large language models', 'prompt engineering'],
      'Data structures': ['data structures', 'algorithms', 'dsa'],
      // design / product
      Figma: ['figma'],
      'UI/UX': ['ui/ux', 'ux', 'ui design', 'user experience', 'user interface'],
      SEO: ['seo'],
      // ways of working
      Agile: ['agile', 'scrum', 'kanban'],
      Communication: ['communication', 'communicate'],
      Teamwork: ['teamwork', 'collaboration', 'collaborate', 'cross-functional'],
      'Problem solving': ['problem solving', 'problem-solving'],
      Leadership: ['leadership', 'led a team', 'mentored', 'mentoring'],
      'Customer support': ['customer support', 'customer service', 'zendesk', 'helpdesk'],
    };

    const SECTIONS = {
      contact: /\b(email|phone|linkedin|github|@)\b/i,
      summary: /^\s*(summary|profile|about( me)?|objective)\s*$/im,
      experience: /^\s*((work|professional) )?(experience|employment|work history)\s*$/im,
      education: /^\s*(education|academics?|qualifications?)\s*$/im,
      skills: /^\s*((technical|key|core) )?skills(\s*&\s*tools)?\s*$/im,
      projects: /^\s*(projects?|personal projects|portfolio)\s*$/im,
    };

    const ACTION_VERBS = [
      'built',
      'created',
      'designed',
      'developed',
      'launched',
      'led',
      'improved',
      'reduced',
      'increased',
      'automated',
      'implemented',
      'shipped',
      'optimized',
      'migrated',
      'refactored',
      'delivered',
      'architected',
      'deployed',
      'integrated',
      'managed',
      'mentored',
      'owned',
      'scaled',
      'tested',
      'wrote',
      'analyzed',
      'resolved',
      'streamlined',
      'collaborated',
      'negotiated',
      'trained',
      'organized',
      'won',
      'achieved',
      'grew',
      'cut',
      'saved',
    ];
    const WEAK = [
      'responsible for',
      'worked on',
      'helped with',
      'duties included',
      'tasked with',
      'involved in',
      'assisted with',
      'various',
      'etc',
    ];

    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Whole-word matcher that also works for tokens like "c++", "next.js" and "ci/cd".
    const wordRe = (alias) => new RegExp(`(^|[^a-z0-9+#])${esc(alias)}(?=$|[^a-z0-9+#])`, 'i');

    function findSkills(text) {
      const t = ' ' + text.toLowerCase() + ' ';
      const found = new Set();
      for (const [skill, aliases] of Object.entries(SKILLS)) {
        // "go", "node", "rust" and "swift" are common words; require extra context for very short or ambiguous aliases
        if (aliases.some((a) => wordRe(a).test(t))) found.add(skill);
      }
      // reduce false positives for ambiguous words
      if (found.has('Go') && !/\bgolang\b|\bgo lang\b/i.test(text)) found.delete('Go');
      if (found.has('Java') && /\bjavascript\b/i.test(text) && !/\bjava\b(?!script)/i.test(text))
        found.delete('Java');
      if (found.has('CSS') && !wordRe('css').test(t.replace(/tailwind\s?css/g, ''))) found.delete('CSS');
      return found;
    }

    function contactInfo(text) {
      return {
        email: (text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [null])[0],
        phone: (text.match(/(\+?\d[\d\s().-]{8,}\d)/) || [null])[0],
        linkedin: /linkedin\.com\/in\/[\w-]+/i.test(text),
        github: /github\.com\/[\w-]+/i.test(text),
      };
    }

    function bullets(text) {
      return text
        .split(/\n/)
        .map((l) => l.trim())
        .filter((l) => /^([-•*▪◦]|\d+[.)])\s+/.test(l) || (l.length > 40 && /^[A-Z][a-z]+ed\b/.test(l)))
        .map((l) => l.replace(/^([-•*▪◦]|\d+[.)])\s+/, ''));
    }

    function analyze(resume, job = '') {
      const words = (resume.match(/\b[\w'+#.-]+\b/g) || []).length;
      const lower = resume.toLowerCase();
      const resumeSkills = findSkills(resume);
      const jobSkills = job.trim() ? findSkills(job) : new Set();
      const matched = [...jobSkills].filter((s) => resumeSkills.has(s));
      const missing = [...jobSkills].filter((s) => !resumeSkills.has(s));

      const sections = Object.fromEntries(Object.entries(SECTIONS).map(([k, re]) => [k, re.test(resume)]));
      const contact = contactInfo(resume);
      sections.contact = !!(contact.email || contact.phone);

      const bl = bullets(resume);
      const verbHits = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, 'i').test(lower));
      const weakHits = WEAK.filter((w) => lower.includes(w));
      const quantified = bl.filter(
        (b) => /\d/.test(b) && /(%|\b\d+[kmx+]?\b|₹|\$|users|hours|days|minutes|ms|seconds)/i.test(b),
      ).length;
      const startsWithVerb = bl.filter((b) => ACTION_VERBS.includes(b.split(/\s+/)[0].toLowerCase())).length;

      // ---- score (0–100) ----
      const parts = [];
      const add = (label, got, max, tip) => parts.push({ label, got: Math.round(got), max, tip });
      if (jobSkills.size)
        add(
          'Job keyword match',
          (matched.length / jobSkills.size) * 40,
          40,
          missing.length
            ? `Add the missing skills you actually have: ${missing.slice(0, 5).join(', ')}.`
            : 'Great keyword coverage.',
        );
      const secKeys = ['contact', 'experience', 'education', 'skills', 'projects'];
      const secGot = secKeys.filter((k) => sections[k]).length;
      add(
        'Sections',
        (secGot / secKeys.length) * (jobSkills.size ? 15 : 25),
        jobSkills.size ? 15 : 25,
        secGot === secKeys.length
          ? 'All the key sections are there.'
          : `Add a clear heading for: ${secKeys.filter((k) => !sections[k]).join(', ')}.`,
      );
      const bulletScore = bl.length ? Math.min(1, quantified / Math.max(3, bl.length * 0.4)) : 0;
      add(
        'Measurable results',
        bulletScore * 15,
        15,
        quantified >= 3
          ? `${quantified} bullets include numbers. Nice.`
          : 'Add numbers to your bullets: users, %, time saved, money, team size.',
      );
      const verbScore = bl.length
        ? Math.min(1, startsWithVerb / Math.max(3, bl.length * 0.6))
        : Math.min(1, verbHits.length / 8);
      add(
        'Strong action verbs',
        verbScore * 10 - Math.min(5, weakHits.length * 2),
        10,
        weakHits.length
          ? `Replace weak phrases like "${weakHits[0]}" with verbs like built, shipped, improved.`
          : 'Bullets start with strong verbs.',
      );
      const lengthOk = words >= 250 && words <= 900;
      add(
        'Length',
        lengthOk ? 10 : words < 250 ? (words / 250) * 10 : Math.max(0, 10 - (words - 900) / 60),
        10,
        lengthOk
          ? `${words} words, about ${Math.max(1, Math.round(words / 450))} page${words > 675 ? 's' : ''}.`
          : words < 250
            ? 'Too short. Add projects and results.'
            : 'Too long. Aim for 1 page early in your career.',
      );
      const contactGot = [contact.email, contact.phone, contact.linkedin || contact.github].filter(
        Boolean,
      ).length;
      add(
        'Contact and links',
        (contactGot / 3) * (jobSkills.size ? 10 : 15),
        jobSkills.size ? 10 : 15,
        contactGot === 3
          ? 'Email, phone and profile links found.'
          : `Add ${[!contact.email && 'email', !contact.phone && 'phone', !(contact.linkedin || contact.github) && 'LinkedIn or GitHub link'].filter(Boolean).join(', ')}.`,
      );
      // keep the total out of 100 when there is no job description
      const max = parts.reduce((a, p) => a + p.max, 0);
      const score = Math.max(
        0,
        Math.min(100, Math.round((parts.reduce((a, p) => a + Math.max(0, p.got), 0) / max) * 100)),
      );

      return {
        score,
        parts,
        words,
        sections,
        contact,
        skills: [...resumeSkills].sort(),
        jobSkills: [...jobSkills].sort(),
        matched: matched.sort(),
        missing: missing.sort(),
        bullets: bl.length,
        quantified,
        startsWithVerb,
        verbs: verbHits,
        weak: weakHits,
      };
    }
    // Made-up sample data so people can try the tool without their own resume.
    const SAMPLE_RESUME = `Aarav Mehta
aarav.mehta@example.com · +91 90000 12345 · github.com/aarav-dev · Pune, India

SUMMARY
Frontend developer with 2 years of experience building React apps for small businesses.

EXPERIENCE
Frontend Developer, Brightside Digital (2024 – present)
- Built a booking dashboard in React and TypeScript used by 40 clinics
- Reduced bundle size by 35% by code splitting with Vite
- Responsible for fixing bugs reported by customers
- Worked on the design system with the UI/UX team

Web Developer Intern, Pixel Forge (2023)
- Developed 6 landing pages with HTML, CSS and JavaScript
- Helped with SEO improvements

PROJECTS
- Created a movie search app with React and a REST API, with a watchlist saved in local storage
- Wrote a Node.js script that automates weekly reports, saving the team 3 hours a week

SKILLS
JavaScript, TypeScript, React, HTML, CSS, Tailwind, Git, Figma, Node.js

EDUCATION
B.Sc. Computer Science, Savitribai Phule Pune University, 2023`;

    const SAMPLE_JOB = `Junior Frontend Engineer (Remote)

We're looking for a frontend engineer to help build our customer dashboard.

What you'll do
- Build features in React and TypeScript with Next.js
- Write unit tests with Jest and React Testing Library
- Work with our REST and GraphQL APIs
- Care about accessibility and performance optimization

You have
- 1+ years with React and modern JavaScript
- Experience with Git and CI/CD (GitHub Actions)
- Good communication and teamwork in an agile team
- Nice to have: Tailwind CSS, Figma, Node.js`;
    const line = 'Responsible for fixing bugs reported by customers';
    const bullet = get('bullet');
    let selected = 0;
    function review() {
      const a = analyze(
        SAMPLE_RESUME.replace(line, () => bullet.value),
        SAMPLE_JOB,
      );
      document.querySelector('.meter strong').textContent = a.score;
      document.querySelector('.meter').style.setProperty('--score', a.score + '%');
      document.querySelector('.summary small').textContent =
        a.matched.length + ' of ' + a.jobSkills.length + ' job skills found';
      const tabs = get('skills').querySelectorAll('button');
      tabs[0].textContent = 'Matched · ' + a.matched.length;
      tabs[1].textContent = 'Missing · ' + a.missing.length;
      get('terms').textContent = (selected ? a.missing : a.matched).join(' · ');
    }
    bullet.value = line;
    bullet.oninput = review;
    get('better').onclick = () => {
      bullet.value = 'Fixed 18 checkout bugs and added regression tests with Jest';
      review();
    };
    get('resetFit').onclick = () => {
      bullet.value = line;
      review();
    };
    switcher('skills', (i) => {
      selected = i;
      review();
    });
  }
  {
    // Search engine for PDF Q&A: tokenizing, chunking, BM25 ranking and answer extraction.
    // Pure functions so they run in the browser and in Node tests.

    const STOP = new Set(
      (
        'a an and are as at be been but by can could did do does for from had has have how i if in into is it its of on or our ' +
        'should so than that the their them then there these they this to was we were what when where which who why will with would you your ' +
        'about after all also any because before being between both each few more most other over same some such through under until up very ' +
        'me my myself he she him her his hers yes no not only own just'
      ).split(' '),
    );

    // Light stemmer: enough to match "deadlines"/"deadline", "working"/"work", "approved"/"approve".
    function stem(w) {
      if (w.length <= 3) return w;
      if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
      if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
      if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
      if (w.endsWith('es') && w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
      if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
      return w;
    }

    function tokenize(text) {
      return (text.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) || [])
        .filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w)))
        .map(stem);
    }

    // Small synonym list so everyday wording still finds the right passage.
    const SYN = {
      laptop: ['device', 'computer'],
      computer: ['laptop', 'device'],
      device: ['laptop'],
      phone: ['device'],
      replac: ['refresh', 'upgrade'],
      upgrade: ['refresh'],
      lose: ['lost', 'stolen'],
      lost: ['lose'],
      pay: ['salary', 'paid'],
      salary: ['pay'],
      holiday: ['leave', 'vacation'],
      vacation: ['leave', 'holiday'],
      boss: ['manager'],
      quit: ['leav', 'resign'],
      cost: ['expense', 'price'],
      price: ['cost'],
      money: ['budget', 'cost'],
    };
    function queryTerms(query) {
      const base = tokenize(query);
      const out = new Set(base);
      base.forEach((t) => (SYN[t] || []).forEach((x) => out.add(stem(x))));
      return { base, all: [...out] };
    }

    function splitSentences(text) {
      return text
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/)
        .map((s) => s.trim())
        .filter((s) => s.length > 2);
    }

    /** pages: string[] → passages of ~size words with overlap, keeping page numbers. */
    function chunk(pages, size = 80, overlap = 25) {
      const out = [];
      pages.forEach((text, p) => {
        const sentences = splitSentences(text);
        let buf = [],
          count = 0;
        const flush = () => {
          if (!buf.length) return;
          out.push({ id: out.length, page: p + 1, text: buf.join(' ') });
          // keep the last sentences (~overlap words) for context in the next passage
          const keep = [];
          let k = 0;
          for (let i = buf.length - 1; i >= 0 && k < overlap; i--) {
            keep.unshift(buf[i]);
            k += buf[i].split(' ').length;
          }
          buf = keep.length < buf.length ? keep : [];
          count = buf.reduce((a, s) => a + s.split(' ').length, 0);
        };
        for (const s of sentences) {
          const n = s.split(' ').length;
          if (count + n > size && count > 0) flush();
          buf.push(s);
          count += n;
        }
        if (
          buf.length &&
          (out.length === 0 ||
            out[out.length - 1].page !== p + 1 ||
            out[out.length - 1].text !== buf.join(' '))
        ) {
          out.push({ id: out.length, page: p + 1, text: buf.join(' ') });
        }
      });
      return out;
    }

    function buildIndex(passages) {
      const docs = passages.map((p) => {
        const toks = tokenize(p.text);
        const tf = new Map();
        toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
        return { ...p, tf, len: toks.length };
      });
      const df = new Map();
      docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
      const avg = docs.reduce((a, d) => a + d.len, 0) / Math.max(1, docs.length);
      return { docs, df, avg, N: docs.length };
    }

    const idf = (index, t) => {
      const n = index.df.get(t) || 0;
      return Math.log(1 + (index.N - n + 0.5) / (n + 0.5));
    };

    function bm25(index, query, { k1 = 1.4, b = 0.75, limit = 5 } = {}) {
      const q = queryTerms(query).all;
      if (!q.length) return [];
      return index.docs
        .map((d) => {
          let score = 0;
          for (const t of q) {
            const f = d.tf.get(t);
            if (!f) continue;
            score += idf(index, t) * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / index.avg)));
          }
          return { id: d.id, page: d.page, text: d.text, score };
        })
        .filter((r) => r.score > 0)
        .sort((a, b2) => b2.score - a.score)
        .slice(0, limit);
    }

    /** Pick the 1–2 sentences from the top passages that best answer the question. */
    function extractAnswer(index, query, results) {
      const { base: qList, all } = queryTerms(query);
      const q = new Set(all);
      if (!q.size || !results.length) return null;
      // consecutive query word pairs ("core working", "working hours") reward phrase matches
      const pairs = new Set(qList.slice(1).map((t, i) => qList[i] + ' ' + t));
      const top = results[0].score;
      let best = [];
      results.slice(0, 3).forEach((r, rank) => {
        splitSentences(r.text).forEach((s, i, arr) => {
          const toks = tokenize(s);
          if (!toks.length) return;
          const hits = [...new Set(toks)].filter((t) => q.has(t));
          const coverage = Math.min(1, hits.length / qList.length);
          const weight = hits.reduce((a, t) => a + idf(index, t), 0);
          const pairHits = toks.slice(1).filter((t, j) => pairs.has(toks[j] + ' ' + t)).length;
          const score =
            (weight * (0.5 + coverage) * (1 + 0.6 * pairHits) * (r.score / top) * (rank === 0 ? 1.15 : 1)) /
            Math.sqrt(Math.max(8, toks.length) / 8);
          best.push({ s, score, page: r.page, next: arr[i + 1], coverage });
        });
      });
      best.sort((a, b) => b.score - a.score);
      const first = best[0];
      if (!first || first.coverage === 0) return null;
      // add the following sentence when the best one is short and the next one continues it
      const text = first.s.split(' ').length < 14 && first.next ? `${first.s} ${first.next}` : first.s;
      return { text, page: first.page, confidence: Math.min(1, first.coverage) };
    }
    // A short, made-up company handbook used as sample content.
    const SAMPLE = {
      name: 'Northwind Remote Handbook (sample)',
      pages: [
        `Northwind Remote Handbook. This handbook explains how we work as a fully remote team of 38 people across India and Europe. It covers working hours, communication, time off, equipment, expenses and security. If something here is unclear, ask your manager or post in the #people channel. We review this handbook every January and July.
How we work. We are remote first. Nobody is expected to be online all day. We care about clear written communication and finished work, not hours spent online. Every team writes a short weekly update on Friday that says what shipped, what is blocked and what is next.`,

        `Working hours. Core working hours are 11:00 to 15:00 India time (IST), Monday to Friday. During core hours you should be reachable on Slack within one hour. Outside core hours, plan your day the way that works best for you. Meetings should be scheduled inside core hours whenever possible, and no meeting should be longer than 45 minutes without an agenda.
Communication. Use Slack for quick questions, Linear for tasks and bugs, and Notion for anything that should still make sense in six months. If a decision is made in a call, write it down in Notion within 24 hours. Turn on do-not-disturb when you need focus time; that is always fine.`,

        `Time off. Every full-time employee gets 24 days of paid leave per year, plus public holidays for the country they live in. Leave builds up monthly, at 2 days per month. You can carry over up to 10 unused days into the next year. Request leave in the HR portal at least two weeks before for anything longer than three days. Sick leave is separate and unlimited within reason; just tell your manager on the day.
Parental leave. Primary caregivers get 26 weeks of paid parental leave and secondary caregivers get 6 weeks. You can take it any time in the first year after a birth or adoption.`,

        `Equipment. New team members get a one-time home office equipment budget of ₹40,000 for a chair, desk, monitor or anything that helps you work comfortably. Laptops are provided separately by the company and are refreshed every three years. Keep receipts for everything you buy with the equipment budget.
Expenses. You can expense internet costs up to ₹1,500 per month and one co-working day pass per week. Submit expenses in the HR portal before the 5th of the next month with a photo of the receipt. Expenses are paid with your salary at the end of the month.`,

        `Security. Use the company password manager for every work account and turn on two-factor authentication everywhere it is offered. Never share customer data in personal chats or email. Lock your screen when you step away, even at home. If you lose a device or think an account was compromised, report it in the #security channel immediately; you will never get in trouble for reporting fast.
Leaving the company. Your manager will plan a handover with you. Company laptops must be returned within 14 days of your last day; we send a prepaid courier box.`,
      ],
      questions: [
        'How many paid leave days do employees get?',
        'What are the core working hours?',
        'What is the home office equipment budget?',
        'How much internet cost can I expense?',
        'What should I do if I lose my laptop?',
      ],
    };
    const index = buildIndex(chunk(SAMPLE.pages));
    const field = get('query');
    function search(q) {
      let results = bm25(index, q);
      let answer = extractAnswer(index, q, results);
      get('question').textContent = answer ? 'Best matching passage' : 'No matching passage';
      get('quote').textContent = answer ? answer.text : 'Try “internet costs” or “laptop replacement”.';
      get('pageNo').textContent = answer
        ? 'Source · page ' +
          answer.page +
          ' of 5 · ' +
          results.length +
          ' ranked ' +
          (results.length === 1 ? 'passage' : 'passages')
        : '';
    }
    switcher('topics', (i) => {
      field.value = [
        'What are core working hours?',
        'How many paid leave days?',
        'What is the equipment budget?',
      ][i];
      search(field.value);
    });
    field.oninput = () =>
      get('topics')
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-pressed', 'false'));
    get('lookup').onsubmit = (e) => {
      e.preventDefault();
      search(field.value);
    };
  }
  const links = new Map(),
    out = get('result'),
    form = get('shorten');
  document
    .querySelectorAll('a[href="#snip"]')
    .forEach((a) =>
      a.addEventListener('click', () =>
        setTimeout(() => form.elements.dest.focus({ preventScroll: true }), 50),
      ),
    );
  form.oninput = () => (out.textContent = 'Try an alias in this tab. Links aren’t public.');
  form.onsubmit = (e) => {
    e.preventDefault();
    const slug = form.elements.slug.value.trim(),
      raw = form.elements.dest.value.trim();
    let url;
    try {
      url = new URL(/^[a-z][\w+.-]*:/i.test(raw) ? raw : 'https://' + raw);
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw Error();
    } catch {
      out.textContent = 'Enter an HTTP or HTTPS address without credentials.';
      return;
    }
    if (!/^[a-z0-9_-]{3,32}$/i.test(slug) || /^(api|assets|stats|admin|health|index|favicon)$/i.test(slug)) {
      out.textContent = 'Choose a non-reserved alias of 3–32 letters, numbers, dashes or underscores.';
      return;
    }
    if (links.has(slug) && links.get(slug).url !== url.href) {
      out.textContent = 'Alias taken in this tab. Try another.';
      return;
    }
    if (!links.has(slug)) links.set(slug, { url: url.href, count: 0 });
    const entry = links.get(slug),
      a = document.createElement('a'),
      count = document.createElement('span');
    a.href = entry.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = '/' + slug + ' ↗ ' + url.host;
    const update = () => (count.textContent = ' · ' + entry.count + ' opens in this tab’s demo');
    a.onclick = () => {
      entry.count++;
      update();
    };
    update();
    out.replaceChildren(a, count);
  };
})();
