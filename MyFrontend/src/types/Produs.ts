
export interface ImagineProdus {
    id: number
    imagineUrl: string
    estePrincipala: boolean
}

export interface Produs {
    id: number
    nume: string | null
    descriere: string | null
    pret: number
    stoc: number
    categorieId: number
    numeCategorie: string | null
    rowVersion: string
    imagini: ImagineProdus[]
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
