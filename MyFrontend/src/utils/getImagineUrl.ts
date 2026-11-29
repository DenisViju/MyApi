
const API_URL = import.meta.env.VITE_API_URL

export function getImagineUrl(imagineUrl: string): string {
    if (/^https?:\/\//i.test(imagineUrl)) {
        return imagineUrl
    }

    return `${API_URL.replace(/\/$/, '')}/${imagineUrl.replace(/^\//, '')}`
}
