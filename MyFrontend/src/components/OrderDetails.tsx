import type { Comanda } from "../types/Comanda"
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { formateazaDataComanda } from "../utils/ComandaUtils"
import { formateazaPret } from "../utils/formateazaPret"
import CancelOrderButton from "./CancelOrderButton"
import OrderStatusBadge from "./OrderStatusBadge"
import "./OrderDetails.css"

type OrderDetailsProps = {
    order: Comanda
    onCancelled: (comandaAnulata: Comanda) => void
}

function OrderDetails({ order, onCancelled }: OrderDetailsProps) {
    const numarProduse = order.elementeComanda.reduce(
        (suma, element) => suma + element.cantitate,
        0
    )

    return (
        <article className="order-card">
            <div className="order-card-header">
                <div>
                    <h2 className="order-card-title">Comanda #{order.id}</h2>
                    <p className="order-card-date">
                        {formateazaDataComanda(order.dataCrearii)}
                    </p>
                </div>

                <OrderStatusBadge status={order.status} />
            </div>

            <div className="order-card-body">
                <p className="order-card-items">
                    {numarProduse} {numarProduse === 1 ? "produs" : "produse"}
                </p>
                <p className="order-card-total">{formateazaPret(order.total)}</p>
            </div>

            <div className="order-card-footer">
                <Link to={`/orders/${order.id}`} className="order-card-link">
                    Vezi detalii
                    <ChevronRight size={16} />
                </Link>

                <CancelOrderButton order={order} onCancelled={onCancelled} />
            </div>
        </article>
    )
}

export default OrderDetails