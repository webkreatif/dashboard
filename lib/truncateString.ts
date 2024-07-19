export function truncateString(str: string, length: number): string {
    if (str.length > length) {
        return str.substring(0, length - 3) + '...';
    }
    return str;
}