import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Heart } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useFavorites } from "../context/FavoritesContext"
import "./FavoriteButton.css"

type FavoriteButtonProps = {
    produsId: number
}

function FavoriteButton({ produsId }: FavoriteButtonProps) {
    const { accessToken } = useAuth()
    const { esteFavorit, toggleFavorit } = useFavorites()
    const navigate = useNavigate()

    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const favorit = esteFavorit(produsId)

    async function handleClick() {
        if (!accessToken) {
            navigate("/login")
            return
        }

        try {
            setIsPending(true)
            setError(null)

            await toggleFavorit(produsId)
        } catch (error: unknown) {
            if (error instanceof Error) {
                setError(error.message)
            } else {
                setError("A aparut o eroare necunoscuta")
            }
        } finally {
            setIsPending(false)
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={handleClick}
                disabled={isPending}
                aria-pressed={favorit}
                aria-label={
                    favorit
                        ? "Sterge de la favorite"
                        : "Adauga la favorite"
                }
                title={
                    favorit
                        ? "Sterge de la favorite"
                        : "Adauga la favorite"
                }
                className={`favorite-button ${favorit ? "active" : ""}`}
            >
                <Heart
                    size={21}
                    strokeWidth={2}
                    fill={favorit ? "currentColor" : "none"}
                />
            </button>

            {error && <p className="favorite-error">{error}</p>}
        </div>
    )
}

export default FavoriteButton