/* =============================================================================
   SKRIPT.JS — LOGIK FÜR JANS DIGITALE VISITENKARTE
   =============================================================================
   Kompakt, klar gegliedert und komplett auf Deutsch kommentiert:
   1. Zentrale Daten (Kontakt, Fokus-Sätze & Referenzen — hier schnell anpassen)
   2. Hell-/Dunkelmodus mit Browser-Speicherung
   3. 3D-Visitenkarte: Wenden (Flip), Maus-Neigung & Lichtglanz
   4. Umschalter: Visitenkarte <-> JSON-Code-Ansicht
   5. Leistungs-Chips & echter vCard-Download (.vcf fürs Handy/Adressbuch)
   6. Kontaktformular-Prüfung & Formspree-Versand
   7. Kompaktes Referenz-Modal & Live-Telemetrie
   8. Versteckte Entwickler-Konsole (Strg+K)
   ============================================================================= */

'use strict';

/* =============================================================================
   1. ZENTRALE DATEN DER VISITENKARTE
   Änderst du hier etwas, aktualisieren sich vCard, JSON-Ansicht & Chips sofort.
   ============================================================================= */
const VISITENKARTE_DATEN = {
    name: 'Jan',
    rolle: 'Webdesign, Mobile Apps & IT-Technik',
    website: 'https://scr4ppi.github.io/Self/',
    standort: 'Deutschland',
    verfuegbar: true,
    antwortzeit: '< 24 Stunden',
    kanaele: {
        github: 'https://github.com/scr4ppi',
        twitch: 'https://www.twitch.tv/scr4ppi',
        linkedin: 'https://linkedin.com/'
    },

    // Ein kurzer, klarer Satz pro Leistungs-Chip auf der Vorderseite
    fokusTexte: {
        web: 'Handgecodete Firmen- und Privatseiten in sauberem HTML, CSS & JS — blitzschnell und mobil optimiert.',
        app: 'Intuitive mobile Apps für iOS und Android — von der ersten Idee über den Prototyp bis zum Launch.',
        speed: 'Frisches Design und messbar schnellere Ladezeiten für bestehende Websites — ohne Baukasten-Ballast.',
        it: 'Domains, SSL, E-Mail-Einrichtung, Hosting und persönlicher IT-Support direkt aus einer Hand.'
    },

    // Die 3 kompakten Referenzen unter der Visitenkarte
    referenzen: {
        corporate: {
            tag: 'Webdesign · Performance',
            titel: 'B2B Corporate Website',
            bild: 'bilder/projekt-corporate.jpg',
            text: 'Klare Mittelstands-Website mit 0,4 s Ladezeit und direktem Fokus auf Kundenanfragen.'
        },
        portfolio: {
            tag: 'Webdesign · Editorial',
            titel: 'Fotografie- & Kreativ-Portfolio',
            bild: 'bilder/projekt-portfolio.jpg',
            text: 'Minimalistische Galerie mit großzügigem Weißraum und 100/100 Performance.'
        },
        'mobile-app': {
            tag: 'Mobile App · iOS & Android',
            titel: 'Smart-Energie Mobile App',
            bild: 'bilder/projekt-mobile-app.jpg',
            text: 'Übersichtliche App für Echtzeit-Verbrauchsdaten und schnelle Gerätesteuerung.'
        }
    }
};


/* =============================================================================
   2. HELL-/DUNKELMODUS
   ============================================================================= */
function setzeThema(thema) {
    const ziel = thema === 'dunkel' ? 'dunkel' : 'hell';
    document.documentElement.setAttribute('data-thema', ziel);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', ziel === 'dunkel' ? '#0d0f13' : '#f3f2ee');

    try {
        localStorage.setItem('jan_karte_thema', ziel);
    } catch (_) {
        // Privat-Modus ohne localStorage einfach ignorieren
    }
}

function wechsleThema() {
    const aktuell = document.documentElement.getAttribute('data-thema') || 'hell';
    const neu = aktuell === 'dunkel' ? 'hell' : 'dunkel';
    setzeThema(neu);
    return neu;
}

function initialisiereThema() {
    try {
        const gespeichert = localStorage.getItem('jan_karte_thema');
        if (gespeichert === 'dunkel' || gespeichert === 'hell') {
            setzeThema(gespeichert);
        }
    } catch (_) {
        // Standard bleibt hell
    }

    document.getElementById('knopf-thema')?.addEventListener('click', wechsleThema);
}


/* =============================================================================
   3. 3D-VISITENKARTE: WENDEN (FLIP), MAUS-NEIGUNG & LICHTGLANZ
   ============================================================================= */
let wendeKarteGlobal = () => {};

function initialisiere3DKarte() {
    const perspektive = document.getElementById('karten-perspektive');
    const koerper = document.getElementById('karten-koerper');
    const vorderseite = document.getElementById('karten-vorderseite');
    const rueckseite = document.getElementById('karten-rueckseite');
    const lichtglanz = document.getElementById('karten-lichtglanz');

    if (!koerper || !perspektive) return;

    let istGewendet = false;

    // Dreht die Karte weich zwischen Vorderseite (Info) und Rückseite (Kontakt + QR)
    const setzeGewendet = (aufRueckseite, fokusAufFormular = false) => {
        istGewendet = Boolean(aufRueckseite);
        koerper.style.transform = ''; // Entfernt temporäre Maus-Neigung sauber vor dem Flip
        koerper.classList.toggle('gewendet', istGewendet);

        vorderseite?.setAttribute('aria-hidden', String(istGewendet));
        rueckseite?.setAttribute('aria-hidden', String(!istGewendet));

        if (istGewendet && fokusAufFormular) {
            setTimeout(() => document.getElementById('eingabe-name')?.focus(), 420);
        }
    };

    wendeKarteGlobal = (ziel, fokus = false) => {
        const neu = typeof ziel === 'boolean' ? ziel : !istGewendet;
        setzeGewendet(neu, fokus);
    };

    // Buttons zum Wenden verbinden
    document.getElementById('knopf-nachricht')?.addEventListener('click', () => setzeGewendet(true, true));
    document.getElementById('knopf-wenden-vor')?.addEventListener('click', () => setzeGewendet(true, false));
    document.getElementById('knopf-wenden-zurueck')?.addEventListener('click', () => setzeGewendet(false, false));
    document.getElementById('knopf-code-zu-kontakt')?.addEventListener('click', () => setzeGewendet(true, true));

    // Subtile 3D-Neigung & dynamischer Lichtglanz auf Desktop-Geräten
    const reduzierteBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hatMaus = window.matchMedia('(pointer: fine)').matches;

    if (!reduzierteBewegung && hatMaus) {
        perspektive.addEventListener('mousemove', (e) => {
            // Auf der Rückseite bleibt die Karte ruhig, damit das Formular bequem tippbar ist
            if (istGewendet) return;

            const box = perspektive.getBoundingClientRect();
            const prozentX = ((e.clientX - box.left) / box.width) * 100;
            const prozentY = ((e.clientY - box.top) / box.height) * 100;

            if (lichtglanz) {
                lichtglanz.style.setProperty('--licht-x', `${prozentX.toFixed(1)}%`);
                lichtglanz.style.setProperty('--licht-y', `${prozentY.toFixed(1)}%`);
            }

            const drehY = ((prozentX - 50) / 50) * 4.2;
            const drehX = -((prozentY - 50) / 50) * 3.5;
            koerper.style.transition = 'transform 140ms ease-out';
            koerper.style.transform = `rotateX(${drehX.toFixed(2)}deg) rotateY(${drehY.toFixed(2)}deg)`;
        });

        perspektive.addEventListener('mouseleave', () => {
            koerper.style.transition = '';
            if (!istGewendet) {
                koerper.style.transform = '';
            }
        });
    }
}


/* =============================================================================
   4. UMSCHALTER: VISITENKARTE <-> JSON-CODE-ANSICHT
   ============================================================================= */
let wechsleAnsichtGlobal = () => {};

function formatiereJsonMitFarben(objekt) {
    const roh = JSON.stringify(objekt, null, 2);
    const sicher = roh.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = sicher.replace(
        /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b)/g,
        (treffer) => {
            if (treffer.endsWith(':')) return `<span class="tok-key">${treffer}</span>`;
            if (treffer.startsWith('"')) return `<span class="tok-str">${treffer}</span>`;
            return `<span class="tok-bool">${treffer}</span>`;
        }
    );
    return { roh, html };
}

function initialisiereAnsichtUmschalter() {
    const knopfKarte = document.getElementById('modus-karte');
    const knopfCode = document.getElementById('modus-code');
    const ansichtKarte = document.getElementById('ansicht-visitenkarte');
    const ansichtCode = document.getElementById('ansicht-code');
    const jsonAusgabe = document.getElementById('json-ausgabe');
    const kopierenKnopf = document.getElementById('knopf-json-kopieren');

    if (!ansichtKarte || !ansichtCode || !jsonAusgabe) return;

    // Baut das kompakte Entwickler-JSON aus unseren zentralen Daten auf
    const jsonDaten = {
        name: VISITENKARTE_DATEN.name,
        fokus: ['Webdesign', 'Mobile Apps', 'Redesign & Speed', 'Hosting & IT'],
        ansatz: 'Handgecodet ohne Baukasten',
        verfuegbar: VISITENKARTE_DATEN.verfuegbar,
        antwortzeit: VISITENKARTE_DATEN.antwortzeit,
        website: VISITENKARTE_DATEN.website,
        profile: VISITENKARTE_DATEN.kanaele
    };

    const { roh, html } = formatiereJsonMitFarben(jsonDaten);
    jsonAusgabe.innerHTML = html;

    const setzeAnsicht = (modus) => {
        const istCode = modus === 'code';

        // Falls die Karte gerade auf der Rückseite ist, drehen wir sie wieder nach vorn
        wendeKarteGlobal(false);

        ansichtKarte.hidden = istCode;
        ansichtCode.hidden = !istCode;

        knopfKarte?.classList.toggle('aktiv', !istCode);
        knopfCode?.classList.toggle('aktiv', istCode);
        knopfKarte?.setAttribute('aria-selected', String(!istCode));
        knopfCode?.setAttribute('aria-selected', String(istCode));
    };

    wechsleAnsichtGlobal = setzeAnsicht;

    knopfKarte?.addEventListener('click', () => setzeAnsicht('karte'));
    knopfCode?.addEventListener('click', () => setzeAnsicht('code'));

    kopierenKnopf?.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(roh);
            kopierenKnopf.textContent = 'Kopiert!';
            setTimeout(() => { kopierenKnopf.textContent = 'Kopieren'; }, 1500);
        } catch (_) {
            kopierenKnopf.textContent = 'Fehler';
        }
    });
}


/* =============================================================================
   5. LEISTUNGS-CHIPS & ECHTER VCARD-DOWNLOAD (.VCF)
   ============================================================================= */
function ladeVCardHerunter() {
    // Erstellt eine standardkonforme vCard 3.0 direkt im Browser (kein Server nötig)
    const vcardZeilen = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${VISITENKARTE_DATEN.name} — Webdesign & IT`,
        `N:;${VISITENKARTE_DATEN.name};;;`,
        `TITLE:${VISITENKARTE_DATEN.rolle}`,
        `URL:${VISITENKARTE_DATEN.website}`,
        `NOTE:Websites, Mobile Apps & IT-Support (handgecodet ohne Baukasten). GitHub: ${VISITENKARTE_DATEN.kanaele.github}`,
        'END:VCARD'
    ].join('\r\n');

    const datei = new Blob([vcardZeilen], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(datei);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Jan-Visitenkarte.vcf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initialisiereChipsUndVCard() {
    const chips = document.querySelectorAll('.fokus-chip');
    const infoFeld = document.getElementById('fokus-kurzinfo');

    chips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const id = chip.dataset.themaId;
            const text = VISITENKARTE_DATEN.fokusTexte[id];
            if (!text || !infoFeld) return;

            chips.forEach((c) => {
                const aktiv = c === chip;
                c.classList.toggle('aktiv', aktiv);
                c.setAttribute('aria-selected', String(aktiv));
            });
            infoFeld.textContent = text;
        });
    });

    const vcardKnopf = document.getElementById('knopf-vcard');
    if (vcardKnopf) {
        vcardKnopf.addEventListener('click', () => {
            ladeVCardHerunter();
            const beschriftung = vcardKnopf.querySelector('span');
            if (beschriftung) {
                beschriftung.textContent = 'Gespeichert ✓';
                setTimeout(() => { beschriftung.textContent = 'Kontakt (.vcf)'; }, 1800);
            }
        });
    }
}


/* =============================================================================
   6. KONTAKTFORMULAR-PRÜFUNG & FORMSPREE-VERSAND
   ============================================================================= */
function initialisiereKontaktformular() {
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
        const nachricht = document.getElementById('eingabe-nachricht').value.trim();

        if (!name || !email || !nachricht) {
            zeigeMeldung('fehler', 'Bitte fülle Name, E-Mail und Nachricht kurz aus.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            zeigeMeldung('fehler', 'Bitte prüfe kurz deine E-Mail-Adresse.');
            return;
        }

        const ziel = formular.getAttribute('action') || '';
        if (ziel.includes('DEINE_FORMULAR_ID')) {
            zeigeMeldung(
                'hinweis',
                'Eingaben gültig! Hinweis für Jan: Trage in index.html beim Formular deine Formspree-ID ein, damit Nachrichten live ankommen.'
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
                zeigeMeldung('erfolg', 'Danke! Deine Nachricht ist da — ich melde mich kurzfristig.');
            } else {
                zeigeMeldung('fehler', 'Senden fehlgeschlagen. Bitte versuche es gleich noch einmal.');
            }
        } catch (_) {
            zeigeMeldung('fehler', 'Keine Verbindung möglich. Bitte prüfe dein Internet.');
        } finally {
            if (knopf) knopf.disabled = false;
        }
    });
}


/* =============================================================================
   7. KOMPAKTES REFERENZ-MODAL & LIVE-TELEMETRIE
   ============================================================================= */
function initialisiereReferenzen() {
    const modal = document.getElementById('referenz-modal');
    const schliessen = document.getElementById('ref-modal-schliessen');
    const anfragen = document.getElementById('ref-modal-anfragen');
    if (!modal) return;

    let aktuellerTitel = '';

    const schliesseModal = () => {
        modal.hidden = true;
    };

    document.querySelectorAll('[data-referenz]').forEach((knopf) => {
        knopf.addEventListener('click', () => {
            const daten = VISITENKARTE_DATEN.referenzen[knopf.dataset.referenz];
            if (!daten) return;

            aktuellerTitel = daten.titel;
            document.getElementById('ref-modal-tag').textContent = daten.tag;
            document.getElementById('ref-modal-titel').textContent = daten.titel;
            document.getElementById('ref-modal-text').textContent = daten.text;

            const bild = document.getElementById('ref-modal-bild');
            bild.src = daten.bild;
            bild.alt = daten.titel;

            modal.hidden = false;
            schliessen?.focus();
        });
    });

    schliessen?.addEventListener('click', schliesseModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) schliesseModal();
    });

    // Springt direkt auf die Rückseite der Visitenkarte ins Formular
    anfragen?.addEventListener('click', () => {
        schliesseModal();
        const nachrichtFeld = document.getElementById('eingabe-nachricht');
        if (nachrichtFeld) {
            nachrichtFeld.value = `Hallo Jan, ich interessiere mich für ein Projekt ähnlich zu „${aktuellerTitel}“.`;
        }
        wendeKarteGlobal(true, true);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) schliesseModal();
    });
}

function initialisiereTelemetrie() {
    const elLadezeit = document.getElementById('messwert-ladezeit');
    const elFps = document.getElementById('messwert-fps');

    const zeigeLadezeit = () => {
        if (!elLadezeit) return;
        let ms = Math.round(performance.now());
        const eintraege = performance.getEntriesByType?.('navigation');
        if (eintraege && eintraege[0]) {
            const gemessen = Math.round(eintraege[0].domContentLoadedEventEnd || eintraege[0].responseEnd);
            if (gemessen > 0) ms = gemessen;
        }
        elLadezeit.textContent = `${ms} ms`;
    };

    if (document.readyState === 'complete') zeigeLadezeit();
    else {
        window.addEventListener('load', zeigeLadezeit, { once: true });
        zeigeLadezeit();
    }

    if (elFps && 'requestAnimationFrame' in window) {
        let bilder = 0;
        let start = performance.now();
        const zaehle = (jetzt) => {
            bilder += 1;
            if (jetzt - start >= 1000) {
                elFps.textContent = `${Math.min(Math.round((bilder * 1000) / (jetzt - start)), 144)} FPS`;
                bilder = 0;
                start = jetzt;
            }
            requestAnimationFrame(zaehle);
        };
        requestAnimationFrame(zaehle);
    }
}


/* =============================================================================
   8. KOMPAKTE ENTWICKLER-KONSOLE (STRG+K)
   ============================================================================= */
function initialisiereKonsole() {
    const modal = document.getElementById('konsole-modal');
    const ausgabe = document.getElementById('konsole-ausgabe');
    const formular = document.getElementById('konsole-formular');
    const eingabe = document.getElementById('konsole-eingabe');
    if (!modal || !ausgabe || !formular || !eingabe) return;

    const schreibe = (text, klasse = '') => {
        const zeile = document.createElement('div');
        if (klasse) zeile.className = klasse;
        zeile.textContent = text;
        ausgabe.appendChild(zeile);
        ausgabe.scrollTop = ausgabe.scrollHeight;
    };

    schreibe('Jan · Digitale Visitenkarte (Konsole bereit)', 'konsole-ok');
    schreibe('Tippe "hilfe" für alle Befehle.');

    const oeffnen = () => {
        modal.hidden = false;
        setTimeout(() => eingabe.focus(), 30);
    };
    const schliessen = () => { modal.hidden = true; };

    document.getElementById('knopf-konsole')?.addEventListener('click', oeffnen);
    document.getElementById('fuss-konsole')?.addEventListener('click', oeffnen);
    document.getElementById('konsole-schliessen')?.addEventListener('click', schliessen);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) schliessen();
    });

    formular.addEventListener('submit', (e) => {
        e.preventDefault();
        const roh = eingabe.value.trim();
        const befehl = roh.toLowerCase();
        eingabe.value = '';
        if (!befehl) return;

        schreibe(`gast@jan:~$ ${roh}`, 'konsole-befehl');

        switch (befehl) {
            case 'hilfe':
            case 'help':
                schreibe(
                    'Befehle:\n' +
                    '  skills   -> Kurzübersicht Technik\n' +
                    '  wenden   -> Visitenkarte umdrehen (QR & Kontakt)\n' +
                    '  code     -> JSON-Code-Ansicht öffnen\n' +
                    '  vcard    -> Kontakt als .vcf speichern\n' +
                    '  thema    -> Hell-/Dunkelmodus umschalten\n' +
                    '  kontakt  -> Direkt ins Kontaktformular\n' +
                    '  clear    -> Konsole leeren'
                );
                break;
            case 'skills':
                schreibe('Web: HTML5, CSS3, Vanilla JS | Apps: iOS & Android | IT: Domains, SSL, Hosting & Support', 'konsole-ok');
                break;
            case 'wenden':
                schliessen();
                wendeKarteGlobal();
                break;
            case 'code':
                schliessen();
                wechsleAnsichtGlobal('code');
                break;
            case 'vcard':
                ladeVCardHerunter();
                schreibe('Jan-Visitenkarte.vcf wird heruntergeladen.', 'konsole-ok');
                break;
            case 'thema':
                schreibe(`Farbschema: ${wechsleThema().toUpperCase()}`, 'konsole-ok');
                break;
            case 'kontakt':
                schliessen();
                wendeKarteGlobal(true, true);
                break;
            case 'clear':
                ausgabe.innerHTML = '';
                break;
            default:
                schreibe(`Unbekannt: "${befehl}". Tippe "hilfe".`);
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            modal.hidden ? oeffnen() : schliessen();
        } else if (e.key === 'Escape' && !modal.hidden) {
            schliessen();
        }
    });
}


/* =============================================================================
   START ALLER MODULE BEIM LADEN DER SEITE
   ============================================================================= */
document.addEventListener('DOMContentLoaded', () => {
    const jahr = document.getElementById('aktuelles-jahr');
    if (jahr) jahr.textContent = String(new Date().getFullYear());

    initialisiereThema();
    initialisiere3DKarte();
    initialisiereAnsichtUmschalter();
    initialisiereChipsUndVCard();
    initialisiereKontaktformular();
    initialisiereReferenzen();
    initialisiereTelemetrie();
    initialisiereKonsole();
});
