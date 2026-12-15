async function profilokBetoltese() {
    var valasz = await fetch('https://reeldev.hu/api/6b0fc68a73c84968578904/mgt-profilok')
    var adatok = await valasz.json()
    if (!valasz.ok || !Array.isArray(adatok)) throw new Error('A profilok nem tölthetők be.')
    return adatok
}

function profilMegjelenitese(profil) {
    var lista = document.querySelector('.profile-orders')
    var minta = document.querySelector('.profile-order-template')
    var rendelesek = profil.rendelesek
    var osszeg = 0
    lista.innerHTML = ''

    for (var i = 0; i < rendelesek.length; i++) {
        var rendeles = rendelesek[i]
        var kartya = minta.content.cloneNode(true)
        var tetelek = kartya.querySelector('.profile-order-items')
        var rendelesOsszege = 0
        kartya.querySelector('.profile-order-title').innerHTML = htmlSzoveg(rendeles.szam)

        for (var j = 0; j < rendeles.termekek.length; j++) {
            var termek = rendeles.termekek[j]
            var ar = termek.darab * termek.egysegar
            var sor = document.createElement('li')
            var leiras = termek.nev + ' · ' + termek.darab + ' db · ' + ar + ' Ft'
            if (termek.illatjegyek) leiras += ' · ' + vesszokkel(termek.illatjegyek)
            sor.innerHTML = htmlSzoveg(leiras)
            tetelek.appendChild(sor)
            rendelesOsszege += ar
        }

        kartya.querySelector('.profile-order-amount').innerHTML = rendelesOsszege + ' Ft'
        lista.appendChild(kartya)
        osszeg += rendelesOsszege
    }

    document.querySelector('.profile-order-count').innerHTML = rendelesek.length
    document.querySelector('.profile-order-total').innerHTML = osszeg + ' Ft'
    document.querySelector('.profile-empty').hidden = rendelesek.length > 0
    document.querySelector('.profile-facts').hidden = false
    document.querySelector('.profile-orders-section').hidden = false
    document.querySelector('.profile-active').innerHTML = 'Aktív profil: ' + htmlSzoveg(profil.nev)
    document.querySelector('.profile-active').hidden = false
}

async function profilOldal(valaszto) {
    var allapot = document.querySelector('.profile-status')
    var profilok
    try {
        profilok = await profilokBetoltese()
    } catch (hiba) {
        profilok = mentettProfilok
        allapot.innerHTML = 'A helyi mintaprofilok láthatók.'
    }
    if (!profilok.length) allapot.innerHTML = 'Még nincs elérhető profil.'
    allapot.hidden = !allapot.innerHTML
    document.querySelector('.profile-loader').hidden = true
    if (!profilok.length) return

    var aktiv = localStorage.getItem('mgt-aktiv-profil')
    for (var i = 0; i < profilok.length; i++) {
        valaszto.add(new Option(profilok[i].nev, i))
        if (profilok[i].profil === aktiv) {
            valaszto.value = i
            profilMegjelenitese(profilok[i])
        }
    }

    document.querySelector('.profile-content').hidden = false
    document.querySelector('.profile-start').addEventListener('click', () => {
        var profil = profilok[valaszto.value]
        localStorage.setItem('mgt-aktiv-profil', profil.profil)
        profilMegjelenitese(profil)
    })
}

function azonosTermek(elso, masodik) {
    if (elso.nev !== masodik.nev || elso.darab !== masodik.darab || elso.egysegar !== masodik.egysegar) return false
    var elsoJegyek = elso.illatjegyek || []
    var masodikJegyek = masodik.illatjegyek || []
    if (elsoJegyek.length !== masodikJegyek.length) return false
    for (var i = 0; i < elsoJegyek.length; i++) {
        if (elsoJegyek[i] !== masodikJegyek[i]) return false
    }
    return true
}

async function rendelesMentese(rendeles) {
    var adatok = await profilokBetoltese()
    var aktiv = localStorage.getItem('mgt-aktiv-profil')
    var profil
    var utolsoSzam = 0

    for (var i = 0; i < adatok.length; i++) {
        var sor = adatok[i]
        if (sor.profil === aktiv && sor.id) profil = sor

        var rendelesek = sor.rendelesek || []
        for (var j = 0; j < rendelesek.length; j++) {
            var mentett = rendelesek[j]
            if (sor === profil && rendeles.szam && mentett.szam === rendeles.szam &&
                mentett.termekek.length === 1 && azonosTermek(mentett.termekek[0], rendeles.termekek[0])) return

            if (/^MGT-[0-9]{3}$/.test(mentett.szam)) {
                utolsoSzam = Math.max(utolsoSzam, parseInt(mentett.szam.slice(4), 10))
            }
        }
    }

    if (!profil) throw new Error('Az aktív profil nem található.')
    if (utolsoSzam === 999) throw new Error('Elfogytak a háromjegyű rendelésszámok.')
    rendeles.szam = 'MGT-' + ('00' + (utolsoSzam + 1)).slice(-3)
    profil.rendelesek.push(rendeles)
    var valasz = await fetch('https://reeldev.hu/api/6b0fc68a73c84968578904/mgt-profilok/' + profil.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profil)
    })
    var eredmeny = await valasz.json()
    if (!valasz.ok || eredmeny.message !== 'Data updated') throw new Error('A rendelés mentése sikertelen.')
}

function rendelesUrlap(urlap, tipus, termekNev) {
    var gomb = urlap.querySelector('.order-send')
    var allapot = urlap.querySelector('.order-status')
    var profilLink = urlap.querySelector('.order-profile-link')
    var ar = tipus === 'egyedi' ? 24900 : 19900
    var rendeles
    var mentesFolyamatban = false

    urlap.querySelector('.order-price').innerHTML = ar + ' Ft / db'
    profilLink.hidden = !!localStorage.getItem('mgt-aktiv-profil')

    gomb.addEventListener('click', async () => {
        profilLink.hidden = !!localStorage.getItem('mgt-aktiv-profil')
        if (!profilLink.hidden || mentesFolyamatban || !urlap.reportValidity()) return
        var mezok = urlap.elements
        var termek = { nev: termekNev, darab: mezok.darab.valueAsNumber, egysegar: ar }
        if (tipus === 'egyedi') termek.illatjegyek = [mezok.fej.value, mezok.sziv.value, mezok.alap.value]

        if (!rendeles || !azonosTermek(rendeles.termekek[0], termek)) {
            rendeles = { termekek: [termek] }
        }
        mentesFolyamatban = true
        allapot.innerHTML = 'Rendelés mentése…'

        try {
            await rendelesMentese(rendeles)
            allapot.innerHTML = 'Rendelés mentve. Rendelésszám: ' + htmlSzoveg(rendeles.szam) + '.'
            rendeles = null
        } catch (hiba) {
            allapot.innerHTML = 'A rendelés mentése sikertelen.'
        }
        mentesFolyamatban = false
    })
}

var profilValaszto = document.querySelector('.profile-select')
if (profilValaszto) profilOldal(profilValaszto)

var egyediUrlap = document.querySelector('.custom-order-main .order-form')
if (egyediUrlap) rendelesUrlap(egyediUrlap, 'egyedi', 'Egyedi parfüm')
