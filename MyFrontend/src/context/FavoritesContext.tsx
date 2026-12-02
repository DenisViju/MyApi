import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useAuth } from "./AuthContext"
import { addFavorit, getFavorite, removeFavorit } from "../api/FavoritApi"
import type { Favorit } from "../types/Favorit"

type FavoritesContextType = {
    favorite: Favorit[]
    isLoading: boolean
    esteFavorit: (produsId: number) => boolean
    toggleFavorit: (produsId: number) => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined)

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const { accessToken } = useAuth()
    const [favorite, setFavorite] = useState<Favorit[]>([])
    const [tokenIncarcat, setTokenIncarcat] = useState<string | null>(null)

    const isLoading = accessToken !== null && tokenIncarcat !== accessToken

    useEffect(() => {
        if (!accessToken) {
            setFavorite([])
            setTokenIncarcat(null)
            return
        }

        let anulat = false

        async function incarcaFavorite(token: string) {
            try {
                const date = await getFavorite(token)
                if (!anulat) {
                    setFavorite(date)
                }
            } catch {
                if (!anulat) {
                    setFavorite([])
                }
            } finally {
                if (!anulat) {
                    setTokenIncarcat(token)
                }
            }
        }

        incarcaFavorite(accessToken)

        return () => {
            anulat = true
        }
    }, [accessToken])

    function esteFavorit(produsId: number) {
        return favorite.some((f) => f.produsId === produsId)
    }

    async function toggleFavorit(produsId: number) {
        if (!accessToken) {
            return
        }

        if (esteFavorit(produsId)) {
            await removeFavorit(produsId, accessToken)
            setFavorite((curente) =>
                curente.filter((f) => f.produsId !== produsId)
            )
        } else {
            const favoritNou = await addFavorit(produsId, accessToken)
            setFavorite((curente) => [favoritNou, ...curente])
        }
    }

    return (
        <FavoritesContext.Provider
            value={{ favorite, isLoading, esteFavorit, toggleFavorit }}
        >
            {children}
        </FavoritesContext.Provider>
    )
}

export function useFavorites() {
    const favorites = useContext(FavoritesContext)

    if (!favorites) {
        throw new Error("useFavorites trebuie folosit in interiorul FavoritesProvider")
    }

    return favorites
}