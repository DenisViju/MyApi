import { getOrders } from "../api/OrdersApi"
import { useAuth } from "../context/AuthContext"
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Package } from "lucide-react"
import type { Comanda } from "../types/Comanda"
import OrderDetails from "../components/OrderDetails"
import "./OrdersPage.css"

function OrdersPage() {
    const { accessToken } = useAuth()
    const [orders, setOrders] = useState<Comanda[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function loadOrders() {
            if (!accessToken) {
                setError("Nu esti autentificat")
                setIsLoading(false)
                return
            }

            try {
                setIsLoading(true)
                setError(null)
                const comenziIncarcate = await getOrders(accessToken)
                setOrders(comenziIncarcate)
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
        loadOrders()
    }, [accessToken])

    if (isLoading) {
        return <p className="orders-status">Se incarca comenzile...</p>
    }

    return (
        <main className="orders-page">
            <h1 className="orders-title">Comenzile mele</h1>

            {error && (
                <p className="orders-error" role="alert">
                    {error}
                </p>
            )}

            {!error && orders.length === 0 && (
                <div className="orders-empty">
                    <Package size={48} strokeWidth={1.4} />
                    <h2>Nu ai nicio comanda</h2>
                    <p>Comenzile tale vor aparea aici.</p>
                    <Link to="/products" className="orders-button">
                        Vezi produsele
                    </Link>
                </div>
            )}

            {orders.length > 0 && (
                <ul className="orders-list">
                    {orders.map((order) => (
                        <li key={order.id}>
                            <OrderDetails
                                order={order}
                                onCancelled={(comandaAnulata) => {
                                    setOrders((orders) =>
                                        orders.map((o) =>
                                            o.id === comandaAnulata.id
                                                ? comandaAnulata
                                                : o
                                        )
                                    )
                                }}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </main>
    )
}

export default OrdersPage