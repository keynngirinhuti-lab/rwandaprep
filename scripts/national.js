import { nationalResources } from "../data/national-resources.js";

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
            <div class="subject-card" data-keywords="${subject.keywords || ""}">
                <div class="card-header">
                    <h3>${subject.name}</h3>
                </div>

                <ul class="paper-list">
                    ${subject.papers.map(paper => `
                        <li>
                            <span class="year">${paper.year}</span>

                            <div class="actions">
                                ${paper.view ? `
                                    <a href="${paper.view.url}"
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       class="download-link view">
                                        ${paper.view.label ==="Questions and answers" ? "View Q&A" : paper.view.label}
                                    </a>
                                ` : ""}

                                ${paper.download ? `
                                    <a href="${paper.download.url}"
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       class="download-link download">
                                        ${paper.download.label}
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
                style="display: ${isDefaultActive ?'block' :'none'};">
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
    document.addEventListener("DOMContentLoaded", showLevelContent);
} else {
    showLevelContent();
}