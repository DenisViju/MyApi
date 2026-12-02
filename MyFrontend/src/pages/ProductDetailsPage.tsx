import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct } from '../api/ProductsApi'
import { getImagineUrl } from '../utils/getImagineUrl'
import type { Produs } from '../types/Produs'
import { useCart } from '../context/CartContext'
import QuantitySelector from "../components/QuantitySelector"
import './ProductDetailsPage.css'
import FavoriteButton from "../components/FavoriteButton"


function ProductDetailsPage() {
    const { id } = useParams()
    const { adaugaProdus } = useCart()

    const [produs, setProdus] = useState<Produs | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [cantitate, setCantitate] = useState(1)
    const [imagineSelectata, setImagineSelectata] = useState<string | null>(null)

    useEffect(() => {
        async function LoadProduct() {
            if (!id) {
                setError("Lipseste id-ul produsului")
                setIsLoading(false)
                return
            }

            try {
                setIsLoading(true)
                setError(null)

                const produsIncarcat = await getProduct(Number(id))
                setProdus(produsIncarcat)

                const imaginePrincipala =
                    produsIncarcat.imagini?.find(imagine => imagine.estePrincipala)
                    ?? produsIncarcat.imagini?.[0]

                setImagineSelectata(imaginePrincipala?.imagineUrl ?? null)

            } catch (error: unknown) {
                if (error instanceof Error) {
                    setError(error.message)
                } else {
                    setError("A aparut o eroare necunoscuta")
                }
            } finally {
                setIsLoading(false)
            }
        }

        LoadProduct()
    }, [id])

    if (isLoading) {
        return <p>Se incarca Produsul</p>
    }

    if (error) {
        return <p>{error}</p>
    }

    if (!produs) {
        return <p>Produsul nu a fost gasit</p>
    }


    function handleAdaugaInCos() {
        const produsCurent = produs

        if (!produsCurent) {
            return
        }

        adaugaProdus(produsCurent, cantitate)
        setCantitate(1)
    }

    return (
        <div>
            <Link to={`/products`}>Inapoi la produse</Link>

            <div className="product-details-gallery">
                {imagineSelectata ? (
                    <img
                        className="product-details-main-image"
                        src={getImagineUrl(imagineSelectata)}
                        alt={produs.nume ?? "Imagine produs"}
                    />
                ) : (
                    <div className="product-details-no-image">
                        Imagine indisponibila
                    </div>
                )}

                {produs.imagini && produs.imagini.length > 1 && (
                    <div className="product-details-thumbnails">
                        {produs.imagini.map(imagine => (
                            <button
                                key={imagine.id}
                                type="button"
                                onClick={() => setImagineSelectata(imagine.imagineUrl)}
                                className={
                                    imagineSelectata === imagine.imagineUrl
                                        ? "product-details-thumbnail active"
                                        : "product-details-thumbnail"
                                }
                            >
                                <img
                                    src={getImagineUrl(imagine.imagineUrl)}
                                    alt={produs.nume ?? "Imagine produs"}
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <h1>{produs.nume}</h1>
            <FavoriteButton produsId={produs.id} />
            <p>{produs.descriere}</p>
            <p>Categorie: {produs.numeCategorie}</p>
            <p>Preț: {produs.pret} lei</p>
            <p>Stoc: {produs.stoc}</p>

            {produs.stoc > 0 && (
                <QuantitySelector
                    cantitate={cantitate}
                    stoc={produs.stoc}
                    onChange={setCantitate}
                />
            )}

            <button
                type="button"
                onClick={handleAdaugaInCos}
                disabled={produs.stoc === 0}
            >
                {produs.stoc === 0 ? "Stoc epuizat" : "Adauga in cos"}
            </button>
        </div>
    )
}

export default ProductDetailsPage
