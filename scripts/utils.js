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