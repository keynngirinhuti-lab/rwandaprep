import { tvetResources } from "../data/tvet-resources.js";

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
            ? resource.subjects.map(subject => `
                <article class="subject-card" data-keywords="${subject.keywords || ""}">
                    <div class="card-header">
                        <h3>${subject.name}</h3>
                        ${subject.badge ? `<span class="badge-mock">${subject.badge}</span>` : ""}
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
                                            ${paper.view.label}
                                        </a>
                                    ` : ""}

                                    ${paper.download ? `
                                        <a href="${paper.download.url}"
                                           target="_blank"
                                           rel="noopener noreferrer"
                                           download
                                           class="download-link download">
                                            ${paper.download.label}
                                        </a>
                                    ` : ""}
                                </div>
                            </li>
                        `).join("")}
                    </ul>
                </article>
            `).join("")
            : `<p class="no-papers" style="text-align: center; padding: 2rem; color: #64748b;">No papers available for this level yet.</p>`;

        htmlContent += `
            <div id="${levelId}"
                class="level-content"
                style="display: ${isDefault ? 'block' : 'none'};">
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
    document.addEventListener("DOMContentLoaded", showTvetContent);
} else {
    showTvetContent();
}