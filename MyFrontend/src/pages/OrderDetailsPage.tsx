import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import type { Comanda } from "../types/Comanda";
import { useParams, Link } from "react-router-dom";
import { getOrder } from "../api/OrdersApi";
import { formateazaDataComanda } from "../utils/ComandaUtils";
import CancelOrderButton from "../components/CancelOrderButton";
import { ArrowLeft } from "lucide-react"
import { formateazaPret } from "../utils/formateazaPret"
import OrderStatusBadge from "../components/OrderStatusBadge"
import "./OrderDetailsPage.css"


function OrderDetailsPage() {
    const { accessToken } = useAuth()

    const { id } = useParams<{ id: string }>()
    const [order, setOrder] = useState<Comanda | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function loadOrder() {
            if (!accessToken) {
                setError('Nu esti autentificat')
                setIsLoading(false)
                return
            }

            if (!id) {
                setError('ID-ul comenzii lipseste')
                setIsLoading(false)
                return
            }

            const idComanda = Number(id)

            if (Number.isNaN(idComanda)) {
                setError('ID-ul comenzii este invalid')
                setIsLoading(false)
                return
            }

            try {
                setIsLoading(true)
                setError(null)

                const comandaIncarcata = await getOrder(idComanda, accessToken)
                setOrder(comandaIncarcata)
            } catch (error: unknown) {
                if (error instanceof Error) {
                    setError(error.message)
                } else {
                    setError('A aparut o eroare necunoscuta')
                }
            } finally {
                setIsLoading(false)
            }
        }

        loadOrder()
    }, [accessToken, id])


    if (isLoading) {
        return <p className="order-page-status">Comanda se incarca...</p>
    }

    if (!order) {
        return (
            <p className="order-page-status">
                {error ?? "Comanda nu a fost gasita"}
            </p>
        )
    }

    return (
        <main className="order-page">
            <Link to="/orders" className="order-back">
                <ArrowLeft size={18} />
                Inapoi la comenzi
            </Link>

            <header className="order-header">
                <div>
                    <h1 className="order-title">Comanda #{order.id}</h1>
                    <p className="order-date">
                        Plasata la {formateazaDataComanda(order.dataCrearii)}
                    </p>
                </div>

                <OrderStatusBadge status={order.status} />
            </header>

            <div className="order-layout">
                <section>
                    <h2 className="order-section-title">Produse comandate</h2>

                    <ul className="order-items">
                        {order.elementeComanda.map((elementComanda) => (
                            <li key={elementComanda.id} className="order-item">
                                <div>
                                    <Link
                                        to={`/products/${elementComanda.produsId}`}
                                        className="order-item-name"
                                    >
                                        {elementComanda.numeProdus}
                                    </Link>
                                    <p className="order-item-meta">
                                        {elementComanda.cantitate} ×{" "}
                                        {formateazaPret(elementComanda.pretUnitar)}
                                    </p>
                                </div>

                                <p className="order-item-total">
                                    {formateazaPret(
                                        elementComanda.cantitate * elementComanda.pretUnitar
                                    )}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>

                <aside className="order-side">
                    <section className="order-box">
                        <h2 className="order-section-title">Sumar</h2>
                        <div className="order-total-row">
                            <span>Total comanda</span>
                            <strong>{formateazaPret(order.total)}</strong>
                        </div>
                    </section>

                    <section className="order-box">
                        <h2 className="order-section-title">Adresa de livrare</h2>

                        <dl className="order-delivery">
                            <div>
                                <dt>Destinatar</dt>
                                <dd>{order.numeDestinatar}</dd>
                            </div>
                            <div>
                                <dt>Telefon</dt>
                                <dd>{order.telefonDestinatar}</dd>
                            </div>
                            <div>
                                <dt>Adresa</dt>
                                <dd>
                                    {order.strada}, {order.oras}, {order.judet},{" "}
                                    {order.codPostal}, {order.tara}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <CancelOrderButton
                        order={order}
                        onCancelled={(comandaAnulata) => setOrder(comandaAnulata)}
                    />
                </aside>
            </div>
        </main>
    )
}

export default OrderDetailsPage