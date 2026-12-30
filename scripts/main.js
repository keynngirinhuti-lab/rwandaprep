document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.querySelector(".search-container input");
    const searchToolbarInput = document.querySelector(".toolbar-search input");
    const levelButtons = document.querySelectorAll(".level-btn");
    const gridSection = document.querySelector(".subject-grid-section") || document.querySelector(".district-grid");

    let levelContents = document.querySelectorAll(".level-content");
    let allCards = document.querySelectorAll(".subject-card");
    let portalCards = document.querySelectorAll(".portal-card");

    const urlParams = new URLSearchParams(window.location.search);

    const LEVEL_TO_CONTENT_ID = {
        "primary": "p6-content",
        "ordinary": "s3-content",
        "advanced": "s6-content",
        "level 3": "p6-content",
        "level 4": "s3-content",
        "level 5": "s6-content"
    };

    const LEVEL_TOKENS = new Set([
        "l1", "l2", "l3", "l4", "l5",
        "p1", "p2", "p3", "p4", "p5", "p6",
        "s1", "s2", "s3", "s4", "s5", "s6"
    ]);

    function refreshDynamicElements() {
        levelContents = document.querySelectorAll(".level-content");
        allCards = document.querySelectorAll(".subject-card");
        portalCards = document.querySelectorAll(".portal-card");
        disableEmptyLinks();
        applyDistrictFilter();
    }

    // Modal & Request Success Logic
    const modal = document.getElementById("requestModal");
    const openBtns = document.querySelectorAll("#openModalBtn, .openModalBtn");
    const footerBtn = document.getElementById("openModalFooter");
    const closeBtn = document.querySelector(".close-btn");

    const distName = urlParams.get("dist");

    if (distName) {
        const heroH1 = document.querySelector(".archive-hero h1");
        if (heroH1) heroH1.innerText = `${distName} District Exams`;
    }

    if (urlParams.get("status") === "success") {
        alert("Paper Requested! We'll check our archive and update the site soon.");
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    [...openBtns, footerBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener("click", e => {
                e.preventDefault();
                if (modal) modal.style.display = "block";
            });
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            if (modal) modal.style.display = "none";
        });
    }

    window.addEventListener("click", event => {
        if (modal && event.target === modal) {
            modal.style.display = "none";
        }
    });

    // Smart Search & Routing Config
    const PAGES = {
        national: {
            route: "national.html",
            triggers: ["national", "national exam", "ne", "past paper", "past papers", "official"]
        },
        district: {
            route: "district.html",
            triggers: ["district", "districts", "mock", "mocks", "trial"]
        },
        endofyear: {
            route: "end-of-year.html",
            triggers: [
                "nesa",
                "nesa exam",
                "nesa exams",
                "end of year",
                "end-of-year",
                "nesa end of year",
                "nesa term 3",
                "nesa term iii",
                "eoy",
                "third term",
                "term 3",
                "term iii",
                "end of term 3",
                "end of term iii",
                "promotion exam",
                "promotion"
            ]
        },
        books: {
            route: "books.html",
            triggers: ["books", "book", "textbooks", "textbook", "student books", "study materials", "study material", "revision books", "revision book", "reb"]
        },
        tvet: {
            route: "tvet.html",
            triggers: ["tvet", "technical vocational", "technical", "vocational", "training", "college", "polytechnic", "rtb", "rtb exams", "rtb past papers", "tvet past papers"]
        }
    };

    const TVET_SUBJECTS = new Set([
        "tourism",
        "software engineering",
        "cyber security",
        "data structure and algorithms",
        "technical drawing",
        "basic drawing",
        "electrical drawing",
        "community based tourism and heritage maintenance",
        "coordinating tour and travel booking",
        "building construction",
        "construction technical drawing",
        "finishing works in building construction"
    ]);

    const DISTRICTS = [
        "gasabo", "kicukiro", "nyarugenge", "bugesera", "gatsibo", "kayonza",
        "kirehe", "ngoma", "nyagatare", "rwamagana", "burera", "gakenke",
        "gicumbi", "musanze", "rulindo", "gisagara", "huye", "kamonyi",
        "muhanga", "nyamagabe", "nyanza", "nyaruguru", "ruhango", "karongi",
        "ngororero", "nyabihu", "nyamasheke", "rubavu", "rusizi", "rutsiro"
    ];

    const SUBJECT_ALIASES = {
        "math": "mathematics",
        "maths": "mathematics",
        "mathematics": "mathematics",
        "sub math": "sub mathematics",
        "submath": "sub mathematics",
        "physics": "physics",
        "chem": "chemistry",
        "chemistry": "chemistry",
        "bio": "biology",
        "biology": "biology",
        "english": "english",
        "literature": "literature in english",
        "computer": "computer science",
        "cs": "computer science",
        "ict": "information and communication technology",
        "it": "information and communication technology",
        "computer science": "computer science",
        "economics": "economics",
        "eco": "economics",
        "econ": "economics",
        "entrepreneurship": "entrepreneurship",
        "entre": "entrepreneurship",
        "general studies": "general studies and communication",
        "general": "general studies and communication",
        "gs": "general studies and communication",
        "history": "history",
        "geography": "geography",
        "geo": "geography",
        "kinyarwanda": "kinyarwanda",
        "kinya": "kinyarwanda",
        "ikinyarwanda": "ikinyarwanda",
        "set": "set",
        "social studies": "social studies",
        "sst": "social studies",
        "french": "français",
        "francais": "français",
        "software": "software engineering",
        "sod": "software engineering",
        "cyber": "cyber security",
        "cybersecurity": "cyber security",
        "security": "cyber security",
        "drawing": "technical drawing",
        "tor": "tourism",
        "tourism": "tourism",
        "tour": "tourism",
        "travel": "tourism",
        "bdc": "building construction",
        "building construction": "building construction",
        "bdctd301": "construction technical drawing",
        "construction technical drawing": "construction technical drawing",
        "finishing works": "finishing works in building construction"
    };

    const LEVEL_ALIASES = {
        "p6": "Primary",
        "p5": "Primary",
        "p4": "Primary",
        "p3": "Primary",
        "p2": "Primary",
        "p1": "Primary",
        "primary": "Primary",
        "s3": "Ordinary",
        "s2": "Ordinary",
        "s1": "Ordinary",
        "o level": "Ordinary",
        "ordinary": "Ordinary",
        "s6": "Advanced",
        "s5": "Advanced",
        "s4": "Advanced",
        "a level": "Advanced",
        "advanced": "Advanced",
        "l3": "Level 3",
        "level 3": "Level 3",
        "l4": "Level 4",
        "level 4": "Level 4",
        "l5": "Level 5",
        "level 5": "Level 5"
    };

    function normalize(text) {
        return (text || "")
            .toLowerCase()
            .replace(/[^\w\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function escapeHtml(str) {
        return (str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function hasTerm(query, term) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (term.length <= 3) {
            return new RegExp(`\\b${escaped}\\b`, "i").test(query);
        }
        return query.includes(term);
    }

    function debounce(func, delay = 200) {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    }

    function getLevenshteinDistance(a, b) {
        if (a.length === 0) return b.length;
        if (b.length === 0) return a.length;

        const matrix = [];
        for (let i = 0; i <= b.length; i++) matrix[i] = [i];
        for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[b.length][a.length];
    }

    function isFuzzyMatch(targetToken, searchableText) {
        if (targetToken.length <= 3 || /^\d+$/.test(targetToken)) return false;
        const words = searchableText.split(" ");
        return words.some(word => {
            if (word.length <= 3 || /^\d+$/.test(word)) return false;
            const maxDistance = targetToken.length > 6 ? 2 : 1;
            return getLevenshteinDistance(targetToken, word) <= maxDistance;
        });
    }

    function parseQuery(rawQuery) {
        const q = normalize(rawQuery);
        const result = {
            page: null,
            subject: null,
            level: null,
            year: null,
            district: null
        };

        const yearMatch = q.match(/\b(20\d{2}|19\d{2})\b/);
        if (yearMatch) result.year = yearMatch[1];

        for (const d of DISTRICTS) {
            if (hasTerm(q, d)) {
                result.district = d.charAt(0).toUpperCase() + d.slice(1);
                result.page = "district-results.html";
                break;
            }
        }

        if (!result.page) {
            const priorityOrder = ["endofyear", "books", "tvet", "district", "national"];
            for (const key of priorityOrder) {
                const pageData = PAGES[key];
                if (pageData && pageData.triggers.some(t => hasTerm(q, t))) {
                    result.page = pageData.route;
                    break;
                }
            }
        }

        for (const [alias, canonical] of Object.entries(SUBJECT_ALIASES)) {
            if (hasTerm(q, alias)) {
                result.subject = canonical;
                break;
            }
        }

        for (const [alias, levelLabel] of Object.entries(LEVEL_ALIASES)) {
            if (hasTerm(q, alias)) {
                result.level = levelLabel;
                break;
            }
        }

        if (!result.page && result.subject) {
            result.page = TVET_SUBJECTS.has(result.subject) ? "tvet.html" : "national.html";
        }

        return result;
    }

    function getCurrentSlug() {
        const parts = window.location.pathname.toLowerCase().split("/").filter(Boolean);
        const last = parts.pop() || "index";
        return last.replace(/\.html$/, "");
    }

    function getPageType() {
        const slug = getCurrentSlug();
        if (slug === "national") return "national";
        if (slug === "district") return "district";
        if (slug === "district-results") return "district-results";
        if (slug === "end-of-year") return "endofyear";
        if (slug === "books") return "books";
        if (slug === "tvet") return "tvet";
        return "home";
    }

    function buildTargetUrl(parsed, rawQuery) {
        const dest = parsed.page || "national.html";
        const params = new URLSearchParams();

        if (rawQuery) params.set("search", rawQuery);
        if (parsed.subject) params.set("subject", parsed.subject);
        if (parsed.level) params.set("level", parsed.level);
        if (parsed.year) params.set("year", parsed.year);
        if (parsed.district) params.set("dist", parsed.district);

        const qs = params.toString();
        return qs ? `${dest}?${qs}` : dest;
    }

    function hasExplicitHomeTarget(parsed) {
        return Boolean(parsed.page || parsed.district || parsed.level || parsed.subject);
    }

    function applyDistrictFilter() {
        const dist = urlParams.get("dist");
        if (!dist) return;

        allCards.forEach(card => {
            const cardDistrict = card.getAttribute("data-district");
            if (cardDistrict) {
                card.style.display =
                    cardDistrict.toLowerCase() === dist.toLowerCase() ? "" : "none";
            }
        });
    }

    function selectLevelByLabel(levelLabel) {
        if (!levelLabel || !levelButtons.length) return false;
        const lower = levelLabel.toLowerCase();

        const matchingBtn = Array.from(levelButtons).find(btn => {
            const t = btn.innerText.toLowerCase();
            return t.includes(lower) ||
                (lower === "primary" && (t.includes("p6") || t.includes("p1"))) ||
                (lower === "ordinary" && (t.includes("s3") || t.includes("s1"))) ||
                (lower === "advanced" && (t.includes("s6") || t.includes("s4"))) ||
                (lower === "level 3" && (t.includes("level 3") || t.includes("l3"))) ||
                (lower === "level 4" && (t.includes("level 4") || t.includes("l4"))) ||
                (lower === "level 5" && (t.includes("level 5") || t.includes("l5")));
        });

        if (matchingBtn) {
            levelButtons.forEach(b => b.classList.remove("active"));
            matchingBtn.classList.add("active");
            showLevelContent(matchingBtn);
            return true;
        }
        return false;
    }

    function showHomeSearchHint(message) {
        const form = document.getElementById("homeSearchForm");
        if (!form) return;

        let hint = document.getElementById("homeSearchHint");
        if (!hint) {
            hint = document.createElement("div");
            hint.id = "homeSearchHint";
            hint.style.fontSize = "0.78rem";
            hint.style.color = "#64748b";
            hint.style.marginTop = "0.35rem";
            form.appendChild(hint);
        }
        hint.textContent = message;
    }

    function performSearch(query, { allowRedirect = true } = {}) {
        const trimmed = (query || "").trim();
        const pageType = getPageType();

        if (!trimmed) {
            if (pageType === "home") {
                showHomeSearchHint("");
            } else {
                filterCardsOnPage("");
            }
            return;
        }

        const parsed = parseQuery(trimmed);

        // On index.html, only redirect when the user specifies a section, level, district, or subject
        if (pageType === "home") {
            if (allowRedirect && trimmed.length >= 2) {
                if (hasExplicitHomeTarget(parsed)) {
                    window.location.href = buildTargetUrl(parsed, trimmed);
                } else {
                    showHomeSearchHint("Include a section or level (e.g., TVET, Books, National, Term III, District, S6, L5).");
                }
            }
            return;
        }

        // On every subpage, stay on the current page and filter its cards directly
        if (parsed.level) {
            selectLevelByLabel(parsed.level);
        }

        filterCardsOnPage(trimmed);
    }

    let noResultsMsg = document.getElementById("no-results");
    if (!noResultsMsg && gridSection) {
        noResultsMsg = document.createElement("div");
        noResultsMsg.id = "no-results";
        noResultsMsg.style.display = "none";
        noResultsMsg.style.textAlign = "center";
        noResultsMsg.style.padding = "3rem";
        noResultsMsg.innerHTML = `
            <h3 style="color:#64748b;">No matching results found.</h3>
            <p style="color:#94a3b8; font-size:0.9rem;">
                Try searching for a year (e.g., 2023), level (P6, S3, S6, L3–L5), or subject.
            </p>
        `;
        gridSection.insertBefore(noResultsMsg, gridSection.firstChild);
    }

    function applyTextHighlighting(card, tokens) {
        const heading = card.querySelector("h3");
        if (!heading) return;

        if (!card.dataset.originalHeading) {
            card.dataset.originalHeading = heading.innerText;
        }

        let safeText = escapeHtml(card.dataset.originalHeading);
        if (!tokens.length) {
            heading.textContent = card.dataset.originalHeading;
            return;
        }

        tokens.forEach(token => {
            if (token.length > 1) {
                const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                const regex = new RegExp(`(${escaped})`, "gi");
                safeText = safeText.replace(
                    regex,
                    '<mark class="search-match" style="background:#fef08a; border-radius:2px;">$1</mark>'
                );
            }
        });

        heading.innerHTML = safeText;
    }

    // Search results: show the selected level first, then S6, S3, P6
    function orderLevels() {
        const active = document.querySelector(".level-btn.active")?.innerText || "";
        let first = "s6-content";
        if (/P6|P1|Primary|L3|Level 3/.test(active)) first = "p6-content";
        else if (/S3|S1|Ordinary|L4|Level 4/.test(active)) first = "s3-content";

        levelContents.forEach(lc => {
            const rank = { "s6-content": 1, "s3-content": 2, "p6-content": 3 }[lc.id] || 3;
            lc.style.order = lc.id === first ? 0 : rank;
        });
    }

    function filterCardsOnPage(query) {
        const trimmed = (query || "").trim();

        if (getPageType() === "district" && portalCards.length) {
            if (!trimmed) {
                portalCards.forEach(card => { card.style.display = ""; });
                if (noResultsMsg) noResultsMsg.style.display = "none";
                return;
            }
            const tokens = normalize(trimmed).split(" ").filter(Boolean);
            let visiblePortals = 0;
            portalCards.forEach(card => {
                const searchable = normalize(card.innerText || "");
                const matches = tokens.every(t => searchable.includes(t) || isFuzzyMatch(t, searchable));
                card.style.display = matches ? "" : "none";
                if (matches) visiblePortals++;
            });
            if (noResultsMsg) noResultsMsg.style.display = visiblePortals ? "none" : "block";
            return;
        }

        if (!trimmed) {
            allCards.forEach(card => {
                card.style.display = "";
                card.classList.remove("search-highlight");
                applyTextHighlighting(card, []);
                card.querySelectorAll(".paper-list li").forEach(li => {
                    li.style.opacity = "";
                });
            });

            const activeBtn = document.querySelector(".level-btn.active");
            if (activeBtn) {
                showLevelContent(activeBtn);
            } else if (levelContents.length) {
                levelContents.forEach((lc, idx) => {
                    lc.style.display = idx === 0 ? "block" : "none";
                });
            }

            applyDistrictFilter();
            if (noResultsMsg) noResultsMsg.style.display = "none";
            return;
        }

        orderLevels();
        const parsed = parseQuery(trimmed);
        const tokens = normalize(trimmed).split(" ").filter(t => t.length > 0);
        const matchTokens = tokens.filter(t => !LEVEL_TOKENS.has(t));
        const effectiveTokens = matchTokens.length ? matchTokens : tokens;
        const dist = (urlParams.get("dist") || parsed.district || "").toLowerCase();
        let visibleCount = 0;

        allCards.forEach(card => {
            const cardDistrict = (card.getAttribute("data-district") || "").toLowerCase();
            if (dist && cardDistrict && cardDistrict !== dist) {
                card.style.display = "none";
                return;
            }

            const cardKeywords = normalize(card.getAttribute("data-keywords") || "");
            const cardText = normalize(card.innerText || "");
            const searchable = `${cardKeywords} ${cardText}`;

            const matches = effectiveTokens.every(t =>
                searchable.includes(t) || isFuzzyMatch(t, searchable)
            );

            card.style.display = matches ? "" : "none";
            card.classList.remove("search-highlight");

            if (matches) {
                visibleCount++;
                applyTextHighlighting(card, effectiveTokens);
            }
        });

        let levelMatched = false;
        if (parsed.level && levelContents.length) {
            const targetId = LEVEL_TO_CONTENT_ID[parsed.level.toLowerCase()];
            if (targetId) {
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    const hasMatchInLevel = Array.from(targetEl.querySelectorAll(".subject-card")).some(
                        c => c.style.display !== "none"
                    );
                    if (hasMatchInLevel) {
                        levelContents.forEach(lc => {
                            lc.style.display = lc.id === targetId ? "block" : "none";
                        });
                        levelMatched = true;
                    }
                }
            }
        }

        if (!levelMatched && levelContents.length) {
            levelContents.forEach(lc => {
                const cardsInSection = Array.from(lc.querySelectorAll(".subject-card"));
                if (!cardsInSection.length) {
                    lc.style.display = "block";
                    return;
                }
                const hasVisibleCard = cardsInSection.some(c => c.style.display !== "none");
                lc.style.display = hasVisibleCard ? "block" : "none";
            });
        }

        if (noResultsMsg) {
            noResultsMsg.style.display = visibleCount ? "none" : "block";
        }
    }

    function applyIncomingSearch() {
        const subject = urlParams.get("subject");
        const level = urlParams.get("level");
        const year = urlParams.get("year");
        const rawQuery = urlParams.get("search");

        if (level) {
            selectLevelByLabel(level);
        }

        if (subject || rawQuery || year) {
            filterCardsOnPage(rawQuery || subject || year);

            // First card as seen on screen, not first in the code
            const firstVisibleCard = Array.from(levelContents.length ? levelContents : [document])
                .sort((a, b) => (a.style?.order || 0) - (b.style?.order || 0))
                .filter(lc => lc.style?.display !== "none")
                .flatMap(lc => Array.from(lc.querySelectorAll(".subject-card")))
                .find(card => card.style.display !== "none" && !card.classList.contains("year-hidden"));

            if (firstVisibleCard) {
                firstVisibleCard.classList.add("search-highlight");
                setTimeout(() => {
                    firstVisibleCard.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });
                }, 200);

                if (year) {
                    allCards.forEach(card => {
                        if (card.style.display === "none") return;
                        card.querySelectorAll(".paper-list li").forEach(li => {
                            const yearEl = li.querySelector(".year");
                            if (yearEl && !yearEl.innerText.includes(year)) {
                                li.style.opacity = "0.35";
                            }
                        });
                    });
                }
            }
        }
    }

    function showLevelContent(btn) {
        const text = btn.innerText;

        levelContents.forEach(c => { c.style.display = "none"; });
        allCards.forEach(card => {
            card.style.display = "";
            card.classList.remove("search-highlight");
            applyTextHighlighting(card, []);
            card.querySelectorAll(".paper-list li").forEach(li => {
                li.style.opacity = "";
            });
        });

        if (text.includes("P6") || text.includes("Primary") || text.includes("Level 3") || text.includes("L3")) {
            const el = document.getElementById("p6-content");
            if (el) el.style.display = "block";
        } else if (text.includes("S3") || text.includes("Ordinary") || text.includes("Level 4") || text.includes("L4")) {
            const el = document.getElementById("s3-content");
            if (el) el.style.display = "block";
        } else if (text.includes("S6") || text.includes("Advanced") || text.includes("Level 5") || text.includes("L5")) {
            const el = document.getElementById("s6-content");
            if (el) el.style.display = "block";
        } else if (levelContents[0]) {
            levelContents[0].style.display = "block";
        }

        applyDistrictFilter();
    }

    levelButtons.forEach(button => {
        button.addEventListener("click", () => {
            levelButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            showLevelContent(button);

            if (searchInput) {
                searchInput.value = "";
            }
            if (searchToolbarInput) {
                searchToolbarInput.value = "";
            }
            if (noResultsMsg) {
                noResultsMsg.style.display = "none";
            }
        });
    });

    function runPageInitialState() {
        refreshDynamicElements();

        const incomingSearch = urlParams.get("search");
        const incomingQuery = incomingSearch || urlParams.get("subject") || urlParams.get("level");
        if (incomingSearch) {
            if (searchInput) searchInput.value = incomingSearch;
            if (searchToolbarInput) searchToolbarInput.value = incomingSearch;
        }

        if (incomingQuery) {
            applyIncomingSearch();
            return;
        }

        const activeBtn = document.querySelector(".level-btn.active") || levelButtons[0];
        if (activeBtn) {
            levelButtons.forEach(b => b.classList.remove("active"));
            activeBtn.classList.add("active");
            showLevelContent(activeBtn);
        }
    }

    const pageType = getPageType();

    [searchInput, searchToolbarInput].filter(Boolean).forEach(input => {
        input.addEventListener("keydown", e => {
            if (e.key === "Enter") {
                e.preventDefault();
                performSearch(input.value, { allowRedirect: true });
            }
        });

        if (pageType !== "home") {
            input.addEventListener("input", debounce(e => {
                const val = e.target.value;
                const other = input === searchInput ? searchToolbarInput : searchInput;
                if (other) other.value = val;
                filterCardsOnPage(val);
            }, 200));
        }
    });

    function disableEmptyLinks() {
        document.querySelectorAll(".download-link.scheme, .download-link.view, .download-link.download").forEach(link => {
            const href = (link.getAttribute("href") || "").trim();
            if (!href || href === "#" || /^javascript:/i.test(href)) {
                link.classList.add("disabled-link");
                link.setAttribute("aria-disabled", "true");
                link.innerText = "Pending...";
            }
        });
    }

    // Track paper views and downloads in Google Analytics
    document.addEventListener("click", e => {
        const link = e.target.closest("a.download-link");
        if (!link || link.classList.contains("disabled-link") || typeof gtag !== "function") return;

        const subject = link.closest(".subject-card")?.querySelector("h3")?.textContent.trim() || "";
        const year = link.closest("li")?.querySelector(".year")?.textContent.trim() || "";
        // Search can show several levels at once, so read the level from the card first
        const level = link.closest(".subject-card")?.querySelector(".card-header")?.dataset.level
            || document.querySelector(".level-btn.active")?.innerText.trim() || "";

        gtag("event", link.classList.contains("download") ? "paper_download" : "paper_view", {
            paper_name: `${subject} ${year}`.trim(),
            paper_level: level
        });
    });

    document.addEventListener("resourcesRendered", runPageInitialState);
    runPageInitialState();
});
