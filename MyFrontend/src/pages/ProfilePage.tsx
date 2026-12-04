import { Link } from "react-router-dom"
import {
    ChevronRight,
    Heart,
    MapPin,
    Package,
    Settings,
    type LucideIcon,
} from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useFavorites } from "../context/FavoritesContext"
import "./ProfilePage.css"

type Optiune = {
    to: string
    icon: LucideIcon
    titlu: string
    descriere: string
}

function ProfilePage() {
    const { user } = useAuth()
    const { favorite } = useFavorites()

    if (!user) {
        return null
    }

    const optiuni: Optiune[] = [
        {
            to: "/orders",
            icon: Package,
            titlu: "Comenzile mele",
            descriere: "Urmareste si anuleaza comenzile tale",
        },
        {
            to: "/addresses",
            icon: MapPin,
            titlu: "Adresele mele",
            descriere: "Gestioneaza adresele de livrare",
        },
        {
            to: "/favorites",
            icon: Heart,
            titlu: "Favorite",
            descriere: `${favorite.length} ${favorite.length === 1 ? "produs salvat" : "produse salvate"
                }`,
        },
    ]

    if (user.role === "Admin") {
        optiuni.push({
            to: "/admin/products",
            icon: Settings,
            titlu: "Administrare produse",
            descriere: "Adauga, editeaza si sterge produse",
        })
    }

    return (
        <main className="profile-page">
            <h1 className="profile-title">Profilul meu</h1>

            <section className="profile-card">
                <div className="profile-avatar" aria-hidden="true">
                    {user.username?.charAt(0).toUpperCase() ?? "U"}
                </div>

                <div>
                    <p className="profile-name">
                        {user.username ?? "Utilizator"}
                    </p>
                    <span className="profile-role">
                        {user.role === "Admin" ? "Administrator" : "Client"}
                    </span>
                </div>
            </section>

            <nav aria-label="Contul meu">
                <ul className="profile-options">
                    {optiuni.map((optiune) => {
                        const Icon = optiune.icon

                        return (
                            <li key={optiune.to}>
                                <Link to={optiune.to} className="profile-option">
                                    <span className="profile-option-icon">
                                        <Icon size={22} strokeWidth={1.7} />
                                    </span>

                                    <span className="profile-option-text">
                                        <span className="profile-option-title">
                                            {optiune.titlu}
                                        </span>
                                        <span className="profile-option-description">
                                            {optiune.descriere}
                                        </span>
                                    </span>

                                    <ChevronRight
                                        size={20}
                                        className="profile-option-arrow"
                                    />
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </main>
    )
}

export default ProfilePage