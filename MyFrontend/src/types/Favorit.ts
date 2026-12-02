export interface Favorit {
    id: number
    produsId: number
    numeProdus: string
    pret: number
    stoc: number
    imagineUrl: string | null
    dataAdaugarii: string
}

export interface FavoritCreateRequest {
    produsId: number
}