import 'bootstrap/dist/css/bootstrap.min.css'
import './style.css'

const API_URL = 'http://localhost:3000/jaratok'
const mezok = ['jaratszam', 'jegyar', 'elindult', 'utiCel', 'kesik']
const ft = new Intl.NumberFormat('hu-HU')
const tbody = document.querySelector('#jaratok-tbody')
const form = document.querySelector('#flight-form')
const submitButton = document.querySelector('#submit-flight')
const message = document.querySelector('#app-message')
let jaratok = []

function showMessage(text, type = 'danger') {
  message.textContent = text
  message.className = `alert alert-${type} mt-4 mb-0`
  message.hidden = false
}

function isFlight(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    Number.isInteger(value.id) &&
    typeof value.jaratszam === 'string' &&
    typeof value.jegyar === 'number' &&
    Number.isFinite(value.jegyar) &&
    typeof value.elindult === 'boolean' &&
    typeof value.utiCel === 'string' &&
    typeof value.kesik === 'boolean'
  )
}

function addCell(row, value, className = '') {
  const cell = document.createElement('td')
  cell.textContent = String(value)
  cell.className = className
  row.append(cell)
}

function renderFlights(flights) {
  tbody.replaceChildren()

  if (flights.length === 0) {
    const row = document.createElement('tr')
    const cell = document.createElement('td')
    cell.colSpan = 7
    cell.className = 'text-center text-body-secondary py-4'
    cell.textContent = 'Nincs megjeleníthető járat.'
    row.append(cell)
    tbody.append(row)
  }

  flights.forEach((jarat) => {
    const row = document.createElement('tr')
    addCell(row, jarat.id)
    addCell(row, jarat.jaratszam)
    addCell(
      row,
      `${ft.format(jarat.jegyar)} Ft`,
      jarat.jegyar >= 30000 ? 'text-danger fw-semibold' : 'text-success',
    )
    addCell(row, jarat.elindult ? 'Igen' : 'Nem')
    addCell(row, jarat.utiCel)
    addCell(row, jarat.kesik ? 'Igen' : 'Nem')

    const actionCell = document.createElement('td')
    const deleteButton = document.createElement('button')
    deleteButton.type = 'button'
    deleteButton.className = 'btn btn-outline-danger btn-sm'
    deleteButton.dataset.deleteId = String(jarat.id)
    deleteButton.textContent = 'Törlés'
    deleteButton.setAttribute('aria-label', `${jarat.jaratszam} járat törlése`)
    actionCell.append(deleteButton)
    row.append(actionCell)
    tbody.append(row)
  })

  const osszeg = flights.reduce((sum, jarat) => sum + jarat.jegyar, 0)
  const atlag = flights.length === 0 ? 0 : Math.round(osszeg / flights.length)
  const kesoJaratok = flights.filter((jarat) => jarat.kesik).length

  document.querySelector('#stat-count').textContent = String(flights.length)
  document.querySelector('#stat-total').textContent = `${ft.format(osszeg)} Ft`
  document.querySelector('#stat-average').textContent = `${ft.format(atlag)} Ft`
  document.querySelector('#stat-delayed').textContent = String(kesoJaratok)
}

tbody.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-delete-id]')
  if (!button || button.disabled) return

  const id = button.dataset.deleteId
  const jarat = jaratok.find((item) => String(item.id) === id)
  if (!jarat || !window.confirm(`Biztosan törlöd a(z) ${jarat.jaratszam} járatot?`)) return

  button.disabled = true
  message.hidden = true

  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (!response.ok) throw new Error(`A járat törlése sikertelen (HTTP ${response.status}).`)

    jaratok = jaratok.filter((item) => String(item.id) !== id)
    renderFlights(jaratok)
    showMessage('A járat sikeresen törölve.', 'success')
  } catch (error) {
    button.disabled = false
    showMessage(error instanceof Error ? error.message : 'Ismeretlen hiba történt törlés közben.')
  }
})

function setFieldError(name, error = '') {
  const field = form.elements[name]
  const feedback = field.parentElement.querySelector('.invalid-feedback')
  field.classList.toggle('is-invalid', Boolean(error))
  feedback.textContent = error
}

function validateFlight(data) {
  const errors = {}
  const price = Number(data.jegyar)

  if (!data.jaratszam.trim()) errors.jaratszam = 'A járatszám megadása kötelező.'
  if (data.jegyar.trim() === '') errors.jegyar = 'A jegyár megadása kötelező.'
  else if (!Number.isInteger(price) || price < 0) errors.jegyar = 'Egész, nem negatív jegyárat adj meg.'
  if (!data.elindult) errors.elindult = 'Válaszd ki, hogy a járat elindult-e.'
  if (!data.utiCel.trim()) errors.utiCel = 'Az úti cél megadása kötelező.'
  if (!data.kesik) errors.kesik = 'Válaszd ki, hogy a járat késik-e.'

  return errors
}

async function loadFlights() {
  const response = await fetch(API_URL)
  if (!response.ok) throw new Error(`A járatok lekérése sikertelen (HTTP ${response.status}).`)

  const data = await response.json()
  if (!Array.isArray(data) || !data.every(isFlight)) {
    throw new Error('A szerver hibás formátumú járatadatokat küldött.')
  }

  jaratok = data
  renderFlights(jaratok)
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const data = Object.fromEntries(mezok.map((name) => [name, form.elements[name].value]))
  const errors = validateFlight(data)
  mezok.forEach((name) => setFieldError(name, errors[name]))

  if (Object.keys(errors).length > 0) {
    form.elements[Object.keys(errors)[0]].focus()
    return
  }

  const ujJarat = {
    jaratszam: data.jaratszam.trim(),
    jegyar: Number(data.jegyar),
    elindult: data.elindult === 'true',
    utiCel: data.utiCel.trim(),
    kesik: data.kesik === 'true',
  }

  submitButton.disabled = true
  message.hidden = true

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ujJarat),
    })
    if (!response.ok) throw new Error(`A járat mentése sikertelen (HTTP ${response.status}).`)

    const mentettJarat = await response.json()
    if (!isFlight(mentettJarat)) throw new Error('A szerver hibás választ adott mentéskor.')

    jaratok.push(mentettJarat)
    renderFlights(jaratok)
    form.reset()
    mezok.forEach((name) => setFieldError(name))
    showMessage('A járat sikeresen hozzáadva.', 'success')
  } catch (error) {
    showMessage(error instanceof Error ? error.message : 'Ismeretlen hiba történt a mentés közben.')
  } finally {
    submitButton.disabled = false
  }
})

mezok.forEach((name) => {
  form.elements[name].addEventListener('input', () => setFieldError(name))
  form.elements[name].addEventListener('change', () => setFieldError(name))
})

loadFlights().catch((error) => {
  renderFlights([])
  showMessage(
    error instanceof Error
      ? `${error.message} Indítsd el a JSON Servert az npm run server paranccsal.`
      : 'Nem sikerült betölteni a járatokat.',
  )
})
