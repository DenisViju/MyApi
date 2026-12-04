import "./OrderStatusBadge.css"

type OrderStatusBadgeProps = {
    status: string
}

function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
    const clasa =
        status === "Anulata"
            ? "order-status order-status--cancelled"
            : "order-status"

    return <span className={clasa}>{status}</span>
}

export default OrderStatusBadge