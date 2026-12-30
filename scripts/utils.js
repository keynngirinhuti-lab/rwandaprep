export function formatViewLabel(label = "") {
    const normalized = String(label).trim().toLowerCase();
    if (normalized === "questions and answers" || normalized === "question and answers") {
        return "View Q&A";
    }
    return label;
}

export function escapeHtml(value = "") {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function setupYearFilter(container) {
    const select = document.querySelector("#yearFilter");
    if (!select) return;

    // "2025 Paper" and "2025" both count as 2025
    const yearOf = li => li.querySelector(".year").textContent.match(/\d{4}/)?.[0] || "";
    const years = new Set([...container.querySelectorAll(".paper-list li")].map(yearOf).filter(Boolean));
    [...years].sort().reverse().forEach(year => select.add(new Option(year, year)));

    const applyYear = () => {
        container.querySelectorAll(".subject-card").forEach(card => {
            let matches = 0;
            card.querySelectorAll(".paper-list li").forEach(li => {
                const show = !select.value || yearOf(li) === select.value;
                li.classList.toggle("year-hidden", !show);
                if (show) matches++;
            });
            card.classList.toggle("year-hidden", matches === 0);
        });

        // Tell the user when a whole level has nothing for that year
        container.querySelectorAll(".level-content").forEach(level => {
            level.querySelector(".year-empty")?.remove();
            const cards = [...level.querySelectorAll(".subject-card")];
            if (select.value && cards.length && cards.every(c => c.classList.contains("year-hidden"))) {
                const msg = document.createElement("p");
                msg.className = "year-empty";
                msg.textContent = `No ${select.value} papers for this level yet.`;
                level.appendChild(msg);
            }
        });
    };

    select.addEventListener("change", applyYear);
    applyYear(); // the browser may restore a chosen year after "Back"
}
