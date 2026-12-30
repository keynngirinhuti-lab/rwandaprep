import { endOfYearResources } from "../data/end-of-year-resources.js";
import { formatViewLabel, escapeHtml, setupYearFilter } from "./utils.js";

function getLevelId(level) {
    if (level === "P1-P5") return "p6";
    if (level === "S1-S2") return "s3";
    if (level === "S4-S5") return "s6";
    return level.toLowerCase();
}

function showEndOfYearContent() {
    const container = document.querySelector("#end-of-year-content");
    if (!container) return;

    let htmlContent = "";

    endOfYearResources.forEach(resource => {
        const levelId = getLevelId(resource.level);
        const isDefaultActive = resource.level === "S4-S5";

        const subjectsHTML = resource.subjects.length > 0 && resource.subjects[0].name !== "P6"
            ? resource.subjects.map(subject => `
                <div class="subject-card" data-keywords="${escapeHtml(subject.keywords || "")}">
                    <div class="card-header" data-level="${escapeHtml(subject.name.match(/\b[PS][1-6]\b/)?.[0] || resource.level)}">
                        <h3>${escapeHtml(subject.name)}</h3>
                    </div>

                    <ul class="paper-list">
                        ${subject.papers.map(paper => `
                            <li>
                                <span class="year">${escapeHtml(paper.year)}</span>

                                <div class="actions">
                                    ${paper.view ? `
                                        <a href="${escapeHtml(paper.view.url)}"
                                           target="_blank"
                                           rel="noopener noreferrer"
                                           aria-label="${escapeHtml(paper.view.label)} (${escapeHtml(subject.name)} ${escapeHtml(paper.year)})"
                                           title="${escapeHtml(paper.view.label)}"
                                           class="download-link view">
                                            ${escapeHtml(formatViewLabel(paper.view.label))}
                                        </a>
                                    ` : ""}

                                    ${paper.download ? `
                                        <a href="${escapeHtml(paper.download.url)}"
                                           target="_blank"
                                           rel="noopener noreferrer"
                                           aria-label="${escapeHtml(paper.download.label)} (${escapeHtml(subject.name)} ${escapeHtml(paper.year)})"
                                           class="download-link download">
                                            ${escapeHtml(paper.download.label)}
                                        </a>
                                    ` : ""}
                                </div>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            `).join("")
            : `
                <div class="subject-card">
                    <div class="card-header">
                        <h3>P6</h3>
                    </div>
                    <p>Content coming soon...</p>
                </div>
            `;

        htmlContent += `
            <div id="${levelId}-content"
                class="level-content"
                style="display: ${isDefaultActive ? "block" : "none"};">
                <div class="subject-grid">
                    ${subjectsHTML}
                </div>
            </div>
        `;
    });

    container.innerHTML = htmlContent;
    setupYearFilter(container);
    document.dispatchEvent(new Event("resourcesRendered"));
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showEndOfYearContent);
} else {
    showEndOfYearContent();
}