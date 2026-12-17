import { booksResources } from "../data/books-resources.js";

function getLevelId(level) {
    if (level.includes("Advanced")) return "s6";
    if (level.includes("Ordinary")) return "s3";
    if (level.includes("Primary")) return "p6";
    return level.toLowerCase();
}

function showBooksContent() {
    const container = document.querySelector("#books-content");
    if (!container) return;

    let htmlContent = "";

    booksResources.forEach(resource => {
        const levelId = getLevelId(resource.level);
        const isDefaultActive = levelId === "s6";

        const subjectsHTML = resource.subjects.map(subject => `
            <article class="subject-card" data-keywords="${subject.keywords || ""}">
                <div class="card-header">
                    <h3>${subject.name}</h3>
                    <span class="badge-mock">${subject.badge}</span>
                </div>
                ${subject.description ? `
                    <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
                        ${subject.description}
                    </p>
                ` : ""}
                <ul class="paper-list">
                    ${subject.papers.map(paper => `
                        <li>
                            <span class="year">${paper.year}</span>
                            <div class="actions">
                                ${paper.view ? `
                                    <a href="${paper.view.url}" class="download-link view" target="_blank" rel="noopener noreferrer">${paper.view.label}</a>
                                ` : ""}
                                ${paper.download ? `
                                    <a href="${paper.download.url}" download class="download-link download" target="_blank" rel="noopener noreferrer">${paper.download.label}</a>
                                ` : ""}
                            </div>
                        </li>
                    `).join("")}
                </ul>
            </article>
        `).join("");

        htmlContent += `
            <div id="${levelId}-content" class="level-content" style="display: ${isDefaultActive ? 'block' : 'none'};">
                <div class="subject-grid">
                    ${subjectsHTML}
                </div>
            </div>
        `;
    });

    container.innerHTML = htmlContent;
    document.dispatchEvent(new Event("resourcesRendered"));
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showBooksContent);
} else {
    showBooksContent();
}