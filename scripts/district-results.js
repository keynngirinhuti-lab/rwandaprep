import { districtResources } from "../data/district-resources.js";
import { formatViewLabel, escapeHtml, setupYearFilter } from "./utils.js";

const urlParams = new URLSearchParams(window.location.search);
const distParam = urlParams.get("dist") || "Gasabo";

const bc = document.getElementById("breadcrumb-dist");
const title = document.getElementById("district-title");
if (bc) bc.textContent = distParam;
if (title) title.textContent = `${distParam} District Exams`;

// Each district gets its own title, description and canonical address for Google
function setDistrictSeo() {
    const own = districtResources.filter(r => (r.district || "").toLowerCase() === distParam.toLowerCase());
    if (!own.length) return;

    const name = own[0].district;
    const levels = [...new Set(own.map(r => r.level))].sort().join(" and ");
    document.title = `${name} District Mock Exams ${levels} | RwandaPrep Hub`;
    document.querySelector('meta[name="description"]')?.setAttribute(
        "content", `Free ${levels} mock exams from ${name} District, Rwanda. View or download by subject.`
    );

    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = `https://rwandaprep.netlify.app/district-results?dist=${encodeURIComponent(name)}`;
    document.head.appendChild(canonical);
}
setDistrictSeo();

function renderDistrictResults() {
    const levels = [
        { id: "p6", label: "Primary (P6)", levelKey: "P6" },
        { id: "s3", label: "Ordinary Level (S3)", levelKey: "S3" },
        { id: "s6", label: "Advanced Level (S6)", levelKey: "S6" }
    ];

    const filteredByDist = districtResources.filter(
        res => (res.district || "").toLowerCase() === distParam.toLowerCase()
    );

    levels.forEach(lvl => {
        const contentContainer = document.querySelector(`#${lvl.id}-content .subject-grid`);
        if (!contentContainer) return;

        const levelResources = filteredByDist.filter(
            res => (res.level || "").toUpperCase() === lvl.levelKey
        );

        if (levelResources.length > 0) {
            contentContainer.innerHTML = levelResources.map(subject => `
                <div class="subject-card" data-district="${escapeHtml(subject.district)}" data-keywords="${escapeHtml(subject.keywords || "")}">
                    <div class="card-header">
                        <h3>${escapeHtml(subject.subject)}</h3>
                        ${subject.badge ? `<span class="badge-dist">${escapeHtml(subject.badge)}</span>` : ""}
                    </div>
                    <ul class="paper-list">
                        ${subject.papers.map(paper => `
                            <li>
                                <span class="year">${escapeHtml(paper.year)}</span>
                                <div class="actions">
                                    ${(paper.actions || []).map(action => {
                                        const displayLabel = action.type === "view"
                                            ? formatViewLabel(action.label)
                                            : action.label;
                                        return `
                                            <a href="${escapeHtml(action.url)}"
                                               target="_blank"
                                               rel="noopener noreferrer"
                                               aria-label="${escapeHtml(action.label)} (${escapeHtml(subject.subject)} ${escapeHtml(paper.year)})"
                                               title="${escapeHtml(action.label)}"
                                               class="download-link ${escapeHtml(action.type)}">${escapeHtml(displayLabel)}</a>
                                        `;
                                    }).join("")}
                                </div>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            `).join("");
        } else {
            contentContainer.innerHTML = `
                <div class="district-empty-msg" style="display: block; grid-column: 1 / -1; text-align: center; padding: 4rem 2rem; background: white; border-radius: 12px;">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">📂</div>
                    <h3>No papers found for ${escapeHtml(distParam)} in ${escapeHtml(lvl.label)} yet.</h3>
                    <p>We are currently uploading and verifying marking schemes.</p>
                    <br>
                </div>
            `;
        }
    });

    setupYearFilter(document.querySelector(".subject-grid-section"));
    document.dispatchEvent(new Event("resourcesRendered"));
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderDistrictResults);
} else {
    renderDistrictResults();
}