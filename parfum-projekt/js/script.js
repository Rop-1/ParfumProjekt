var menuGomb = document.querySelector('a .bi-list')
var bezarGomb = document.querySelector('a .bi-x-lg')
var menu = document.querySelector('header nav')

menuGomb.addEventListener('click', function () {
    menu.classList.add('open')
    menuGomb.classList.add('d-none')
    bezarGomb.classList.remove('d-none')
})

bezarGomb.addEventListener('click', function () {
    menu.classList.remove('open')
    bezarGomb.classList.add('d-none')
    menuGomb.classList.remove('d-none')
})

var termekek
var termekLista = document.querySelector('.product-list')
var termekOldal = document.querySelector('.product-main')
var katalogusAllapot = document.querySelector('.catalog-status, .product-status')
var tipusNevek = { men: 'Férfi', women: 'Női', unisex: 'Uniszex' }
var betoltesJelzo = document.querySelector('.page-loader')
var szuroUrlap = document.querySelector('.filter-form')
var szures = { nev: '', tipus: '', illatcsalad: '' }

function htmlSzoveg(ertek) {
    return String(ertek ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

async function termekekBetoltese() {
    betoltesJelzo.classList.replace('d-none', 'd-block')
    termekek = parfumok
    try {
        var valasz = await fetch('https://reeldev.hu/api/data/6b0fc68a73c84968578904/mgt-parfumok.json')
        var adatok = await valasz.json()
        if (valasz.ok && Array.isArray(adatok)) termekek = adatok
    } catch (hiba) {
        console.error(hiba)
    }
    if (termekLista) kollekcioMegjelenitese()
    if (termekOldal) termekMegjelenitese()
    betoltesJelzo.classList.replace('d-block', 'd-none')
}

function kepMegjelenitese(tarolo, termek) {
    if (!termek.img) return

    var kep = tarolo.querySelector('img')
    kep.src = termek.img
    kep.hidden = false
    tarolo.querySelector('.photo-placeholder').hidden = true
}

function kollekcioMegjelenitese() {
    var kereses = szures.nev.trim().toLowerCase()
    var illatcsalad = szures.illatcsalad.trim().toLowerCase()
    var talalat = false
    termekLista.innerHTML = ''

    for (var i = 0; i < termekek.length; i++) {
        var termek = termekek[i]
        var nev = (termek.name + ' ' + termek.house).toLowerCase()
        var csalad = (termek.family || '').toLowerCase()
        if (!nev.includes(kereses) || (szures.tipus && termek.gender !== szures.tipus) || !csalad.includes(illatcsalad)) continue

        talalat = true
        var kartya = document.createElement('article')
        kartya.className = 'col'
        kartya.innerHTML = `
            <a class="product product-card-link d-block h-100 text-decoration-none text-reset">
                <div class="product-photo position-relative d-flex align-items-center justify-content-center overflow-hidden">
                    <img class="position-absolute top-0 start-0 w-100 h-100 object-fit-contain bg-white" alt="" width="640" height="640" loading="lazy" hidden>
                    <span class="photo-placeholder small text-center text-white opacity-75 p-2">A kép nem érhető el.</span>
                </div>
                <div class="p-2 p-md-3">
                    <p class="card-house mb-2"></p>
                    <h2 class="card-name"></h2>
                    <p class="card-family mb-0"></p>
                </div>
            </a>
        `

        kartya.querySelector('a').href = 'product.html?id=' + termek.id
        kartya.querySelector('.card-name').innerHTML = htmlSzoveg(termek.name)
        kartya.querySelector('.card-house').innerHTML = htmlSzoveg(termek.house)
        kartya.querySelector('.card-family').innerHTML = htmlSzoveg(termek.family)
        kepMegjelenitese(kartya, termek)
        termekLista.appendChild(kartya)
    }

    katalogusAllapot.hidden = talalat
}

function termekMegjelenitese() {
    var azonosito = window.location.search.replace('?id=', '')
    var termek

    for (var i = 0; i < termekek.length; i++) {
        if (termekek[i].id === azonosito) {
            termek = termekek[i]
            break
        }
    }

    if (!termek) {
        katalogusAllapot.innerHTML = 'A parfüm nem található.'
        return
    }

    document.title = termek.name + ' – MGT.'
    termekOldal.querySelector('.product-name').innerHTML = htmlSzoveg(termek.name)
    termekOldal.querySelector('.product-folder').innerHTML = htmlSzoveg(termek.name)
    termekOldal.querySelector('.product-house').innerHTML = htmlSzoveg(termek.house)
    termekOldal.querySelector('.product-family').innerHTML = htmlSzoveg(termek.family)
    termekOldal.querySelector('.product-gender').innerHTML = htmlSzoveg(tipusNevek[termek.gender] || termek.gender)
    termekOldal.querySelector('.product-year').innerHTML = htmlSzoveg(termek.year || '')
    termekOldal.querySelector('.product-year-row').classList.toggle('d-none', !termek.year)
    termekOldal.querySelector('.product-character').innerHTML = htmlSzoveg(termek.character || 'Jelenleg nincs leírás.')
    termekOldal.querySelector('.product-notes').innerHTML = htmlSzoveg(vesszokkel(termek.key_notes || []) || 'Jelenleg nincs adat.')
    termekOldal.querySelector('.product-accords').innerHTML = htmlSzoveg(vesszokkel(termek.accords || []) || 'Jelenleg nincs adat.')
    termekOldal.querySelector('.product-image').alt = termek.name
    kepMegjelenitese(termekOldal, termek)

    termekOldal.querySelector('.product-container').hidden = false
    rendelesUrlap(termekOldal.querySelector('.order-form'), 'termek', termek.name)
    katalogusAllapot.hidden = true
}

function szurokBeallitasa() {
    var szuroAblak = bootstrap.Modal.getOrCreateInstance(document.querySelector('.collection-filter-modal'))
    function szuresAlkalmazasa() {
        szures.nev = szuroUrlap.elements.kereses.value
        szures.tipus = szuroUrlap.elements.tipus.value
        szures.illatcsalad = szuroUrlap.elements.illatcsalad.value
        szuroAblak.hide()
        kollekcioMegjelenitese()
    }

    szuroUrlap.querySelector('.filter-apply').addEventListener('click', szuresAlkalmazasa)
    szuroUrlap.querySelector('.filter-clear').addEventListener('click', () => {
        szuroUrlap.reset()
        szuresAlkalmazasa()
    })
}

function vesszokkel(lista) {
    var szoveg = ''
    for (var i = 0; i < lista.length; i++) {
        if (i > 0) szoveg += ', '
        szoveg += lista[i]
    }
    return szoveg
}

document.addEventListener('DOMContentLoaded', () => {
    if (termekLista) szurokBeallitasa()
    if (termekLista || termekOldal) termekekBetoltese()

    var kuldes = document.querySelector('.kuldes')
    if (kuldes) {
        kuldes.addEventListener('click', () => {
            var nev = document.querySelector('.nev').value
            var emailCim = document.querySelector('.email').value
            var targy = document.querySelector('.targy').value
            var uzenet = document.querySelector('.textarea').value

            if (nev === '' || emailCim === '' || targy === '' || uzenet === '') {
                alert('Tölts ki minden mezőt!')
            } else {
                alert('Minden mező ki van töltve. Ez egy próbaűrlap.')
            }
        })
    }
})
