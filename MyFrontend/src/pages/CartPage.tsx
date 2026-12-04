import { Link } from "react-router-dom"
import { ShoppingBag, Trash2 } from "lucide-react"
import { useCart } from "../context/CartContext"
import QuantitySelector from "../components/QuantitySelector"
import { getImagineUrl } from "../utils/getImagineUrl"
import { formateazaPret } from "../utils/formateazaPret"
import "./CartPage.css"

function CartPage() {
    const { items, actualizeazaCantitate, stergeProdus } = useCart()

    const total = items.reduce(
        (suma, item) => suma + item.produs.pret * item.cantitate,
        0
    )

    const numarProduse = items.reduce(
        (suma, item) => suma + item.cantitate,
        0
    )

    if (items.length === 0) {
        return (
            <main className="cart-page cart-empty">
                <ShoppingBag size={48} strokeWidth={1.4} />
                <h1>Cosul tau este gol</h1>
                <p>Adauga produse in cos pentru a le vedea aici.</p>
                <Link to="/products" className="cart-button">
                    Vezi produsele
                </Link>
            </main>
        )
    }

    return (
        <main className="cart-page">
            <h1 className="cart-title">
                Cosul tau
                <span className="cart-count">
                    ({numarProduse} {numarProduse === 1 ? 'produs' : 'produse'})
                </span>
            </h1>

            <div className="cart-layout">
                <ul className="cart-list">
                    {items.map((item) => {
                        const imaginePrincipala =
                            item.produs.imagini?.find((imagine) => imagine.estePrincipala)
                            ?? item.produs.imagini?.[0]

                        const imagineUrl = imaginePrincipala
                            ? getImagineUrl(imaginePrincipala.imagineUrl)
                            : null

                        return (
                            <li key={item.produs.id} className="cart-item">
                                <Link
                                    to={`/products/${item.produs.id}`}
                                    className="cart-item-image"
                                >
                                    {imagineUrl ? (
                                        <img
                                            src={imagineUrl}
                                            alt={item.produs.nume ?? "Imagine produs"}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <span>Fara imagine</span>
                                    )}
                                </Link>

                                <div className="cart-item-info">
                                    <p className="cart-item-category">
                                        {item.produs.numeCategorie}
                                    </p>

                                    <h2 className="cart-item-name">
                                        <Link to={`/products/${item.produs.id}`}>
                                            {item.produs.nume}
                                        </Link>
                                    </h2>

                                    <p className="cart-item-unit-price">
                                        {formateazaPret(item.produs.pret)} / buc.
                                    </p>

                                    <div className="cart-item-actions">
                                        <QuantitySelector
                                            cantitate={item.cantitate}
                                            stoc={item.produs.stoc}
                                            onChange={(cantitateNoua) =>
                                                actualizeazaCantitate(
                                                    item.produs.id,
                                                    cantitateNoua
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="cart-item-side">
                                    <button
                                        type="button"
                                        className="cart-item-remove"
                                        onClick={() => stergeProdus(item.produs.id)}
                                        aria-label={`Elimina ${item.produs.nume} din cos`}
                                        title="Elimina din cos"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                    <p className="cart-item-subtotal">
                                        {formateazaPret(item.cantitate * item.produs.pret)}
                                    </p>
                                </div>
                            </li>
                        )
                    })}
                </ul>

                <aside className="cart-summary">
                    <h2>Sumar comanda</h2>

                    <div className="cart-summary-row">
                        <span>Produse ({numarProduse})</span>
                        <span>{formateazaPret(total)}</span>
                    </div>

                    <div className="cart-summary-total">
                        <span>Total</span>
                        <strong>{formateazaPret(total)}</strong>
                    </div>

                    <Link to="/checkout" className="cart-button">
                        Finalizeaza comanda
                    </Link>

                    <Link to="/products" className="cart-continue">
                        Continua cumparaturile
                    </Link>
                </aside>
            </div>
        </main>
    )
}

export default CartPage