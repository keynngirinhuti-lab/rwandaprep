import { tvetResources } from "../data/tvet-resources.js";
import { escapeHtml, formatViewLabel, setupYearFilter } from "./utils.js";

function showTvetContent() {
    const container = document.querySelector("#tvet-content");
    if (!container) return;

    let htmlContent = "";

    tvetResources.forEach(resource => {
        const idMap = {
            "L5": "s6-content",
            "L4": "s3-content",
            "L3": "p6-content"
        };
        const levelId = idMap[resource.level] || `${resource.level.toLowerCase()}-content`;
        const isDefault = resource.level === "L5";

        const subjectsHTML = resource.subjects.length > 0
            ? resource.subjects.map(subject => {
                const tradeMeta = [subject.trade, subject.tradeCode, subject.moduleCode]
                    .filter(Boolean)
                    .join(" · ");

                return `
                <article class="subject-card" data-keywords="${escapeHtml(subject.keywords || "")}">
                    <div class="card-header">
                        <div>
                            <h3>${escapeHtml(subject.name)}</h3>
                            ${tradeMeta ? `<p class="trade-subtitle" style="font-size:0.8rem;color:#64748b;margin-top:2px;">${escapeHtml(tradeMeta)}</p>` : ""}
                        </div>
                        ${subject.badge ? `<span class="badge-mock">${escapeHtml(subject.badge)}</span>` : ""}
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
                                           aria-label="${escapeHtml(paper.view.label)} (${escapeHtml(subject.name)} - ${escapeHtml(subject.trade || "TVET")} ${escapeHtml(paper.year)})"
                                           class="download-link view">
                                            ${escapeHtml(formatViewLabel(paper.view.label))}
                                        </a>
                                    ` : ""}

                                    ${paper.download ? `
                                        <a href="${escapeHtml(paper.download.url)}"
                                           target="_blank"
                                           rel="noopener noreferrer"
                                           download
                                           aria-label="${escapeHtml(paper.download.label)} (${escapeHtml(subject.name)} - ${escapeHtml(subject.trade || "TVET")} ${escapeHtml(paper.year)})"
                                           class="download-link download">
                                            ${escapeHtml(paper.download.label)}
                                        </a>
                                    ` : ""}
                                </div>
                            </li>
                        `).join("")}
                    </ul>
                </article>
            `;
            }).join("")
            : `<p class="no-papers" style="text-align: center; padding: 2rem; color: #64748b;">No papers available for this level yet.</p>`;

        htmlContent += `
            <div id="${levelId}"
                class="level-content"
                style="display: ${isDefault ? "block" : "none"};">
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
    document.addEventListener("DOMContentLoaded", showTvetContent);
} else {
    showTvetContent();
}