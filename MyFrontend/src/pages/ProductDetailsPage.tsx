import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct } from '../api/ProductsApi'
import { getImagineUrl } from '../utils/getImagineUrl'
import type { Produs } from '../types/Produs'
import { useCart } from '../context/CartContext'
import QuantitySelector from "../components/QuantitySelector"
import './ProductDetailsPage.css'
import FavoriteButton from "../components/FavoriteButton"
import { ArrowLeft } from 'lucide-react'
import ImageLightbox from "../components/ImageLightbox"


function ProductDetailsPage() {
    const { id } = useParams()
    const { adaugaProdus } = useCart()

    const [produs, setProdus] = useState<Produs | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [cantitate, setCantitate] = useState(1)
    const [imagineSelectata, setImagineSelectata] = useState<string | null>(null)
    const [lightboxDeschis, setLightboxDeschis] = useState(false)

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
        return <p className="product-details-status">Se incarca produsul...</p>
    }

    if (error) {
        return <p className="product-details-status">{error}</p>
    }

    if (!produs) {
        return <p className="product-details-status">Produsul nu a fost gasit</p>
    }

    const stocEpuizat = produs.stoc === 0;
    const stocRedus = produs.stoc > 0 && produs.stoc <= 5
    const stareStoc = stocEpuizat ? 'out' : stocRedus ? 'low' : 'ok'
    const mesajStoc = stocEpuizat
        ? 'Stoc epuizat'
        : stocRedus
            ? `Ultimele ${produs.stoc} bucati`
            : 'In stoc'
    const listaImagini = produs.imagini ?? []
    const urlsImagini = listaImagini.map((imagine) =>
        getImagineUrl(imagine.imagineUrl)
    )
    const indexImagineSelectata = listaImagini.findIndex(
        (imagine) => imagine.imagineUrl === imagineSelectata
    )


    function handleAdaugaInCos() {
        const produsCurent = produs

        if (!produsCurent) {
            return
        }

        adaugaProdus(produsCurent, cantitate)
        setCantitate(1)
    }

    return (
        <div className="product-details-page">
            <Link to="/products" className="product-details-back">
                <ArrowLeft size={18} />
                Inapoi la produse
            </Link>

            <div className="product-details">
                <section className="product-details-gallery" aria-label="Galerie imagini">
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

                    {imagineSelectata ? (
                        <button
                            type="button"
                            className="product-details-main-image-button"
                            onClick={() => setLightboxDeschis(true)}
                            aria-label="Mareste imaginea"
                        >
                            <img
                                className="product-details-main-image"
                                src={getImagineUrl(imagineSelectata)}
                                alt={produs.nume ?? "Imagine produs"}
                            />
                        </button>
                    ) : (
                        <div className="product-details-no-image">
                            Imagine indisponibila
                        </div>
                    )}
                </section>

                <section className="product-details-info">
                    <p className="product-details-category">
                        {produs.numeCategorie}
                    </p>

                    <div className="product-details-title-row">
                        <h1 className="product-details-name">{produs.nume}</h1>
                        <FavoriteButton produsId={produs.id} />
                    </div>

                    <p className="product-details-price">{produs.pret} lei</p>

                    <p className={`product-details-stock stock-${stareStoc}`}>
                        <span className="product-details-stock-dot" />
                        {mesajStoc}
                    </p>

                    <div className="product-details-buy">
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
                            className="product-details-add-button"
                        >
                            {produs.stoc === 0 ? "Stoc epuizat" : "Adauga in cos"}
                        </button>
                    </div>

                    <div className="product-details-description">
                        <h2>Descriere</h2>
                        <p>{produs.descriere}</p>
                    </div>
                </section>
            </div>

            {lightboxDeschis && indexImagineSelectata >= 0 && (
                <ImageLightbox
                    imagini={urlsImagini}
                    indexCurent={indexImagineSelectata}
                    alt={produs.nume ?? "Imagine produs"}
                    onClose={() => setLightboxDeschis(false)}
                    onSchimba={(index) =>
                        setImagineSelectata(listaImagini[index].imagineUrl)
                    }
                />
            )}
        </div>
    )
}

export default ProductDetailsPage
