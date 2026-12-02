import { ApiError } from "./ApiError"
import type { Favorit, FavoritCreateRequest } from "../types/Favorit"

const API_URL = import.meta.env.VITE_API_URL

export async function getFavorite(
    accessToken: string
): Promise<Favorit[]> {
    const response = await fetch(`${API_URL}/api/Favorit`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    })

    if (!response.ok) {
        const problemDetails = await response.json()

        throw new ApiError(
            response.status,
            problemDetails.title ?? 'Nu s-au putut incarca favoritele'
        )
    }

    return response.json()
}

export async function addFavorit(
    produsId: number,
    accessToken: string
): Promise<Favorit> {
    const cerere: FavoritCreateRequest = { produsId }

    const response = await fetch(`${API_URL}/api/Favorit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(cerere),
    })

    if (!response.ok) {
        const problemDetails = await response.json()

        throw new ApiError(
            response.status,
            problemDetails.title ?? 'Produsul nu a putut fi adaugat la favorite'
        )
    }

    return response.json()
}

export async function removeFavorit(
    produsId: number,
    accessToken: string
): Promise<void> {
    const response = await fetch(`${API_URL}/api/Favorit/${produsId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    })

    if (!response.ok) {
        const problemDetails = await response.json()

        throw new ApiError(
            response.status,
            problemDetails.title ?? 'Produsul nu a putut fi sters de la favorite'
        )
    }
}