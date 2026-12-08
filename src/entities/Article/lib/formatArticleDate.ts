export function formatArticleDate(date?: string) {
    const parts = date?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    return parts ? [parts[3], parts[2], parts[1]].join('.') : date;
}
