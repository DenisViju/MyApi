export function formateazaPret(valoare: number): string {
    const sumaFormatata = valoare.toLocaleString('ro-RO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

    return `${sumaFormatata} lei`
}