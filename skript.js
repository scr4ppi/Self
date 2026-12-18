/* =============================================================================
   SKRIPT.JS — INTERAKTIVE LOGIK FÜR JANS WEBSITE
   =============================================================================
   Alle Variablen, Funktionen und Kommentare sind auf Deutsch gehalten.

   ÜBERSICHT DER MODULE:
   1. Zentrale Daten (Typewriter-Wörter, vCard-Kontakt & Projekt-Details)
   2. Automatische Dunkelmodus-Erkennung (System-Setting + manueller Schalter)
   3. Typewriter-Effekt im Hero
   4. Interaktive 3D-Visitenkarte (Maus-Lichtglanz, 3D-Flip, vCard & Ladezeit)
   5. Fokus-Bereich (Klick & Scroll wechseln das Vorschaubild)
   6. Portfolio-Vorschau-Modal
   7. Kontaktformular-Prüfung (Formspree) & Mobiles Menü
   8. Einblenden beim Scrollen & Start
   ============================================================================= */

'use strict';

/* =============================================================================
   1. ZENTRALE DATEN — HIER KANNST DU INHALTE SCHNELL ANPASSEN
   ============================================================================= */
const SEITEN_DATEN = {
    // Wörter für den Tipp-Effekt im Hero-Bereich
    schreibmaschineWoerter: [
        'Webdesigner.',
        'HTML Experte.',
        'App-Entwickler.',
        'Tech-Partner.'
    ],

    // Daten für den automatischen vCard-Download (.vcf)
    visitenkarte: {
        name: 'Jan',
        rolle: 'Webdesign, Mobile Apps & IT-Support',
        website: 'https://scr4ppi.github.io/Self/',
        github: 'https://github.com/scr4ppi'
    },

    // Detail-Texte für das Projekt-Modal beim Anklicken einer Projektkarte
    projekte: {
        corporate: {
            tag: 'Webdesign · Performance',
            titel: 'B2B Corporate Site',
            bild: 'bilder/projekt-corporate.jpg',
            text: 'Performance-optimierte Firmenwebsite für den Mittelstand mit klarem Anfrage-Pfad, sauberem HTML/CSS und blitzschnellen Ladezeiten.'
        },
        portfolio: {
            tag: 'Webdesign · Editorial',
            titel: 'Privates Fotografie-Portfolio',
            bild: 'bilder/projekt-portfolio.jpg',
            text: 'Minimalistisches Galerie-Design für Kreative mit großzügigem Weißraum, perfekter Mobil-Darstellung und 100/100 Performance.'
        },
        'mobile-app': {
            tag: 'Mobile App · iOS & Android',
            titel: 'Native Mobile App',
            bild: 'bilder/projekt-mobile-app.jpg',
            text: 'Intuitives Interface für eine mobile Anwendung mit Echtzeit-Daten und flüssiger Bedienung — konzipiert für iOS und Android.'
        }
    }
};


/* =============================================================================
   2. AUTOMATISCHE DUNKELMODUS-ERKENNUNG (SYSTEM + MANUELLER SCHALTER)
   - Prüft automatisch `prefers-color-scheme: dark` des Betriebssystems.
   - Reagiert sofort live, falls das Gerät zwischen Hell und Dunkel wechselt.
   - Ein Klick auf den Button schaltet manuell um; wählt man wieder das
     System-Theme, kehrt die Seite automatisch in den Auto-Modus zurück.
   ============================================================================= */
function initialisiereAutomatischenDunkelmodus() {
    const knopf = document.getElementById('knopf-thema');
    const metaFarbe = document.getElementById('meta-thema-farbe');
    const anzeige = document.getElementById('messwert-thema');
    const systemAbfrage = window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const wendeThemaAn = (thema, istAuto) => {
        document.documentElement.setAttribute('data-thema', thema);
        document.documentElement.setAttribute('data-thema-modus', istAuto ? 'auto' : 'manuell');

        // Browser-Adressleiste auf Smartphones farblich anpassen
        if (metaFarbe) {
            metaFarbe.setAttribute('content', thema === 'dunkel' ? '#172033' : '#f8fafc');
        }

        // Zeigt auf der 3D-Visitenkarte dezent an, ob der Modus automatisch erkannt wurde
        if (anzeige) {
            const label = thema === 'dunkel' ? 'Dunkel' : 'Hell';
            anzeige.textContent = istAuto ? `Auto · ${label}` : label;
        }
    };

    // Liest aktuellen Status beim Seitenstart aus (wurde im <head> bereits flackerfrei gesetzt)
    const leseSystemThema = () => (systemAbfrage && systemAbfrage.matches ? 'dunkel' : 'hell');

    const synchronisiereStart = () => {
        let gespeichert = null;
        try {
            gespeichert = localStorage.getItem('jan_thema_wahl');
        } catch (_) {
            // Privat-Modus ignorieren
        }

        if (gespeichert === 'dunkel' || gespeichert === 'hell') {
            wendeThemaAn(gespeichert, false);
        } else {
            wendeThemaAn(leseSystemThema(), true);
        }
    };

    // Live-Erkennung: Wenn das Betriebssystem z. B. abends auf Dunkelmodus stellt
    if (systemAbfrage) {
        const beiSystemWechsel = (ereignis) => {
            let manuellGesetzt = null;
            try {
                manuellGesetzt = localStorage.getItem('jan_thema_wahl');
            } catch (_) {
                // Ignorieren
            }
            if (!manuellGesetzt) {
                wendeThemaAn(ereignis.matches ? 'dunkel' : 'hell', true);
            }
        };

        if (systemAbfrage.addEventListener) {
            systemAbfrage.addEventListener('change', beiSystemWechsel);
        } else if (systemAbfrage.addListener) {
            systemAbfrage.addListener(beiSystemWechsel);
        }
    }

    // Manueller Umschalter in der Navigation
    if (knopf) {
        knopf.addEventListener('click', () => {
            const aktuell = document.documentElement.getAttribute('data-thema') || 'hell';
            const neu = aktuell === 'dunkel' ? 'hell' : 'dunkel';
            const system = leseSystemThema();

            try {
                // Wenn das neue Thema wieder dem System entspricht -> zurück in Auto-Modus
                if (neu === system) {
                    localStorage.removeItem('jan_thema_wahl');
                    wendeThemaAn(neu, true);
                } else {
                    localStorage.setItem('jan_thema_wahl', neu);
                    wendeThemaAn(neu, false);
                }
            } catch (_) {
                wendeThemaAn(neu, false);
            }
        });
    }

    synchronisiereStart();
}


/* =============================================================================
   3. TYPEWRITER-EFFEKT IM HERO
   ============================================================================= */
function initialisiereSchreibmaschine() {
    const element = document.getElementById('schreibmaschine');
    if (!element) return;

    const woerter = SEITEN_DATEN.schreibmaschineWoerter;
    if (!woerter.length) return;

    // Bei reduzierter Bewegung statisch das erste Wort anzeigen
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        element.textContent = woerter[0];
        return;
    }

    let wortIndex = 0;
    let zeichenIndex = woerter[0].length;
    let loeschtGerade = true;

    const tippe = () => {
        const aktuellesWort = woerter[wortIndex];
        zeichenIndex = loeschtGerade ? zeichenIndex - 1 : zeichenIndex + 1;
        element.textContent = aktuellesWort.substring(0, zeichenIndex);

        let pauseMs = loeschtGerade ? 42 : 95;

        if (!loeschtGerade && zeichenIndex === aktuellesWort.length) {
            pauseMs = 1900; // Lesepause am Wortende
            loeschtGerade = true;
        } else if (loeschtGerade && zeichenIndex === 0) {
            loeschtGerade = false;
            wortIndex = (wortIndex + 1) % woerter.length;
            pauseMs = 360;
        }

        setTimeout(tippe, pauseMs);
    };

    // Startet erst nach kurzer Lesepause des ersten Wortes
    setTimeout(tippe, 1800);
}


/* =============================================================================
   4. INTERAKTIVE 3D-VISITENKARTE IM HERO (NEIGUNG, FLIP, VCARD & LADEZEIT)
   ============================================================================= */
function ladeVCardHerunter() {
    const v = SEITEN_DATEN.visitenkarte;
    const inhalt = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${v.name} — Webdesign & Entwicklung`,
        `N:;${v.name};;;`,
        `TITLE:${v.rolle}`,
        `URL:${v.website}`,
        `NOTE:Websites, Mobile Apps & IT-Support. GitHub: ${v.github}`,
        'END:VCARD'
    ].join('\r\n');

    const datei = new Blob([inhalt], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(datei);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Jan-Kontakt.vcf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initialisiereVisitenkarte() {
    const buehne = document.getElementById('visitenkarte-buehne');
    const koerper = document.getElementById('visitenkarte-koerper');
    const vorn = document.getElementById('karte-vorn');
    const hinten = document.getElementById('karte-hinten');
    const glanz = document.getElementById('karte-glanz');
    const vcardKnopf = document.getElementById('knopf-vcard');
    const ladezeitFeld = document.getElementById('messwert-ladezeit');

    // Echte Ladezeit aus der Browser-Performance-API anzeigen
    const zeigeLadezeit = () => {
        if (!ladezeitFeld) return;
        let ms = Math.round(performance.now());
        const nav = performance.getEntriesByType?.('navigation');
        if (nav && nav[0]) {
            const gemessen = Math.round(nav[0].domContentLoadedEventEnd || nav[0].responseEnd);
            if (gemessen > 0) ms = gemessen;
        }
        ladezeitFeld.textContent = `${ms} ms`;
    };
    if (document.readyState === 'complete') zeigeLadezeit();
    else {
        window.addEventListener('load', zeigeLadezeit, { once: true });
        zeigeLadezeit();
    }

    // Kontakt-Download (.vcf)
    if (vcardKnopf) {
        vcardKnopf.addEventListener('click', () => {
            ladeVCardHerunter();
            const text = vcardKnopf.querySelector('span');
            if (text) {
                text.textContent = 'Gespeichert ✓';
                setTimeout(() => { text.textContent = 'Kontakt (.vcf)'; }, 1800);
            }
        });
    }

    if (!buehne || !koerper) return;

    let istGewendet = false;
    const setzeGewendet = (aufRueckseite) => {
        istGewendet = Boolean(aufRueckseite);
        koerper.style.transform = '';
        koerper.classList.toggle('gewendet', istGewendet);
        vorn?.setAttribute('aria-hidden', String(istGewendet));
        hinten?.setAttribute('aria-hidden', String(!istGewendet));
    };

    document.getElementById('knopf-karte-wenden')?.addEventListener('click', () => setzeGewendet(true));
    document.getElementById('knopf-karte-zurueck')?.addEventListener('click', () => setzeGewendet(false));
    document.getElementById('karte-zu-kontakt')?.addEventListener('click', () => setzeGewendet(false));

    // Subtile 3D-Neigung & Lichtglanz bei Mausbewegung
    const reduzierteBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hatMaus = window.matchMedia('(pointer: fine)').matches;

    if (!reduzierteBewegung && hatMaus) {
        buehne.addEventListener('mousemove', (e) => {
            if (istGewendet) return;
            const box = buehne.getBoundingClientRect();
            const xProz = ((e.clientX - box.left) / box.width) * 100;
            const yProz = ((e.clientY - box.top) / box.height) * 100;

            if (glanz) {
                glanz.style.setProperty('--glanz-x', `${xProz.toFixed(1)}%`);
                glanz.style.setProperty('--glanz-y', `${yProz.toFixed(1)}%`);
            }

            const drehY = ((xProz - 50) / 50) * 5;
            const drehX = -((yProz - 50) / 50) * 4;
            koerper.style.transition = 'transform 140ms ease-out';
            koerper.style.transform = `rotateX(${drehX.toFixed(2)}deg) rotateY(${drehY.toFixed(2)}deg)`;
        });

        buehne.addEventListener('mouseleave', () => {
            koerper.style.transition = '';
            if (!istGewendet) koerper.style.transform = '';
        });
    }
}


/* =============================================================================
   5. FOKUS-BEREICH (KLICK & SCROLL WECHSELN DAS VORSCHAUBILD)
   ============================================================================= */
function initialisiereFokusBereich() {
    const karten = document.querySelectorAll('.fokus-karte');
    const bild = document.getElementById('fokus-bild');
    if (!karten.length || !bild) return;

    const aktiviereKarte = (karte) => {
        karten.forEach((k) => k.classList.toggle('aktiv', k === karte));
        const neueQuelle = karte.dataset.bild;
        const neuesAlt = karte.dataset.bildAlt || 'Webdesign Vorschau';

        if (neueQuelle && !bild.src.endsWith(neueQuelle)) {
            bild.style.opacity = '0';
            setTimeout(() => {
                bild.src = neueQuelle;
                bild.alt = neuesAlt;
                bild.style.opacity = '1';
            }, 180);
        }
    };

    // Sofortiger Wechsel bei Klick oder Tastatur-Fokus (Enter/Space)
    karten.forEach((karte) => {
        karte.addEventListener('click', () => aktiviereKarte(karte));
        karte.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                aktiviereKarte(karte);
            }
        });
    });

    // Zusätzlich sanfter Wechsel beim Scrollen auf Desktop-Monitoren
    if (window.innerWidth > 960 && 'IntersectionObserver' in window) {
        const beobachter = new IntersectionObserver(
            (eintraege) => {
                eintraege.forEach((eintrag) => {
                    if (eintrag.isIntersecting) aktiviereKarte(eintrag.target);
                });
            },
            { rootMargin: '-32% 0px -42% 0px' }
        );
        karten.forEach((karte) => beobachter.observe(karte));
    }
}


/* =============================================================================
   6. PORTFOLIO-VORSCHAU-MODAL
   ============================================================================= */
function initialisiereProjektModal() {
    const modal = document.getElementById('projekt-modal');
    const schliessen = document.getElementById('modal-schliessen');
    const anfragen = document.getElementById('modal-anfragen');
    if (!modal) return;

    let aktuellesProjekt = null;

    const oeffneModal = (projektId) => {
        const daten = SEITEN_DATEN.projekte[projektId];
        if (!daten) return;

        aktuellesProjekt = daten;
        document.getElementById('modal-tag').textContent = daten.tag;
        document.getElementById('modal-titel').textContent = daten.titel;
        document.getElementById('modal-beschreibung').textContent = daten.text;

        const img = document.getElementById('modal-bild');
        img.src = daten.bild;
        img.alt = daten.titel;

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        schliessen?.focus();
    };

    const schliesseModal = () => {
        modal.hidden = true;
        document.body.style.overflow = '';
    };

    document.querySelectorAll('.projekt-karte[data-projekt]').forEach((karte) => {
        karte.addEventListener('click', () => oeffneModal(karte.dataset.projekt));
        karte.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                oeffneModal(karte.dataset.projekt);
            }
        });
    });

    schliessen?.addEventListener('click', schliesseModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) schliesseModal();
    });

    anfragen?.addEventListener('click', () => {
        if (!aktuellesProjekt) return;
        schliesseModal();

        const betreff = document.getElementById('eingabe-betreff');
        const nachricht = document.getElementById('eingabe-nachricht');
        if (betreff) betreff.value = `Anfrage ähnlich zu: ${aktuellesProjekt.titel}`;
        if (nachricht) {
            nachricht.value = `Hallo Jan,\n\nmir gefällt deine Referenz „${aktuellesProjekt.titel}“. Ich plane etwas Ähnliches und würde mich über eine kurze Rückmeldung freuen:\n\n`;
        }
        document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) schliesseModal();
    });
}


/* =============================================================================
   7. KONTAKTFORMULAR (FORMSPREE) & MOBILES MENÜ
   ============================================================================= */
function initialisiereKontaktUndNavigation() {
    // --- Mobiles Menü ---
    const mobilKnopf = document.getElementById('knopf-mobilmenue');
    const mobilMenue = document.getElementById('mobil-menue');

    if (mobilKnopf && mobilMenue) {
        const schliesseMenue = () => {
            mobilMenue.hidden = true;
            mobilKnopf.setAttribute('aria-expanded', 'false');
        };

        mobilKnopf.addEventListener('click', () => {
            const offen = !mobilMenue.hidden;
            mobilMenue.hidden = offen;
            mobilKnopf.setAttribute('aria-expanded', String(!offen));
        });

        mobilMenue.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', schliesseMenue);
        });
    }

    // --- Kontaktformular mit Prüfung & Formspree ---
    const formular = document.getElementById('kontakt-formular');
    const meldung = document.getElementById('formular-meldung');
    const knopf = document.getElementById('knopf-absenden');
    if (!formular || !meldung) return;

    const zeigeMeldung = (typ, text) => {
        meldung.className = `formular-meldung ${typ}`;
        meldung.textContent = text;
        meldung.hidden = false;
    };

    formular.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('eingabe-name').value.trim();
        const email = document.getElementById('eingabe-email').value.trim();
        const betreff = document.getElementById('eingabe-betreff').value.trim();
        const nachricht = document.getElementById('eingabe-nachricht').value.trim();

        if (!name || !email || !betreff || !nachricht) {
            zeigeMeldung('fehler', 'Bitte fülle alle Felder kurz aus.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            zeigeMeldung('fehler', 'Bitte prüfe deine E-Mail-Adresse.');
            return;
        }

        const ziel = formular.getAttribute('action') || '';
        if (ziel.includes('DEINE_FORMULAR_ID')) {
            zeigeMeldung(
                'hinweis',
                'Eingaben vollständig! Hinweis für Jan: Trage in index.html beim Formular deine Formspree-ID ein, damit Anfragen live zugestellt werden.'
            );
            return;
        }

        if (knopf) knopf.disabled = true;
        zeigeMeldung('hinweis', 'Nachricht wird gesendet...');

        try {
            const antwort = await fetch(ziel, {
                method: 'POST',
                body: new FormData(formular),
                headers: { Accept: 'application/json' }
            });
            if (antwort.ok) {
                formular.reset();
                zeigeMeldung('erfolg', 'Vielen Dank! Deine Nachricht ist angekommen — ich melde mich zeitnah.');
            } else {
                zeigeMeldung('fehler', 'Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut.');
            }
        } catch (_) {
            zeigeMeldung('fehler', 'Keine Verbindung möglich. Bitte prüfe deine Internetverbindung.');
        } finally {
            if (knopf) knopf.disabled = false;
        }
    });
}


/* =============================================================================
   8. EINBLENDEN BEIM SCROLLEN & START ALLER MODULE
   ============================================================================= */
function initialisiereEinblenden() {
    const elemente = document.querySelectorAll('.einblenden');
    if (!elemente.length) return;

    if (!('IntersectionObserver' in window)) {
        elemente.forEach((el) => el.classList.add('sichtbar'));
        return;
    }

    const beobachter = new IntersectionObserver(
        (eintraege, obs) => {
            eintraege.forEach((eintrag) => {
                if (eintrag.isIntersecting) {
                    eintrag.target.classList.add('sichtbar');
                    obs.unobserve(eintrag.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    elemente.forEach((el) => beobachter.observe(el));
}

/* =============================================================================
   9. NFC-WILLKOMMENSMODUS (?nfc=1)
   Wenn ein Kunde deine physische NFC-Visitenkarte ans Smartphone hält,
   öffnet der Chip die Adresse https://scr4ppi.github.io/Self/?nfc=1
   und zeigt automatisch das 1-Klick-Kontakt-Banner an.
   ============================================================================= */
function initialisiereNfcWillkommen() {
    const banner = document.getElementById('nfc-willkommen');
    if (!banner) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('nfc') === '1' || params.get('quelle') === 'nfc') {
        banner.hidden = false;
    }

    document.getElementById('nfc-banner-vcard')?.addEventListener('click', () => {
        ladeVCardHerunter();
        const knopf = document.getElementById('nfc-banner-vcard');
        if (knopf) {
            knopf.textContent = 'Kontakt gespeichert ✓';
            setTimeout(() => { knopf.textContent = 'Kontakt speichern (.vcf)'; }, 1800);
        }
    });

    document.getElementById('nfc-banner-schliessen')?.addEventListener('click', () => {
        banner.hidden = true;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const jahr = document.getElementById('aktuelles-jahr');
    if (jahr) jahr.textContent = String(new Date().getFullYear());

    initialisiereAutomatischenDunkelmodus();
    initialisiereNfcWillkommen();
    initialisiereTechnikHintergrund();
    initialisiereSchreibmaschine();
    initialisiereVisitenkarte();
    initialisiereFokusBereich();
    initialisiereProjektModal();
    initialisiereKontaktUndNavigation();
    initialisiereEinblenden();
});


/* =============================================================================
   TECHNIK-HINTERGRUND: Sehr dezentes Netz aus langsam driftenden Punkten.
   Pausiert bei "reduzierte Bewegung" und wenn der Tab nicht sichtbar ist.
   ============================================================================= */
function initialisiereTechnikHintergrund() {
    const leinwand = document.getElementById('technik-hintergrund');
    if (!leinwand) return;
    const ctx = leinwand.getContext('2d');
    const reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let breite, hoehe, punkte = [];

    function anpassen() {
        breite = leinwand.width = window.innerWidth;
        hoehe = leinwand.height = window.innerHeight;
        const anzahl = Math.min(70, Math.round(breite * hoehe / 22000));
        punkte = Array.from({ length: anzahl }, () => ({
            x: Math.random() * breite, y: Math.random() * hoehe,
            vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25
        }));
    }

    function zeichnen() {
        ctx.clearRect(0, 0, breite, hoehe);
        const dunkel = document.documentElement.getAttribute('data-thema') === 'dunkel';
        const farbe = dunkel ? '147,197,253' : '37,99,235';
        for (const p of punkte) {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > breite) p.vx *= -1;
            if (p.y < 0 || p.y > hoehe) p.vy *= -1;
            ctx.fillStyle = `rgba(${farbe},0.28)`;
            ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.283); ctx.fill();
        }
        // Linien zwischen nahen Punkten
        for (let i = 0; i < punkte.length; i++) {
            for (let k = i + 1; k < punkte.length; k++) {
                const d = Math.hypot(punkte[i].x - punkte[k].x, punkte[i].y - punkte[k].y);
                if (d < 140) {
                    ctx.strokeStyle = `rgba(${farbe},${0.14 * (1 - d / 140)})`;
                    ctx.beginPath(); ctx.moveTo(punkte[i].x, punkte[i].y);
                    ctx.lineTo(punkte[k].x, punkte[k].y); ctx.stroke();
                }
            }
        }
        if (!reduziert && !document.hidden) requestAnimationFrame(zeichnen);
    }

    anpassen();
    window.addEventListener('resize', anpassen);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduziert) zeichnen(); });
    zeichnen();
}
