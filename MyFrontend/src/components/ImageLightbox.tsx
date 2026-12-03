import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import './ImageLightbox.css'

const NIVEL_ZOOM = 2.5

function indexUrmator(index: number, total: number) {
    return (index + 1) % total
}

function indexAnterior(index: number, total: number) {
    return (index - 1 + total) % total
}

type ZoomableImageProps = {
    src: string
    alt: string
}

function ZoomableImage({ src, alt }: ZoomableImageProps) {
    const [zoom, setZoom] = useState(false)
    const [origine, setOrigine] = useState({ x: 50, y: 50 })

    function actualizeazaOrigine(e: MouseEvent<HTMLDivElement>) {
        const zona = e.currentTarget.getBoundingClientRect()

        setOrigine({
            x: ((e.clientX - zona.left) / zona.width) * 100,
            y: ((e.clientY - zona.top) / zona.height) * 100,
        })
    }

    function handleClick(e: MouseEvent<HTMLDivElement>) {
        if (!zoom) {
            actualizeazaOrigine(e)
        }
        setZoom((zoomCurent) => !zoomCurent)
    }

    function handlePointerMove(e: MouseEvent<HTMLDivElement>) {
        if (zoom) {
            actualizeazaOrigine(e)
        }
    }

    return (
        <div
            className={zoom ? 'lightbox-zoom-area zoomed' : 'lightbox-zoom-area'}
            onClick={handleClick}
            onPointerMove={handlePointerMove}
        >
            <img
                className="lightbox-image"
                src={src}
                alt={alt}
                draggable={false}
                style={{
                    transform: `scale(${zoom ? NIVEL_ZOOM : 1})`,
                    transformOrigin: `${origine.x}% ${origine.y}%`,
                }}
            />
        </div>
    )
}

type ImageLightboxProps = {
    imagini: string[]
    indexCurent: number
    alt: string
    onClose: () => void
    onSchimba: (index: number) => void
}

function ImageLightbox({
    imagini,
    indexCurent,
    alt,
    onClose,
    onSchimba,
}: ImageLightboxProps) {
    const butonInchidere = useRef<HTMLButtonElement>(null)
    const areMaiMulte = imagini.length > 1

    useEffect(() => {
        butonInchidere.current?.focus()
    }, [])

    useEffect(() => {
        const overflowAnterior = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        return () => {
            document.body.style.overflow = overflowAnterior
        }
    }, [])

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                onClose()
            } else if (e.key === 'ArrowRight' && imagini.length > 1) {
                onSchimba(indexUrmator(indexCurent, imagini.length))
            } else if (e.key === 'ArrowLeft' && imagini.length > 1) {
                onSchimba(indexAnterior(indexCurent, imagini.length))
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [indexCurent, imagini.length, onClose, onSchimba])

    return createPortal(
        <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Imagini ${alt}`}
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose()
                }
            }}
        >
            <button
                ref={butonInchidere}
                type="button"
                className="lightbox-close"
                onClick={onClose}
                aria-label="Inchide"
            >
                <X size={24} />
            </button>

            {areMaiMulte && (
                <button
                    type="button"
                    className="lightbox-nav lightbox-prev"
                    onClick={() =>
                        onSchimba(indexAnterior(indexCurent, imagini.length))
                    }
                    aria-label="Imaginea anterioara"
                >
                    <ChevronLeft size={28} />
                </button>
            )}

            <ZoomableImage
                key={imagini[indexCurent]}
                src={imagini[indexCurent]}
                alt={alt}
            />

            {areMaiMulte && (
                <button
                    type="button"
                    className="lightbox-nav lightbox-next"
                    onClick={() =>
                        onSchimba(indexUrmator(indexCurent, imagini.length))
                    }
                    aria-label="Imaginea urmatoare"
                >
                    <ChevronRight size={28} />
                </button>
            )}

            {areMaiMulte && (
                <p className="lightbox-counter">
                    {indexCurent + 1} / {imagini.length}
                </p>
            )}
        </div>,
        document.body
    )
}

export default ImageLightbox