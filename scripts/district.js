import { districtsData } from "../data/district-resources.js";

function escapeAttr(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function getSafeDistrictUrl(dist) {
    const rawUrl = dist && typeof dist.url === "string" ? dist.url.trim() : "";
    if (rawUrl && !/^javascript:/i.test(rawUrl)) {
        return rawUrl;
    }
    return `district-results.html?dist=${encodeURIComponent(dist.name || "Gasabo")}`;
}

function renderDistrictsPortal() {
    const grid = document.querySelector(".district-grid");
    if (!grid) return;

    grid.innerHTML = districtsData.map(dist => {
        const href = escapeAttr(getSafeDistrictUrl(dist));
        return `
            <a href="${href}" class="portal-card">
                <div class="portal-icon">${dist.icon || "📍"}</div>
                <h2>${dist.name}</h2>
                <p>${dist.province || ""}</p>
                <span class="btn btn-green">View Papers</span>
            </a>
        `;
    }).join("");

    document.dispatchEvent(new Event("resourcesRendered"));
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderDistrictsPortal);
} else {
    renderDistrictsPortal();
}