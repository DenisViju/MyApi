export interface Produs {
    id: number
    nume: string | null
    descriere: string | null
    pret: number
    stoc: number
    categorieId: number
    numeCategorie: string | null
    rowVersion: string
}

export interface ProdusCreate {
    nume: string | null
    descriere: string | null
    pret: number
    stoc: number
    categorieId: number
}

export interface ProdusUpdate {
    nume: string | null
    descriere: string | null
    pret: number
    stoc: number
    categorieId: number
    rowVersion: string
}