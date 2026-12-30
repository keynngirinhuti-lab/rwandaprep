import { nationalResources } from "../data/national-resources.js";
import { formatViewLabel, escapeHtml, setupYearFilter } from "./utils.js";

function getLevelId(level) {
    if (level === "P6") return "p6";
    if (level === "S3") return "s3";
    if (level === "S6") return "s6";
    return level.toLowerCase();
}

function showLevelContent() {
    const container = document.querySelector("#national-content");
    if (!container) return;

    let htmlContent = "";

    nationalResources.forEach(resource => {
        const levelId = getLevelId(resource.level);
        const isDefaultActive = resource.level === "S6";

        const subjectsHTML = resource.subjects.map(subject => `
            <div class="subject-card" data-keywords="${escapeHtml(subject.keywords || "")}">
                <div class="card-header" data-level="${escapeHtml(resource.level)}">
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
        `).join("");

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
    document.addEventListener("DOMContentLoaded", showLevelContent);
} else {
    showLevelContent();
}