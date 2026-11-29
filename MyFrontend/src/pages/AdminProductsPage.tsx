import { useCallback, useEffect, useState, type SyntheticEvent } from 'react'
import { createProduct, deleteProduct, getProducts, updateProduct, getProductImages, uploadProductImage, deleteProductImage, setMainProductImage } from '../api/ProductsApi'
import { getCategories } from '../api/CategoriesApi'
import { useAuth } from '../context/AuthContext'
import type { Categorie } from '../types/Categorie'
import type { Produs } from '../types/Produs'
import ProductSearch from '../components/ProductSearch'
import type { ImagineProdus } from '../types/Produs'
import { getImagineUrl } from '../utils/getImagineUrl'
import './AdminProductsPage.css'

type ProductForm = {
  nume: string
  descriere: string
  pret: string
  stoc: string
  categorieId: string
}

const formularGol: ProductForm = {
  nume: '',
  descriere: '',
  pret: '',
  stoc: '0',
  categorieId: '',
}

function AdminProductsPage() {
  const { accessToken } = useAuth()
  const [products, setProducts] = useState<Produs[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categories, setCategories] = useState<Categorie[]>([])
  const [editingProduct, setEditingProduct] = useState<Produs | null>(null)
  const [form, setForm] = useState<ProductForm>(formularGol)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [productImages, setProductImages] = useState<ImagineProdus[]>([])
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [isImageLoading, setIsImageLoading] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const loadProducts = useCallback(async (nume: string) => {
    const result = await getProducts(1, 100, {
      nume: nume === '' ? undefined : nume,
    })
    setProducts(result.data)
  }, [])

  useEffect(() => {
    async function loadPage() {
      try {
        setIsLoading(true)
        setError(null)
        const [productsResult, categoriesResult] = await Promise.all([
          getProducts(1, 100, {}),
          getCategories(1, 100, {}),
        ])
        setProducts(productsResult.data)
        setCategories(categoriesResult.data)
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : 'Nu s-au putut incarca datele.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadPage()
  }, [])

  async function loadProductImages(productId: number) {
    const images = await getProductImages(productId)
    setProductImages(images)
  }

  function resetForm() {
    setEditingProduct(null)
    setForm(formularGol)
    setProductImages([])
    setSelectedImages([])
  }

  function openEdit(product: Produs) {
    setEditingProduct(product)
    setNotice(null)
    setError(null)
    setForm({
      nume: product.nume ?? '',
      descriere: product.descriere ?? '',
      pret: String(product.pret),
      stoc: String(product.stoc),
      categorieId: String(product.categorieId),
    })
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
    setProductImages([])
    setSelectedImages([])
    void loadProductImages(product.id).catch(caughtError => {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Imaginile nu au putut fi incarcate.'
      )
    })
  }

  async function handleUploadImage() {
    if (!editingProduct || selectedImages.length === 0 || !accessToken) {
      return
    }

    setIsImageLoading(true)
    setError(null)
    setNotice(null)

    try {
      for (const image of selectedImages) {
        await uploadProductImage(
          editingProduct.id,
          image,
          accessToken
        )
      }

      await loadProductImages(editingProduct.id)

      setSelectedImages([])
      setNotice('Imaginile au fost incarcate cu succes.')
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Imaginile nu au putut fi incarcate.'
      )

      await loadProductImages(editingProduct.id).catch(() => { })
    } finally {
      setIsImageLoading(false)
    }
  }

  async function handleDeleteImage(imageId: number) {
    if (!editingProduct || !accessToken) {
      return
    }

    if (!window.confirm('Sigur doresti sa stergi aceasta imagine?')) {
      return
    }

    try {
      setIsImageLoading(true)
      setError(null)
      setNotice(null)

      await deleteProductImage(
        editingProduct.id,
        imageId,
        accessToken
      )

      await loadProductImages(editingProduct.id)
      setNotice('Imaginea a fost stearsa.')
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Imaginea nu a putut fi stearsa.'
      )
    } finally {
      setIsImageLoading(false)
    }
  }

  async function handleSetMainImage(imageId: number) {
    if (!editingProduct || !accessToken) {
      return
    }

    try {
      setIsImageLoading(true)
      setError(null)
      setNotice(null)

      await setMainProductImage(
        editingProduct.id,
        imageId,
        accessToken
      )

      await loadProductImages(editingProduct.id)
      setNotice('Imaginea principala a fost actualizata.')
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Imaginea principala nu a putut fi setata.'
      )
    } finally {
      setIsImageLoading(false)
    }
  }

  function updateForm(field: keyof ProductForm, value: string) {
    setForm(previous => ({ ...previous, [field]: value }))
  }



  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accessToken) {
      setError('Sesiunea a expirat. Autentifica-te din nou.')
      return
    }

    const nume = form.nume.trim()
    const descriere = form.descriere.trim()
    const pret = Number(form.pret)
    const stoc = Number(form.stoc)
    const categorieId = Number(form.categorieId)

    if (!nume || !descriere || form.stoc.trim() === '' || !Number.isFinite(pret) || pret <= 0 || !Number.isInteger(stoc) || stoc < 0 || !Number.isInteger(categorieId) || categorieId < 1) {
      setError('Completeaza un nume, o descriere, un pret pozitiv, un stoc de cel putin 0 si o categorie.')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      setNotice(null)

      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          nume,
          descriere,
          pret,
          stoc,
          categorieId,
          rowVersion: editingProduct.rowVersion,
        }, accessToken)
        setNotice('Produsul a fost actualizat.')
      } else {
        await createProduct({ nume, descriere, pret, stoc, categorieId }, accessToken)
        setNotice('Produsul a fost creat.')
      }

      resetForm()
      await loadProducts(searchTerm)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Operatia nu a putut fi finalizata.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(product: Produs) {
    if (!accessToken || !window.confirm(`Stergi produsul „${product.nume}”?`)) {
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      setNotice(null)
      await deleteProduct(product.id, accessToken)
      if (editingProduct?.id === product.id) {
        resetForm()
      }
      await loadProducts(searchTerm)
      setNotice('Produsul a fost sters.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Produsul nu a putut fi sters.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <p className="admin-products-loading">Se incarca administrarea produselor...</p>
  }

  async function handleSearch(term: string) {
    try {
      setError(null)
      setSearchTerm(term)
      await loadProducts(term)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Produsele nu au putut fi cautate.')
    }
  }

  return (
    <main className="admin-products-page">
      <header className="admin-products-header">
        <div>
          <p className="admin-products-eyebrow">Administrare</p>
          <h1>Produse</h1>
          <p>Adauga produse noi, actualizeaza informatiile existente sau sterge produsele care nu mai sunt disponibile.</p>
        </div>
        {editingProduct && (
          <button type="button" className="admin-button admin-button-secondary" onClick={resetForm} disabled={isSubmitting}>
            Produs nou
          </button>
        )}
      </header>

      {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
      {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}

      <section className="admin-product-form-card" aria-labelledby="product-form-title">
        <h2 id="product-form-title">{editingProduct ? `Editeaza: ${editingProduct.nume}` : 'Adauga produs'}</h2>
        <form className="admin-product-form" onSubmit={handleSubmit}>
          <label>
            Nume
            <input value={form.nume} onChange={event => updateForm('nume', event.target.value)} maxLength={100} required />
          </label>
          <label>
            Categorie
            <select value={form.categorieId} onChange={event => updateForm('categorieId', event.target.value)} required>
              <option value="">Alege categoria</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.nume}</option>)}
            </select>
          </label>
          <label className="admin-form-full-width">
            Descriere
            <textarea value={form.descriere} onChange={event => updateForm('descriere', event.target.value)} maxLength={1000} rows={4} required />
          </label>
          <label>
            Pret (lei)
            <input type="number" min="0.01" max="1000000" step="0.01" value={form.pret} onChange={event => updateForm('pret', event.target.value)} required />
          </label>
          <label>
            Stoc
            <input type="number" min="0" step="1" value={form.stoc} onChange={event => updateForm('stoc', event.target.value)} required />
          </label>
          <div className="admin-form-actions">
            {editingProduct && <button type="button" className="admin-button admin-button-secondary" onClick={resetForm} disabled={isSubmitting}>Anuleaza</button>}
            <button type="submit" className="admin-button" disabled={isSubmitting}>{isSubmitting ? 'Se salveaza...' : editingProduct ? 'Salveaza modificarile' : 'Creeaza produsul'}</button>
          </div>
        </form>
      </section>

      {editingProduct && (
        <section className="admin-product-form-card">
          <h2>Imagini produs</h2>

          <div className="admin-image-upload">
            <div className="admin-image-picker-wrapper">
              <label
                htmlFor="product-images"
                className="admin-image-picker"
              >
                <span>＋</span>
                Alege imagini
              </label>

              <input
                id="product-images"
                type="file"
                accept="image/webp"
                multiple
                className="admin-image-input"
                onChange={(event) => {
                  const newFiles = Array.from(event.target.files ?? [])

                  setSelectedImages(previousImages => {
                    const combinedImages = [...previousImages, ...newFiles]

                    return combinedImages.filter((file, index, array) =>
                      array.findIndex(existing =>
                        existing.name === file.name &&
                        existing.size === file.size &&
                        existing.lastModified === file.lastModified
                      ) === index
                    )
                  })

                  event.target.value = ''
                }}
              />

              <span className="admin-image-count">
                {selectedImages.length > 0
                  ? `${selectedImages.length} imagini selectate`
                  : 'Niciun fisier selectat'}
              </span>
            </div>

            {selectedImages.length > 0 && (
              <div className="admin-selected-images">
                <h4>Imagini selectate ({selectedImages.length})</h4>

                <div className="admin-selected-images-grid">
                  {selectedImages.map((image, index) => (
                    <div
                      className="admin-selected-image"
                      key={`${image.name}-${image.size}-${image.lastModified}`}
                    >
                      <img
                        src={URL.createObjectURL(image)}
                        alt={image.name}
                      />

                      <button
                        type="button"
                        className="admin-remove-selected-image"
                        onClick={() => {
                          setSelectedImages(previous =>
                            previous.filter((_, i) => i !== index)
                          )
                        }}
                        disabled={isImageLoading}
                        title="Elimină imaginea"
                      >
                        ×
                      </button>

                      <span title={image.name}>
                        {image.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              className="admin-image-upload-button"
              onClick={handleUploadImage}
              disabled={isImageLoading || selectedImages.length === 0}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void handleUploadImage()
                }
              }}
            >
              {isImageLoading ? (
                <>
                  <span className="loading-spinner"></span>
                  Se încarca...
                </>
              ) : (
                'Încarcă'
              )}
            </button>
          </div>

          <div className="admin-product-images">
            {productImages.length === 0 ? (
              <p>Produsul nu are imagini.</p>
            ) : (
              productImages.map(image => (
                <div className="admin-product-image" key={image.id}>
                  <img
                    src={getImagineUrl(image.imagineUrl)}
                    alt={`Imagine produs ${editingProduct.nume}`}
                  />

                  {image.estePrincipala && (
                    <strong>Imagine principala</strong>
                  )}

                  {!image.estePrincipala && (
                    <button
                      type="button"
                      className="admin-table-button"
                      onClick={() => void handleSetMainImage(image.id)}
                      disabled={isImageLoading}
                    >
                      Seteaza principala
                    </button>
                  )}

                  <button
                    type="button"
                    className="admin-table-button admin-delete-button"
                    onClick={() => void handleDeleteImage(image.id)}
                    disabled={isImageLoading}
                  >
                    Sterge
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      <div className="admin-products-search">
        <ProductSearch onSearch={handleSearch} disabled={isSubmitting} />
      </div>

      <section className="admin-products-list" aria-labelledby="products-list-title">
        <div className="admin-products-list-heading">
          <h2 id="products-list-title">Produse existente</h2>
          <span>{products.length} produse afisate</span>
        </div>
        {products.length === 0 ? <p className="admin-products-empty">Nu exista produse.</p> : (
          <div className="admin-products-table-wrap">
            <table>
              <thead><tr><th>Nume</th><th>Categorie</th><th>Pret</th><th>Stoc</th><th>Actiuni</th></tr></thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td><strong>{product.nume}</strong><span>{product.descriere}</span></td>
                    <td>{product.numeCategorie}</td>
                    <td>{product.pret.toFixed(2)} lei</td>
                    <td>{product.stoc}</td>
                    <td className="admin-row-actions">
                      <button type="button" className="admin-table-button" onClick={() => openEdit(product)} disabled={isSubmitting}>Editeaza</button>
                      <button type="button" className="admin-table-button admin-delete-button" onClick={() => void handleDelete(product)} disabled={isSubmitting}>Sterge</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminProductsPage
