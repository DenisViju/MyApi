import { useState, type FormEvent } from 'react'
import './ProductSearch.css'

type ProductSearchProps = {
  onSearch: (term: string) => void | Promise<void>
  placeholder?: string
  disabled?: boolean
}

function ProductSearch({
  onSearch,
  placeholder = 'Cauta produse...',
  disabled = false,
}: ProductSearchProps) {
  const [value, setValue] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void onSearch(value.trim())
  }

  return (
    <form className="product-search" role="search" onSubmit={handleSubmit}>
      <label className="product-search-label" htmlFor="product-search-input">
        Cauta produse
      </label>
      <input
        id="product-search-input"
        type="search"
        value={value}
        onChange={event => setValue(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
      <button type="submit" disabled={disabled}>Cauta</button>
    </form>
  )
}

export default ProductSearch
