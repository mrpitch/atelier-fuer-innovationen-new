// A URL as the design shows it, without its scheme (Figma's own "Im
// Original" cards, e.g. "xeniapolis.de/fue/netzw0.html") — the `href` itself
// keeps the full URL.
export function displayUrl(url: string): string {
	return url.replace(/^https?:\/\//, '')
}
