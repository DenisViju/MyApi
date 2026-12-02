
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { useFavorites } from '../context/FavoritesContext'
import { getImagineUrl } from '../utils/getImagineUrl'
import './FavoritesPage.css'

function FavoritesPage() {
    const { favorite, isLoading, toggleFavorit } = useFavorites()

    const [idInStergere, setIdInStergere] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    async function handleSterge(produsId: number) {
        try {
            setIdInStergere(produsId)
            setError(null)

            await toggleFavorit(produsId)
        } catch (error: unknown) {
            if (error instanceof Error) {
                setError(error.message)
            } else {
                setError('A aparut o eroare necunoscuta')
            }
        } finally {
            setIdInStergere(null)
        }
    }

    if (isLoading) {
        return (
            <main className="favorites-page">
                <p className="favorites-loading">Se incarca produsele favorite...</p>
            </main>
        )
    }

    return (
        <main className="favorites-page">
            <div className="favorites-header">
                <div>
                    <h1>Produsele mele favorite</h1>
                    <p>
                        {favorite.length === 1
                            ? 'Ai 1 produs salvat.'
                            : `Ai ${favorite.length} produse salvate.`}
                    </p>
                </div>

                <Heart size={28} strokeWidth={1.7} className="favorites-header-icon" />
            </div>

            {error && (
                <div className="favorites-error" role="alert">
                    {error}
                </div>
            )}

            {favorite.length === 0 ? (
                <div className="favorites-empty">
                    <Heart size={42} strokeWidth={1.5} />
                    <h2>Nu ai produse favorite momentan</h2>
                    <p>
                        Salveaza produsele care iti plac pentru a le gasi mai usor.
                    </p>
                    <Link to="/products" className="favorites-shop-button">
                        Descopera produsele
                    </Link>
                </div>
            ) : (
                <div className="favorites-grid">
                    {favorite.map((f) => (
                        <article className="favorite-card" key={f.id}>
                            <Link
                                to={`/products/${f.produsId}`}
                                className="favorite-card-image"
                            >
                                {f.imagineUrl ? (
                                    <img
                                        src={getImagineUrl(f.imagineUrl)}
                                        alt={f.numeProdus}
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="favorite-no-image">
                                        Imagine indisponibila
                                    </div>
                                )}
                            </Link>

                            <div className="favorite-card-content">
                                <h2>
                                    <Link to={`/products/${f.produsId}`}>
                                        {f.numeProdus}
                                    </Link>
                                </h2>

                                <p className="favorite-card-price">
                                    {f.pret.toFixed(2)} lei
                                </p>

                                <p
                                    className={
                                        f.stoc > 0
                                            ? 'favorite-stock available'
                                            : 'favorite-stock unavailable'
                                    }
                                >
                                    {f.stoc > 0
                                        ? `In stoc: ${f.stoc} buc.`
                                        : 'Stoc epuizat'}
                                </p>

                                <button
                                    type="button"
                                    className="favorite-remove-button"
                                    onClick={() => handleSterge(f.produsId)}
                                    disabled={idInStergere === f.produsId}
                                >
                                    <Trash2 size={16} strokeWidth={1.8} />
                                    {idInStergere === f.produsId
                                        ? 'Se sterge...'
                                        : 'Sterge de la favorite'}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    )
}

export default FavoritesPage
