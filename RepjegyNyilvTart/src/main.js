import 'bootstrap/dist/css/bootstrap.min.css'
import './style.css'

const jaratok = [
  { id: 1, jaratszam: 'WOW67821', jegyar: 69000, elindult: true, utiCel: 'Mogyoród', kesik: true },
  { id: 2, jaratszam: 'DAL49621', jegyar: 8979, elindult: false, utiCel: 'Szekszárd', kesik: false },
  { id: 3, jaratszam: 'BUD72341', jegyar: 15666, elindult: true, utiCel: 'Budapest', kesik: false },
  { id: 4, jaratszam: 'WIN60771', jegyar: 27924, elindult: false, utiCel: 'Winblows', kesik: true },
  { id: 5, jaratszam: 'TET12345', jegyar: 11111, elindult: false, utiCel: 'Tesztváros', kesik: false },
]

const ft = new Intl.NumberFormat('hu-HU')
const tbody = document.querySelector('#jaratok-tbody')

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
    cell.colSpan = 6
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

renderFlights(jaratok)
