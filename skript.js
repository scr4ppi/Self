/* =============================================================================
   SKRIPT.JS — INTERAKTIVE LOGIK FÜR JANS WEBSITE
   =============================================================================
   Alle Variablen, Funktionen und Kommentare sind bewusst auf Deutsch gehalten,
   damit du dich jederzeit schnell zurechtfindest und Inhalte anpassen kannst.

   ÜBERSICHT DER MODULE IN DIESER DATEI:
   1. Zentrale Konfiguration (Daten für Werkbank, Speed-Labor, Fokus, Projekte, Konfigurator)
   2. Hell-/Dunkelmodus mit Speicherung im Browser
   3. Navigation, Mobiles Menü & Scroll-Fortschrittsbalken
   4. Echtzeit-Browser-Telemetrie (echte Ladezeit, FPS & Viewport)
   5. Interaktive Hero-Werkbank (Live-Vorschau + synchronisierter Code + 3D-Neigung)
   6. Interaktives Performance-Labor (Baukasten vs. Handgecodet)
   7. Fokus-Tabs für Zielgruppen
   8. Portfolio-Filter & Projekt-Inspektor-Modal (Desktop / Tablet / Smartphone)
   9. Projekt-Konfigurator & Formspree-Kontaktformular mit Prüfung
   10. Entwickler-Befehlspalette (Strg+K) & Interaktives Mini-Terminal
   11. Sanftes Einblenden beim Scrollen & Initialisierung
   ============================================================================= */

'use strict';

/* =============================================================================
   1. ZENTRALE KONFIGURATION
   Hier kannst du Projekte, Texte, Zeiten und Preis-Rahmen zentral bearbeiten.
   ============================================================================= */
const SEITEN_KONFIGURATION = {

    // --- Daten für die Live-Werkbank oben im Hero-Bereich ---
    werkbankModi: {
        web: {
            dateiname: 'firmenwebsite.html',
            titel: 'Mittelstand Corporate UI',
            beschreibung: 'Saubere HTML5-Struktur, optimierte Schriften und klarer Anfrage-Pfad für Neukunden.',
            metrik1Label: 'First Paint',
            metrik2Label: 'Datengröße',
            metrik3Label: 'SEO-Score',
            metrik1Basis: '0,62 s',
            metrik1Schnell: '0,28 s',
            metrik2Wert: '148 KB',
            metrik3Wert: '100 / 100',
            erstelleCode: ({ kompakt, optimiert, kontrast }) => [
                `<!-- Handgecodetes Firmen-Frontend (ohne Baukasten) -->`,
                `<section class="kunden-start${kompakt ? ' layout-kompakt' : ''}" data-akzent="${kontrast ? 'signal' : 'neutral'}">`,
                `  <h1>Verlässliche Technik für dein Unternehmen.</h1>`,
                `  <meta name="caching" content="${optimiert ? 'brotli + edge-cache aktiv' : 'standard-auslieferung'}">`,
                `  <a href="#kontakt" class="cta">Unverbindlich anfragen</a>`,
                `</section>`
            ].join('\n')
        },
        app: {
            dateiname: 'mobile-app.config.js',
            titel: 'Native App-Architektur (iOS & Android)',
            beschreibung: 'Flüssige 60-FPS-Oberfläche mit Offline-Speicher, Push-Updates und intuitiver Gestensteuerung.',
            metrik1Label: 'Startzeit',
            metrik2Label: 'Offline-Fähig',
            metrik3Label: 'Plattformen',
            metrik1Basis: '0,95 s',
            metrik1Schnell: '0,41 s',
            metrik2Wert: 'Ja (Lokal)',
            metrik3Wert: 'iOS + Android',
            erstelleCode: ({ kompakt, optimiert, kontrast }) => [
                `// Zentrale App-Konfiguration`,
                `export const appKonfig = {`,
                `  ansicht: "${kompakt ? 'kompakt-raster' : 'komfort-ansicht'}",`,
                `  offlineCache: ${optimiert ? 'true  // Sofortstart auch ohne Netz' : 'false // Nur Online-Abruf'},`,
                `  farbProfil: "${kontrast ? 'signal-kobalt' : 'minimal-hell'}",`,
                `  zielSysteme: ["iOS", "Android"]`,
                `};`
            ].join('\n')
        },
        it: {
            dateiname: 'server-setup.conf',
            titel: 'Hosting, Domain & SSL-Infrastruktur',
            beschreibung: 'Automatisches HTTPS, saubere DNS-Einträge (SPF/DKIM für E-Mails) und hohe Ausfallsicherheit.',
            metrik1Label: 'Antwortzeit',
            metrik2Label: 'Verschlüsselung',
            metrik3Label: 'Verfügbarkeit',
            metrik1Basis: '95 ms',
            metrik1Schnell: '24 ms',
            metrik2Wert: 'TLS 1.3',
            metrik3Wert: '99,98 %',
            erstelleCode: ({ kompakt, optimiert, kontrast }) => [
                `# Sauberes Server- & Domain-Setup`,
                `domain      = "deine-firma.de"`,
                `ssl_modus   = "TLS_1_3_ERZWUNGEN"`,
                `kompression = "${optimiert ? 'brotli_und_gzip_aktiv' : 'standard'}"`,
                `logging     = "${kompakt ? 'kompakt_metriken' : 'vollstaendig'}"`,
                `monitoring  = "${kontrast ? 'sofort_alarm_aktiv' : 'taeglicher_check'}"`
            ].join('\n')
        }
    },

    // --- Realistische Netzwerk-Profile für das Performance-Labor ---
    netzwerkProfile: {
        glasfaser: {
            name: 'Glasfaser (250 Mbit)',
            baukastenDauerMs: 1850,
            handgecodetDauerMs: 240,
            baukastenDaten: '4,4 MB',
            handgecodetDaten: '165 KB'
        },
        '4g': {
            name: '4G Mobil',
            baukastenDauerMs: 3650,
            handgecodetDauerMs: 380,
            baukastenDaten: '4,4 MB',
            handgecodetDaten: '165 KB'
        },
        '3g': {
            name: 'Schwaches 3G unterwegs',
            baukastenDauerMs: 6200,
            handgecodetDauerMs: 690,
            baukastenDaten: '4,4 MB',
            handgecodetDaten: '165 KB'
        }
    },

    // --- Inhalte für die Zielgruppen-Tabs im Bereich "Fokus" ---
    fokusBereiche: {
        unternehmen: {
            kategorie: 'Für Unternehmen & Selbstständige',
            ueberschrift: 'Dein digitaler Erstkontakt, der Vertrauen schafft.',
            text: 'Deine Website ist oft der erste Berührungspunkt mit neuen Kunden. Ich entwickle klare, seriöse Firmenauftritte mit blitzschnellen Ladezeiten, sauberer Suchmaschinen-Struktur und einem Design, das exakt zu deiner Marke passt.',
            punkte: [
                'Saubere HTML5/CSS3-Architektur ohne monatliche Baukasten-Abhängigkeit',
                'Klare Nutzerführung hin zur unverbindlichen Kundenanfrage',
                'Perfekte Darstellung auf Smartphone, Tablet und großen Monitoren'
            ],
            tags: ['Corporate Design', 'Landingpages', 'Technisches SEO', 'DSGVO-bewusst']
        },
        privat: {
            kategorie: 'Für Privatprojekte, Kreative & Vereine',
            ueberschrift: 'Starkes Webdesign — fair, schlank und pflegeleicht.',
            text: 'Du möchtest deine kreativen Arbeiten zeigen, einen eigenen Blog starten oder deinem Verein ein modernes Zuhause im Netz geben? Ich setze genau das um, was du wirklich brauchst — ohne überladene Plugins.',
            punkte: [
                'Übersichtliche Struktur, die du bei Bedarf leicht selbst aktualisieren kannst',
                'Kosteneffiziente Umsetzung mit minimalen laufenden Hosting-Kosten',
                'Schnelle Ladezeiten für Bildergalerien, Termine und Neuigkeiten'
            ],
            tags: ['Portfolios', 'Vereinsseiten', 'Blogs', 'Leichte Pflege']
        },
        apps: {
            kategorie: 'Für Mobile Apps & IT-Infrastruktur',
            ueberschrift: 'Von der Smartphone-App bis zum stabilen Server.',
            text: 'Dein Projekt gehört direkt in die Hosentasche deiner Nutzer oder deine Technik im Hintergrund macht Probleme? Ich entwickle intuitive Apps für iOS & Android und übernehme Domain-, E-Mail- und Hosting-Setups.',
            punkte: [
                'Durchdachte App-Oberflächen vom Klick-Prototyp bis zum Store-Launch',
                'Zuverlässige Einrichtung von Domains, SSL-Zertifikaten und Postfächern',
                'Direkter, persönlicher Ansprechpartner statt anonymer Hotline'
            ],
            tags: ['iOS & Android', 'Hosting-Setup', 'DNS & SSL', 'IT-Support']
        }
    },

    // --- Detail-Daten für das Portfolio & das Projekt-Inspektor-Modal ---
    projekte: {
        corporate: {
            titel: 'B2B Corporate Website',
            kategorie: 'Webdesign · Performance',
            bild: 'bilder/projekt-corporate.jpg',
            alt: 'B2B Firmenwebsite mit klarem Schweizer Architektur-Layout',
            beschreibung: 'Für ein technisches Industrie- und Ingenieurunternehmen wurde der gesamte Webauftritt von Grund auf neu gedacht: weg von einer langsamen Standard-Vorlage, hin zu einer messerscharfen Präsentation mit klaren Kennzahlen und direktem Anfrage-Pfad.',
            stack: ['Semantisches HTML5', 'Vanilla CSS Grid', 'Performance-Tuning', 'Technisches SEO'],
            kennzahlen: [
                { wert: '0,38 s', label: 'Ladezeit (First Paint)' },
                { wert: '100 / 100', label: 'Google Lighthouse Score' },
                { wert: '+42 %', label: 'Mehr direkte Kundenanfragen' }
            ],
            anfrageTyp: 'firmenwebsite'
        },
        portfolio: {
            titel: 'Fotografie- & Kreativ-Portfolio',
            kategorie: 'Webdesign · Editorial',
            bild: 'bilder/projekt-portfolio.jpg',
            alt: 'Minimalistisches Editorial-Portfolio für Fotografie',
            beschreibung: 'Ein ruhiges, galerieartiges Portfolio, das hochauflösende Fotografien ohne Ablenkung in den Mittelpunkt stellt. Durch intelligentes Nachladen der Bilder bleibt die Seite trotz vieler Fotos blitzschnell und flüssig.',
            stack: ['HTML5 & CSS3', 'Lazy-Loading Bilder', 'Responsive Typografie', 'Barrierearm'],
            kennzahlen: [
                { wert: '100 / 100', label: 'Performance & Best Practices' },
                { wert: '0,00', label: 'Layout-Verschiebung (CLS)' },
                { wert: '100 %', label: 'Selbst pflegbare Struktur' }
            ],
            anfrageTyp: 'portfolio'
        },
        'mobile-app': {
            titel: 'Smart-Energie Mobile App',
            kategorie: 'Mobile App · UI-Technik',
            bild: 'bilder/projekt-mobile-app.jpg',
            alt: 'Drei helle Ansichten einer Smart-Home- und Energie-App',
            beschreibung: 'Konzeption und Entwicklung einer übersichtlichen Mobil-Anwendung zur Echtzeit-Steuerung von Energieverbrauch, Solar-Ertrag und smarten Geräten. Fokus lag auf sofortiger Verständlichkeit und verzögerungsfreier Bedienung.',
            stack: ['iOS & Android', 'Echtzeit-Diagramme', 'Offline-Caching', 'REST / WebSocket API'],
            kennzahlen: [
                { wert: '60 FPS', label: 'Flüssige Übergänge' },
                { wert: '< 0,5 s', label: 'App-Startzeit' },
                { wert: '2 Plattformen', label: 'Einheitliche Nutzerführung' }
            ],
            anfrageTyp: 'app'
        }
    },

    // --- Kalkulations-Grundlagen für den interaktiven Projekt-Konfigurator ---
    konfigurator: {
        typen: {
            firmenwebsite: {
                name: 'Firmenwebsite',
                basisPreis: 1200,
                basisWochenMin: 2,
                basisWochenMax: 4,
                stack: 'Semantisches HTML5, modernes CSS3, Vanilla JS, Performance- & SEO-Basis'
            },
            landingpage: {
                name: 'Landingpage / Produktseite',
                basisPreis: 650,
                basisWochenMin: 1,
                basisWochenMax: 2,
                stack: 'Schlankes HTML5/CSS3, Conversion-Fokus, blitzschnelle Ladezeit'
            },
            portfolio: {
                name: 'Portfolio / Vereinswebsite',
                basisPreis: 550,
                basisWochenMin: 1,
                basisWochenMax: 3,
                stack: 'Pflegeleichtes HTML/CSS, optimierte Bildergalerie, Hosting-Ready'
            },
            app: {
                name: 'Mobile App (iOS & Android)',
                basisPreis: 2800,
                basisWochenMin: 5,
                basisWochenMax: 10,
                stack: 'Cross-Platform / Native UI, API-Anbindung, App-Store-Vorbereitung'
            },
            support: {
                name: 'Redesign / Hosting & IT-Setup',
                basisPreis: 350,
                basisWochenMin: 1,
                basisWochenMax: 2,
                stack: 'Speed-Audit, DNS/SSL/E-Mail-Konfiguration, Modernisierung bestehender Seiten'
            }
        },
        module: {
            seo:      { name: 'SEO & Speed-Optimierung',   aufpreis: 250, zusatzWochen: 0.5 },
            kontakt:  { name: 'Kontakt- & Anfrage-Flow',   aufpreis: 180, zusatzWochen: 0.5 },
            hosting:  { name: 'Hosting & Domain-Setup',    aufpreis: 150, zusatzWochen: 0   },
            sprachen: { name: 'Mehrsprachigkeit (DE/EN)',  aufpreis: 380, zusatzWochen: 1   },
            wartung:  { name: 'Laufende Pflege & Support', aufpreis: 120, zusatzWochen: 0   }
        },
        zeitFaktoren: {
            entspannt: { name: 'Entspannt',       preisFaktor: 1.0,  zeitTextZusatz: ' (flexibel planbar)' },
            standard:  { name: 'Standard',        preisFaktor: 1.0,  zeitTextZusatz: '' },
            express:   { name: 'Eilig / Express', preisFaktor: 1.25, zeitTextZusatz: ' (priorisierte Umsetzung)' }
        }
    }
};


/* =============================================================================
   2. HELL-/DUNKELMODUS (THEMA-STEUERUNG)
   Speichert die Auswahl dauerhaft im localStorage des Besuchers.
   ============================================================================= */
function setzeThema(neuesThema) {
    const zielThema = neuesThema === 'dunkel' ? 'dunkel' : 'hell';
    document.documentElement.setAttribute('data-thema', zielThema);

    // Passt auch die Browser-Adressleistenfarbe auf Mobilgeräten an
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
        themeMeta.setAttribute('content', zielThema === 'dunkel' ? '#0d0f13' : '#f4f3ef');
    }

    try {
        localStorage.setItem('jan_website_thema', zielThema);
    } catch (_) {
        // Falls localStorage im Privat-Modus blockiert ist, ignorieren wir es lautlos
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
        const gespeichert = localStorage.getItem('jan_website_thema');
        if (gespeichert === 'dunkel' || gespeichert === 'hell') {
            setzeThema(gespeichert);
        }
    } catch (_) {
        // Standard bleibt "hell"
    }

    const themaKnopf = document.getElementById('knopf-thema');
    if (themaKnopf) {
        themaKnopf.addEventListener('click', wechsleThema);
    }
}


/* =============================================================================
   3. NAVIGATION, MOBILES MENÜ & LESEFORTSCHRITTSBALKEN
   ============================================================================= */
function initialisiereNavigation() {
    const mobilKnopf = document.getElementById('knopf-mobilmenue');
    const mobilNav = document.getElementById('mobil-navigation');
    const fortschrittBalken = document.getElementById('lesefortschritt-balken');
    const navLinks = document.querySelectorAll('.hauptnavigation .nav-link');

    // Mobiles Menü öffnen / schließen
    if (mobilKnopf && mobilNav) {
        const schliesseMobilMenue = () => {
            mobilNav.hidden = true;
            mobilKnopf.setAttribute('aria-expanded', 'false');
        };

        mobilKnopf.addEventListener('click', () => {
            const istOffen = !mobilNav.hidden;
            mobilNav.hidden = istOffen;
            mobilKnopf.setAttribute('aria-expanded', String(!istOffen));
        });

        // Beim Klick auf einen mobilen Link das Menü direkt schließen
        mobilNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', schliesseMobilMenue);
        });

        // Mit Escape schließen
        document.addEventListener('keydown', (ereignis) => {
            if (ereignis.key === 'Escape' && !mobilNav.hidden) {
                schliesseMobilMenue();
            }
        });
    }

    // Lesefortschritt beim Scrollen aktualisieren
    if (fortschrittBalken) {
        const aktualisiereFortschritt = () => {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const prozent = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
            fortschrittBalken.style.width = `${prozent.toFixed(1)}%`;
        };

        window.addEventListener('scroll', aktualisiereFortschritt, { passive: true });
        aktualisiereFortschritt();
    }

    // Aktiven Navigations-Link anhand der aktuell sichtbaren Sektion markieren
    const sektionen = document.querySelectorAll('main section[id]');
    if (sektionen.length > 0 && 'IntersectionObserver' in window) {
        const navBeobachter = new IntersectionObserver(
            (eintraege) => {
                eintraege.forEach((eintrag) => {
                    if (!eintrag.isIntersecting) return;
                    const id = eintrag.target.getAttribute('id');
                    navLinks.forEach((link) => {
                        const passt = link.getAttribute('href') === `#${id}`;
                        link.classList.toggle('aktiv', passt);
                    });
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );

        sektionen.forEach((sektion) => navBeobachter.observe(sektion));
    }
}


/* =============================================================================
   4. ECHTZEIT-BROWSER-TELEMETRIE IM HERO
   Zeigt dem Besucher echte Messwerte seines eigenen Browsers (Ladezeit, FPS, Größe).
   ============================================================================= */
function initialisiereTelemetrie() {
    const elLadezeit = document.getElementById('messwert-ladezeit');
    const elFps = document.getElementById('messwert-fps');
    const elViewport = document.getElementById('messwert-viewport');

    // 1. Echte Ladezeit über die Browser-Performance-API auslesen
    const zeigeLadezeit = () => {
        if (!elLadezeit) return;
        let dauerMs = Math.round(performance.now());

        if (performance.getEntriesByType) {
            const navEintraege = performance.getEntriesByType('navigation');
            if (navEintraege && navEintraege.length > 0) {
                const eintrag = navEintraege[0];
                const gemessen = Math.round(eintrag.domContentLoadedEventEnd || eintrag.responseEnd);
                if (gemessen > 0) dauerMs = gemessen;
            }
        }
        elLadezeit.textContent = `${dauerMs} ms`;
    };

    if (document.readyState === 'complete') {
        zeigeLadezeit();
    } else {
        window.addEventListener('load', zeigeLadezeit, { once: true });
        zeigeLadezeit();
    }

    // 2. Aktuelle Bildschirmgröße (Viewport) live anzeigen
    const aktualisiereViewport = () => {
        if (!elViewport) return;
        elViewport.textContent = `${window.innerWidth} × ${window.innerHeight}`;
    };
    window.addEventListener('resize', aktualisiereViewport, { passive: true });
    aktualisiereViewport();

    // 3. Echte Bildrate (FPS) sparsam pro Sekunde messen
    if (elFps && 'requestAnimationFrame' in window) {
        let frames = 0;
        let letzterZeitpunkt = performance.now();

        const messeFps = (jetzt) => {
            frames += 1;
            if (jetzt - letzterZeitpunkt >= 1000) {
                const fps = Math.round((frames * 1000) / (jetzt - letzterZeitpunkt));
                elFps.textContent = `${Math.min(fps, 144)} FPS`;
                frames = 0;
                letzterZeitpunkt = jetzt;
            }
            requestAnimationFrame(messeFps);
        };
        requestAnimationFrame(messeFps);
    }
}


/* =============================================================================
   5. INTERAKTIVE HERO-WERKBANK (LIVE-VORSCHAU + CODE + 3D-NEIGUNG)
   ============================================================================= */
function hebeCodeSyntaxHervor(roherCode) {
    // Sicheres HTML-Escaping, damit Tags wie <section> sichtbar als Code bleiben
    const sicher = roherCode
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Dezente, leicht lesbare Syntax-Färbung für Kommentare & Werte in Anführungszeichen
    return sicher
        .split('\n')
        .map((zeile) => {
            const getrimmt = zeile.trim();
            if (getrimmt.startsWith('&lt;!--') || getrimmt.startsWith('//') || getrimmt.startsWith('#')) {
                return `<span class="tok-kommentar">${zeile}</span>`;
            }
            return zeile
                .replace(/(&quot;|")([^"]*?)(")/g, '<span class="tok-wert">"$2"</span>')
                .replace(/(&lt;\/?[a-z0-9-]+)/gi, '<span class="tok-tag">$1</span>');
        })
        .join('\n');
}

function initialisiereWerkbank() {
    const reiterKnoepfe = document.querySelectorAll('.werkbank-reiter .reiter-knopf');
    const schalterKompakt = document.getElementById('schalter-kompakt');
    const schalterOptimiert = document.getElementById('schalter-optimiert');
    const schalterKontrast = document.getElementById('schalter-kontrast');
    const vorschauContainer = document.getElementById('werkbank-vorschau');
    const codeAusgabe = document.getElementById('werkbank-code');
    const dateinameFeld = document.getElementById('werkbank-dateiname');
    const kopierKnopf = document.getElementById('knopf-code-kopieren');

    if (!vorschauContainer || !codeAusgabe) return;

    let aktuellerModus = 'web';
    let aktuellerRoherCode = '';

    // Aktualisiert sowohl die visuelle Mini-Oberfläche als auch den Code-Block
    const zeichneWerkbank = () => {
        const daten = SEITEN_KONFIGURATION.werkbankModi[aktuellerModus];
        if (!daten) return;

        const zustand = {
            kompakt: Boolean(schalterKompakt && schalterKompakt.checked),
            optimiert: Boolean(schalterOptimiert && schalterOptimiert.checked),
            kontrast: Boolean(schalterKontrast && schalterKontrast.checked)
        };

        vorschauContainer.classList.toggle('modus-kompakt', zustand.kompakt);

        const wert1 = zustand.optimiert ? daten.metrik1Schnell : daten.metrik1Basis;
        const statusText = zustand.optimiert ? 'Cache aktiv' : 'Standard-Modus';

        vorschauContainer.innerHTML = `
            <div class="mini-ui${zustand.kontrast ? ' mit-signal' : ''}">
                <div class="mini-ui-kopf">
                    <span class="mini-ui-titel">${daten.titel}</span>
                    <span class="mini-ui-status${zustand.kontrast ? ' signal' : ''}">${statusText}</span>
                </div>
                <p class="mini-ui-beschreibung">${daten.beschreibung}</p>
                <div class="mini-ui-metriken">
                    <div class="mini-metrik">
                        <strong>${wert1}</strong>
                        <span>${daten.metrik1Label}</span>
                    </div>
                    <div class="mini-metrik">
                        <strong>${daten.metrik2Wert}</strong>
                        <span>${daten.metrik2Label}</span>
                    </div>
                    <div class="mini-metrik">
                        <strong>${daten.metrik3Wert}</strong>
                        <span>${daten.metrik3Label}</span>
                    </div>
                </div>
            </div>
        `;

        aktuellerRoherCode = daten.erstelleCode(zustand);
        codeAusgabe.innerHTML = hebeCodeSyntaxHervor(aktuellerRoherCode);
        if (dateinameFeld) {
            dateinameFeld.textContent = daten.dateiname;
        }
    };

    // Modus-Reiter verbinden
    reiterKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            aktuellerModus = knopf.dataset.modus || 'web';
            reiterKnoepfe.forEach((b) => {
                const istAktiv = b === knopf;
                b.classList.toggle('aktiv', istAktiv);
                b.setAttribute('aria-selected', String(istAktiv));
            });
            zeichneWerkbank();
        });
    });

    // Live-Schalter verbinden
    [schalterKompakt, schalterOptimiert, schalterKontrast].forEach((schalter) => {
        if (schalter) {
            schalter.addEventListener('change', zeichneWerkbank);
        }
    });

    // Code-Kopieren-Button
    if (kopierKnopf) {
        kopierKnopf.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(aktuellerRoherCode);
                kopierKnopf.textContent = 'Kopiert!';
                setTimeout(() => {
                    kopierKnopf.textContent = 'Code kopieren';
                }, 1600);
            } catch (_) {
                kopierKnopf.textContent = 'Nicht verfügbar';
            }
        });
    }

    // Sanfter, subtiler 3D-Neigungseffekt auf Desktop-Geräten (respektiert reduzierte Bewegung)
    const buehne = document.getElementById('werkbank-buehne');
    const karte = document.getElementById('werkbank-karte');
    const reduzierteBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hatMaus = window.matchMedia('(pointer: fine)').matches;

    if (buehne && karte && !reduzierteBewegung && hatMaus) {
        buehne.addEventListener('mousemove', (ereignis) => {
            const box = buehne.getBoundingClientRect();
            const relX = (ereignis.clientX - box.left) / box.width - 0.5;
            const relY = (ereignis.clientY - box.top) / box.height - 0.5;
            const drehY = relX * 5;
            const drehX = -relY * 4;
            karte.style.transform = `rotateX(${drehX.toFixed(2)}deg) rotateY(${drehY.toFixed(2)}deg)`;
        });

        buehne.addEventListener('mouseleave', () => {
            karte.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
    }

    // Direkt beim Laden initial rendern
    zeichneWerkbank();
}


/* =============================================================================
   6. INTERAKTIVES PERFORMANCE-LABOR (BAUKASTEN VS. HANDGECODET)
   ============================================================================= */
let starteLaborVergleichGlobal = null;

function initialisierePerformanceLabor() {
    const netzKnoepfe = document.querySelectorAll('.netz-knopf');
    const startKnopf = document.getElementById('knopf-vergleich-starten');

    const zeitBaukasten = document.getElementById('zeit-baukasten');
    const zeitHandgecodet = document.getElementById('zeit-handgecodet');
    const balkenBaukasten = document.getElementById('balken-baukasten');
    const balkenHandgecodet = document.getElementById('balken-handgecodet');
    const statusBaukasten = document.getElementById('status-baukasten');
    const statusHandgecodet = document.getElementById('status-handgecodet');
    const inhaltBaukasten = document.getElementById('inhalt-baukasten');
    const inhaltHandgecodet = document.getElementById('inhalt-handgecodet');
    const stoererBaukasten = document.getElementById('stoerer-baukasten');
    const fazitBox = document.getElementById('labor-fazit');

    if (!startKnopf) return;

    let aktivesNetz = '4g';
    let animationsId = null;

    // Formatiert Millisekunden sauber ins deutsche Zahlenformat (z. B. 0,38 s)
    const formatiereSekunden = (ms) => `${(ms / 1000).toFixed(2).replace('.', ',')} s`;

    const setzeLaborZurueck = () => {
        if (animationsId) cancelAnimationFrame(animationsId);
        balkenBaukasten.style.width = '0%';
        balkenHandgecodet.style.width = '0%';
        zeitBaukasten.textContent = '0,00 s';
        zeitHandgecodet.textContent = '0,00 s';
        statusBaukasten.textContent = 'Wartet...';
        statusHandgecodet.textContent = 'Wartet...';
        inhaltBaukasten.classList.add('sim-zustand-leer');
        inhaltHandgecodet.classList.add('sim-zustand-leer');
        stoererBaukasten.classList.remove('sichtbar');
    };

    const starteVergleich = () => {
        const profil = SEITEN_KONFIGURATION.netzwerkProfile[aktivesNetz];
        if (!profil) return;

        setzeLaborZurueck();
        startKnopf.disabled = true;
        fazitBox.innerHTML = `Messung läuft auf <strong>${profil.name}</strong> — beide Websites starten gleichzeitig...`;

        const startZeit = performance.now();

        const schritt = (jetzt) => {
            const vergangen = jetzt - startZeit;

            // --- Rechte Seite: Handgecodet von Jan ---
            const fortschrittSchnell = Math.min(1, vergangen / profil.handgecodetDauerMs);
            balkenHandgecodet.style.width = `${(fortschrittSchnell * 100).toFixed(1)}%`;
            zeitHandgecodet.textContent = formatiereSekunden(Math.min(vergangen, profil.handgecodetDauerMs));

            if (fortschrittSchnell < 1) {
                statusHandgecodet.textContent = 'Lade schlankes HTML/CSS...';
            } else {
                statusHandgecodet.textContent = 'Fertig & sofort bedienbar';
                inhaltHandgecodet.classList.remove('sim-zustand-leer');
            }

            // --- Linke Seite: Typischer Baukasten ---
            const fortschrittLangsam = Math.min(1, vergangen / profil.baukastenDauerMs);
            balkenBaukasten.style.width = `${(fortschrittLangsam * 100).toFixed(1)}%`;
            zeitBaukasten.textContent = formatiereSekunden(Math.min(vergangen, profil.baukastenDauerMs));

            if (fortschrittLangsam < 0.35) {
                statusBaukasten.textContent = 'Lade 14 JavaScript-Bundles...';
            } else if (fortschrittLangsam < 0.72) {
                statusBaukasten.textContent = 'Warte auf Plugins & Schriftarten...';
                inhaltBaukasten.classList.remove('sim-zustand-leer');
            } else if (fortschrittLangsam < 1) {
                statusBaukasten.textContent = 'Layout-Sprung durch Widgets!';
                stoererBaukasten.classList.add('sichtbar');
            } else {
                statusBaukasten.textContent = 'Endlich fertig geladen';
                stoererBaukasten.classList.add('sichtbar');
            }

            // Weiter animieren, bis beide fertig sind
            if (fortschrittLangsam < 1) {
                animationsId = requestAnimationFrame(schritt);
            } else {
                startKnopf.disabled = false;
                const faktor = (profil.baukastenDauerMs / profil.handgecodetDauerMs).toFixed(1).replace('.', ',');
                const gespart = formatiereSekunden(profil.baukastenDauerMs - profil.handgecodetDauerMs);
                fazitBox.innerHTML =
                    `<strong>Ergebnis bei ${profil.name}:</strong> Die handgecodete Seite war nach ` +
                    `<strong>${formatiereSekunden(profil.handgecodetDauerMs)}</strong> startklar — ` +
                    `<strong>${faktor}× schneller</strong> als der Baukasten (${gespart} Wartezeit gespart).`;
            }
        };

        animationsId = requestAnimationFrame(schritt);
    };

    // Netzwerk-Schalter verbinden
    netzKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            aktivesNetz = knopf.dataset.netz || '4g';
            netzKnoepfe.forEach((b) => b.classList.toggle('aktiv', b === knopf));
            starteVergleich();
        });
    });

    startKnopf.addEventListener('click', starteVergleich);

    // Für die Strg+K Befehlspalette und das Terminal zugänglich machen
    starteLaborVergleichGlobal = starteVergleich;
}


/* =============================================================================
   7. FOKUS-TABS (ZIELGRUPPEN-BEREICH)
   ============================================================================= */
function initialisiereFokusTabs() {
    const tabs = document.querySelectorAll('.fokus-tab');
    const detailKarte = document.getElementById('fokus-detailkarte');
    if (!tabs.length || !detailKarte) return;

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const schluessel = tab.dataset.fokus;
            const daten = SEITEN_KONFIGURATION.fokusBereiche[schluessel];
            if (!daten) return;

            tabs.forEach((t) => {
                const istAktiv = t === tab;
                t.classList.toggle('aktiv', istAktiv);
                t.setAttribute('aria-selected', String(istAktiv));
            });

            detailKarte.innerHTML = `
                <span class="fokus-kategorie">${daten.kategorie}</span>
                <h3>${daten.ueberschrift}</h3>
                <p>${daten.text}</p>
                <ul class="fokus-punkte">
                    ${daten.punkte.map((punkt) => `<li>${punkt}</li>`).join('')}
                </ul>
                <div class="stichwort-liste">
                    ${daten.tags.map((tag) => `<span class="stichwort">${tag}</span>`).join('')}
                </div>
            `;
        });
    });
}


/* =============================================================================
   8. PORTFOLIO-FILTER & PROJEKT-INSPEKTOR-MODAL
   ============================================================================= */
function initialisierePortfolio() {
    const filterKnoepfe = document.querySelectorAll('.filter-knopf');
    const projektKarten = document.querySelectorAll('.projekt-karte');
    const modal = document.getElementById('projekt-modal');
    const schliessenKnopf = document.getElementById('modal-schliessen');
    const geraeteKnoepfe = document.querySelectorAll('.geraet-knopf');
    const geraeteRahmen = document.getElementById('modal-geraete-rahmen');
    const aehnlichAnfragenKnopf = document.getElementById('modal-aehnlich-anfragen');

    let aktivesProjekt = null;

    // --- A) Kategorie-Filter ---
    filterKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            const filter = knopf.dataset.filter || 'alle';
            filterKnoepfe.forEach((b) => b.classList.toggle('aktiv', b === knopf));

            projektKarten.forEach((karte) => {
                const kategorien = (karte.dataset.kategorie || '').split(' ');
                const anzeigen = filter === 'alle' || kategorien.includes(filter);
                karte.classList.toggle('versteckt', !anzeigen);
            });
        });
    });

    // --- B) Projekt-Inspektor-Modal öffnen ---
    const oeffneProjektModal = (projektId) => {
        const daten = SEITEN_KONFIGURATION.projekte[projektId];
        if (!daten || !modal) return;

        aktivesProjekt = daten;
        document.getElementById('modal-kategorie').textContent = daten.kategorie;
        document.getElementById('modal-titel').textContent = daten.titel;
        document.getElementById('modal-beschreibung').textContent = daten.beschreibung;

        const bild = document.getElementById('modal-bild');
        bild.src = daten.bild;
        bild.alt = daten.alt;

        document.getElementById('modal-stack').innerHTML = daten.stack
            .map((tech) => `<span class="stichwort">${tech}</span>`)
            .join('');

        document.getElementById('modal-kennzahlen').innerHTML = daten.kennzahlen
            .map((k) => `<div class="kennzahl-box"><strong>${k.wert}</strong><span>${k.label}</span></div>`)
            .join('');

        // Vorschau immer sauber auf Desktop zurücksetzen
        setzeGeraeteAnsicht('desktop');

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        schliessenKnopf.focus();
    };

    const schliesseProjektModal = () => {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = '';
    };

    const setzeGeraeteAnsicht = (geraet) => {
        if (!geraeteRahmen) return;
        geraeteRahmen.className = `geraete-rahmen ansicht-${geraet}`;
        geraeteKnoepfe.forEach((b) => b.classList.toggle('aktiv', b.dataset.geraet === geraet));
    };

    // Klick-Handler für alle Projekt-Buttons
    document.querySelectorAll('[data-oeffne-projekt]').forEach((knopf) => {
        knopf.addEventListener('click', () => {
            oeffneProjektModal(knopf.dataset.oeffneProjekt);
        });
    });

    // Geräte-Umschalter im Modal
    geraeteKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            setzeGeraeteAnsicht(knopf.dataset.geraet || 'desktop');
        });
    });

    if (schliessenKnopf) {
        schliessenKnopf.addEventListener('click', schliesseProjektModal);
    }

    if (modal) {
        modal.addEventListener('click', (ereignis) => {
            if (ereignis.target === modal) schliesseProjektModal();
        });
    }

    // "Ähnliches Projekt anfragen" übernimmt das Thema direkt ins Kontaktformular
    if (aehnlichAnfragenKnopf) {
        aehnlichAnfragenKnopf.addEventListener('click', () => {
            if (!aktivesProjekt) return;
            schliesseProjektModal();

            const betreffFeld = document.getElementById('eingabe-betreff');
            const nachrichtFeld = document.getElementById('eingabe-nachricht');
            if (betreffFeld) {
                betreffFeld.value = `Anfrage ähnlich zu: ${aktivesProjekt.titel}`;
            }
            if (nachrichtFeld) {
                nachrichtFeld.value =
                    `Hallo Jan,\n\nmir gefällt deine Referenz „${aktivesProjekt.titel}“ sehr gut. ` +
                    `Ich plane ein ähnliches Projekt und würde mich über eine kurze Einschätzung freuen:\n\n`;
            }

            const kontaktSektion = document.getElementById('kontakt');
            if (kontaktSektion) {
                kontaktSektion.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    document.addEventListener('keydown', (ereignis) => {
        if (ereignis.key === 'Escape' && modal && !modal.hidden) {
            schliesseProjektModal();
        }
    });
}


/* =============================================================================
   9. PROJEKT-KONFIGURATOR & KONTAKTFORMULAR (FORMSPREE)
   ============================================================================= */
function initialisiereKonfiguratorUndFormular() {
    const typKnoepfe = document.querySelectorAll('#konfig-typ-liste .chip-knopf');
    const modulKnoepfe = document.querySelectorAll('#konfig-module-liste .chip-knopf');
    const zeitKnoepfe = document.querySelectorAll('#konfig-zeit-liste .chip-knopf');

    const feldDauer = document.getElementById('ergebnis-dauer');
    const feldRahmen = document.getElementById('ergebnis-rahmen');
    const feldStack = document.getElementById('ergebnis-stack');
    const uebernehmenKnopf = document.getElementById('knopf-in-formular');

    const formular = document.getElementById('kontakt-formular');
    const meldungBox = document.getElementById('formular-meldung');
    const absendenKnopf = document.getElementById('knopf-absenden');

    // Aktueller Zustand des Konfigurators
    const zustand = {
        typ: 'firmenwebsite',
        module: new Set(['seo']),
        zeit: 'standard'
    };

    // Berechnet Dauer, groben Rahmen & empfohlene Technik in Echtzeit
    const berechneKonfiguration = () => {
        const typDaten = SEITEN_KONFIGURATION.konfigurator.typen[zustand.typ];
        const zeitDaten = SEITEN_KONFIGURATION.konfigurator.zeitFaktoren[zustand.zeit];
        if (!typDaten || !zeitDaten) return null;

        let gesamtPreis = typDaten.basisPreis;
        let zusatzWochen = 0;
        const gewaehlteModulNamen = [];

        zustand.module.forEach((modulId) => {
            const modul = SEITEN_KONFIGURATION.konfigurator.module[modulId];
            if (modul) {
                gesamtPreis += modul.aufpreis;
                zusatzWochen += modul.zusatzWochen;
                gewaehlteModulNamen.push(modul.name);
            }
        });

        // Rundung auf saubere 50-Euro-Schritte
        const endPreis = Math.round((gesamtPreis * zeitDaten.preisFaktor) / 50) * 50;
        let wochenMin = Math.max(1, Math.round(typDaten.basisWochenMin + zusatzWochen));
        let wochenMax = Math.max(wochenMin + 1, Math.round(typDaten.basisWochenMax + zusatzWochen));

        if (zustand.zeit === 'express') {
            wochenMin = Math.max(1, Math.floor(wochenMin * 0.7));
            wochenMax = Math.max(wochenMin, Math.ceil(wochenMax * 0.7));
        }

        const dauerText = `${wochenMin} – ${wochenMax} Wochen${zeitDaten.zeitTextZusatz}`;
        const rahmenText = `ab ${endPreis.toLocaleString('de-DE')} €`;

        if (feldDauer) feldDauer.textContent = dauerText;
        if (feldRahmen) feldRahmen.textContent = rahmenText;
        if (feldStack) feldStack.textContent = typDaten.stack;

        return {
            typName: typDaten.name,
            module: gewaehlteModulNamen,
            zeitName: zeitDaten.name,
            dauerText,
            rahmenText
        };
    };

    // Auswahl-Buttons für Projekttyp (Einzelauswahl)
    typKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            zustand.typ = knopf.dataset.typ;
            typKnoepfe.forEach((b) => b.classList.toggle('aktiv', b === knopf));
            berechneKonfiguration();
        });
    });

    // Auswahl-Buttons für Zusatzmodule (Mehrfachauswahl)
    modulKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            const modulId = knopf.dataset.modul;
            if (zustand.module.has(modulId)) {
                zustand.module.delete(modulId);
                knopf.classList.remove('aktiv');
            } else {
                zustand.module.add(modulId);
                knopf.classList.add('aktiv');
            }
            berechneKonfiguration();
        });
    });

    // Auswahl-Buttons für Zeitrahmen (Einzelauswahl)
    zeitKnoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            zustand.zeit = knopf.dataset.zeit;
            zeitKnoepfe.forEach((b) => b.classList.toggle('aktiv', b === knopf));
            berechneKonfiguration();
        });
    });

    // Hilfsfunktion für Formular-Meldungen
    const zeigeFormularMeldung = (typ, text) => {
        if (!meldungBox) return;
        meldungBox.className = `formular-meldung ${typ}`;
        meldungBox.textContent = text;
        meldungBox.hidden = false;
    };

    // Übernimmt die aktuelle Konfiguration mit einem Klick ins Kontaktformular
    if (uebernehmenKnopf) {
        uebernehmenKnopf.addEventListener('click', () => {
            const ergebnis = berechneKonfiguration();
            if (!ergebnis) return;

            const betreffFeld = document.getElementById('eingabe-betreff');
            const nachrichtFeld = document.getElementById('eingabe-nachricht');
            const nameFeld = document.getElementById('eingabe-name');

            if (betreffFeld) {
                betreffFeld.value = `Projektanfrage: ${ergebnis.typName}`;
            }

            if (nachrichtFeld) {
                const modulListe = ergebnis.module.length > 0 ? ergebnis.module.join(', ') : 'Keine Zusatzmodule';
                nachrichtFeld.value =
                    `Hallo Jan,\n\nich interessiere mich für folgendes Projekt (über den Konfigurator zusammengestellt):\n` +
                    `- Projekttyp: ${ergebnis.typName}\n` +
                    `- Bausteine: ${modulListe}\n` +
                    `- Zeitrahmen: ${ergebnis.zeitName} (Orientierung: ${ergebnis.dauerText}, ${ergebnis.rahmenText})\n\n` +
                    `Weitere Details zu meiner Idee:\n`;
            }

            zeigeFormularMeldung(
                'hinweis',
                'Deine Projektauswahl wurde übernommen. Ergänze kurz deinen Namen und deine E-Mail-Adresse und sende die Anfrage ab.'
            );

            const kontaktKarte = document.getElementById('kontakt');
            if (kontaktKarte) {
                kontaktKarte.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            if (nameFeld) {
                setTimeout(() => nameFeld.focus(), 350);
            }
        });
    }

    // --- Formular-Validierung & Formspree-Versand ---
    if (formular) {
        formular.addEventListener('submit', async (ereignis) => {
            ereignis.preventDefault();

            const name = document.getElementById('eingabe-name').value.trim();
            const email = document.getElementById('eingabe-email').value.trim();
            const betreff = document.getElementById('eingabe-betreff').value.trim();
            const nachricht = document.getElementById('eingabe-nachricht').value.trim();

            // Klare deutsche Eingabeprüfung
            const emailMuster = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!name || !email || !betreff || !nachricht) {
                zeigeFormularMeldung('fehler', 'Bitte fülle alle mit * markierten Felder aus, damit ich dir antworten kann.');
                return;
            }
            if (!emailMuster.test(email)) {
                zeigeFormularMeldung('fehler', 'Bitte prüfe deine E-Mail-Adresse — sie scheint noch nicht vollständig zu sein.');
                return;
            }

            // Prüft, ob die Formspree-Platzhalter-ID noch eingetragen ist
            const zielUrl = formular.getAttribute('action') || '';
            if (zielUrl.includes('DEINE_FORMULAR_ID')) {
                zeigeFormularMeldung(
                    'hinweis',
                    'Vorschau-Modus: Deine Eingaben sind vollständig und gültig! Hinweis für Jan: Hinterlege in index.html beim Formular deine echte Formspree-ID, damit Anfragen live zugestellt werden.'
                );
                return;
            }

            // Echter asynchroner Versand an Formspree
            if (absendenKnopf) absendenKnopf.disabled = true;
            zeigeFormularMeldung('hinweis', 'Anfrage wird sicher übermittelt...');

            try {
                const antwort = await fetch(zielUrl, {
                    method: 'POST',
                    body: new FormData(formular),
                    headers: { Accept: 'application/json' }
                });

                if (antwort.ok) {
                    formular.reset();
                    zeigeFormularMeldung('erfolg', 'Vielen Dank! Deine Anfrage ist bei mir eingegangen — ich melde mich zeitnah bei dir.');
                } else {
                    zeigeFormularMeldung('fehler', 'Beim Senden gab es ein Problem. Bitte versuche es in einem Moment erneut.');
                }
            } catch (_) {
                zeigeFormularMeldung('fehler', 'Keine Verbindung möglich. Bitte prüfe deine Internetverbindung und versuche es erneut.');
            } finally {
                if (absendenKnopf) absendenKnopf.disabled = false;
            }
        });
    }

    // Initiale Berechnung beim Seitenstart
    berechneKonfiguration();
}


/* =============================================================================
   10. BEFEHLSPALETTE (STRG+K) & INTERAKTIVES ENTWICKLER-TERMINAL
   ============================================================================= */
function initialisiereBefehlspalette() {
    const palette = document.getElementById('befehlspalette');
    const oeffnenKnopf = document.getElementById('knopf-befehlspalette');
    const fusszeileKnopf = document.getElementById('fusszeile-terminal-ausloeser');
    const schliessenKnopf = document.getElementById('palette-schliessen');

    const tabAktionen = document.getElementById('palette-tab-aktionen');
    const tabTerminal = document.getElementById('palette-tab-terminal');
    const ansichtAktionen = document.getElementById('palette-ansicht-aktionen');
    const ansichtTerminal = document.getElementById('palette-ansicht-terminal');

    const sucheFeld = document.getElementById('palette-suche');
    const aktionenListe = document.getElementById('palette-liste');

    const terminalAusgabe = document.getElementById('terminal-ausgabe');
    const terminalFormular = document.getElementById('terminal-formular');
    const terminalEingabe = document.getElementById('terminal-eingabe');

    if (!palette) return;

    // Verfügbare Schnell-Aktionen in der Palette
    const schnellAktionen = [
        { titel: 'Live-Speed-Test starten', hinweis: 'Labor', ausfuehren: () => {
            document.getElementById('labor')?.scrollIntoView({ behavior: 'smooth' });
            if (typeof starteLaborVergleichGlobal === 'function') {
                setTimeout(starteLaborVergleichGlobal, 450);
            }
        }},
        { titel: 'Zum Projekt-Konfigurator springen', hinweis: 'Anfrage', ausfuehren: () => {
            document.getElementById('konfigurator')?.scrollIntoView({ behavior: 'smooth' });
        }},
        { titel: 'Ausgewählte Projekte ansehen', hinweis: 'Portfolio', ausfuehren: () => {
            document.getElementById('projekte')?.scrollIntoView({ behavior: 'smooth' });
        }},
        { titel: 'Leistungen & Ablauf anzeigen', hinweis: 'Services', ausfuehren: () => {
            document.getElementById('leistungen')?.scrollIntoView({ behavior: 'smooth' });
        }},
        { titel: 'Direkt zum Kontaktformular', hinweis: 'Kontakt', ausfuehren: () => {
            document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
        }},
        { titel: 'Hell- / Dunkelmodus umschalten', hinweis: 'Design', ausfuehren: () => {
            wechsleThema();
        }},
        { titel: 'Interaktives Entwickler-Terminal öffnen', hinweis: 'CLI', bleibeOffen: true, ausfuehren: () => {
            wechslePaletteModus('terminal');
        }}
    ];

    const zeichneAktionen = (suchbegriff = '') => {
        const gefiltert = schnellAktionen.filter((a) =>
            `${a.titel} ${a.hinweis}`.toLowerCase().includes(suchbegriff.trim().toLowerCase())
        );

        aktionenListe.innerHTML = '';
        if (gefiltert.length === 0) {
            aktionenListe.innerHTML = '<div style="padding:14px;color:var(--farbe-text-leise);font-size:0.88rem;">Kein passender Eintrag gefunden.</div>';
            return;
        }

        gefiltert.forEach((aktion) => {
            const knopf = document.createElement('button');
            knopf.type = 'button';
            knopf.className = 'palette-eintrag';
            knopf.innerHTML = `<strong>${aktion.titel}</strong><span>${aktion.hinweis}</span>`;
            knopf.addEventListener('click', () => {
                aktion.ausfuehren();
                if (!aktion.bleibeOffen) schliessePalette();
            });
            aktionenListe.appendChild(knopf);
        });
    };

    const wechslePaletteModus = (modus) => {
        const istTerminal = modus === 'terminal';
        tabAktionen.classList.toggle('aktiv', !istTerminal);
        tabTerminal.classList.toggle('aktiv', istTerminal);
        tabAktionen.setAttribute('aria-selected', String(!istTerminal));
        tabTerminal.setAttribute('aria-selected', String(istTerminal));

        ansichtAktionen.hidden = istTerminal;
        ansichtTerminal.hidden = !istTerminal;

        if (istTerminal) {
            setTimeout(() => terminalEingabe.focus(), 40);
        } else {
            setTimeout(() => sucheFeld.focus(), 40);
        }
    };

    const oeffnePalette = (startModus = 'aktionen') => {
        palette.hidden = false;
        document.body.style.overflow = 'hidden';
        sucheFeld.value = '';
        zeichneAktionen('');
        wechslePaletteModus(startModus);
    };

    const schliessePalette = () => {
        palette.hidden = true;
        document.body.style.overflow = '';
    };

    // --- Interaktiver Terminal-Befehlsprozessor ---
    const schreibeTerminalZeile = (text, klasse = 'terminal-zeile-info') => {
        const zeile = document.createElement('div');
        zeile.className = klasse;
        zeile.textContent = text;
        terminalAusgabe.appendChild(zeile);
        terminalAusgabe.scrollTop = terminalAusgabe.scrollHeight;
    };

    // Begrüßung beim ersten Start ins Terminal schreiben
    schreibeTerminalZeile('Jan Dev-Console v2.6 — Verbunden.', 'terminal-zeile-erfolg');
    schreibeTerminalZeile('Tippe "hilfe" für alle verfügbaren Befehle.');

    const befehlsVerlauf = [];
    let verlaufsIndex = -1;

    const verarbeiteTerminalBefehl = (rohEingabe) => {
        const befehl = rohEingabe.trim().toLowerCase();
        if (!befehl) return;

        befehlsVerlauf.push(rohEingabe.trim());
        verlaufsIndex = befehlsVerlauf.length;
        schreibeTerminalZeile(`gast@jan-dev:~$ ${rohEingabe.trim()}`, 'terminal-zeile-befehl');

        switch (befehl) {
            case 'hilfe':
            case 'help':
                schreibeTerminalZeile(
                    'Verfügbare Befehle:\n' +
                    '  ueber      -> Kurzprofil von Jan\n' +
                    '  skills     -> Kernkompetenzen & Technologien\n' +
                    '  stack      -> Woraus diese Website gebaut ist\n' +
                    '  status     -> Aktuelle Verfügbarkeit für Projekte\n' +
                    '  speedtest  -> Startet das Performance-Labor\n' +
                    '  thema      -> Schaltet Hell-/Dunkelmodus um\n' +
                    '  kontakt    -> Springt direkt zum Kontaktformular\n' +
                    '  clear      -> Leert die Konsole'
                );
                break;

            case 'ueber':
            case 'about':
                schreibeTerminalZeile(
                    'Jan | Webdesign, App-Entwicklung & IT-Support.\n' +
                    'Fokus auf pfeilschnellen, verständlichen Code ohne überladene Baukästen.'
                );
                break;

            case 'skills':
                schreibeTerminalZeile(
                    '[WEB]   HTML5, Modern CSS3, Vanilla JavaScript, Performance & SEO\n' +
                    '[APP]   Mobile Apps für iOS & Android, API-Integration\n' +
                    '[INFRA] Domains, DNS, SSL/TLS, E-Mail-Setup & persönlicher IT-Support',
                    'terminal-zeile-erfolg'
                );
                break;

            case 'stack':
                schreibeTerminalZeile(
                    'Zero-Framework Architektur:\n' +
                    '• Keine externen JS-Bibliotheken (0 KB Ballast)\n' +
                    '• Semantisches HTML5 + modulares CSS-Designsystem\n' +
                    '• Echte Browser-Performance-API & barrierefreie Tastatursteuerung'
                );
                break;

            case 'status':
                schreibeTerminalZeile('Status: Verfügbar für neue Web-, App- & IT-Projekte. Antwortzeit < 24h.', 'terminal-zeile-erfolg');
                break;

            case 'thema':
                {
                    const aktiv = wechsleThema();
                    schreibeTerminalZeile(`Farbschema umgeschaltet auf: ${aktiv.toUpperCase()}`, 'terminal-zeile-erfolg');
                }
                break;

            case 'speedtest':
                schreibeTerminalZeile('Starte Performance-Labor...', 'terminal-zeile-erfolg');
                setTimeout(() => {
                    schliessePalette();
                    document.getElementById('labor')?.scrollIntoView({ behavior: 'smooth' });
                    if (typeof starteLaborVergleichGlobal === 'function') {
                        setTimeout(starteLaborVergleichGlobal, 450);
                    }
                }, 350);
                break;

            case 'kontakt':
                schreibeTerminalZeile('Öffne Kontaktbereich...', 'terminal-zeile-erfolg');
                setTimeout(() => {
                    schliessePalette();
                    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
                }, 300);
                break;

            case 'clear':
            case 'cls':
                terminalAusgabe.innerHTML = '';
                break;

            default:
                schreibeTerminalZeile(`Unbekannter Befehl: "${befehl}". Tippe "hilfe" für eine Übersicht.`);
        }
    };

    terminalFormular.addEventListener('submit', (ereignis) => {
        ereignis.preventDefault();
        verarbeiteTerminalBefehl(terminalEingabe.value);
        terminalEingabe.value = '';
    });

    // Pfeiltasten Hoch/Runter für Befehlsverlauf wie in einem echten Terminal
    terminalEingabe.addEventListener('keydown', (ereignis) => {
        if (ereignis.key === 'ArrowUp' && befehlsVerlauf.length > 0) {
            ereignis.preventDefault();
            verlaufsIndex = Math.max(0, verlaufsIndex - 1);
            terminalEingabe.value = befehlsVerlauf[verlaufsIndex] || '';
        } else if (ereignis.key === 'ArrowDown' && befehlsVerlauf.length > 0) {
            ereignis.preventDefault();
            verlaufsIndex = Math.min(befehlsVerlauf.length, verlaufsIndex + 1);
            terminalEingabe.value = befehlsVerlauf[verlaufsIndex] || '';
        }
    });

    // Ereignisse zum Öffnen, Schließen & Suchen
    if (oeffnenKnopf) oeffnenKnopf.addEventListener('click', () => oeffnePalette('aktionen'));
    if (fusszeileKnopf) fusszeileKnopf.addEventListener('click', () => oeffnePalette('terminal'));
    if (schliessenKnopf) schliessenKnopf.addEventListener('click', schliessePalette);
    tabAktionen.addEventListener('click', () => wechslePaletteModus('aktionen'));
    tabTerminal.addEventListener('click', () => wechslePaletteModus('terminal'));
    sucheFeld.addEventListener('input', () => zeichneAktionen(sucheFeld.value));

    palette.addEventListener('click', (ereignis) => {
        if (ereignis.target === palette) schliessePalette();
    });

    // Globales Tastenkürzel Strg+K (Windows/Linux) bzw. Cmd+K (Mac)
    document.addEventListener('keydown', (ereignis) => {
        if ((ereignis.ctrlKey || ereignis.metaKey) && ereignis.key.toLowerCase() === 'k') {
            ereignis.preventDefault();
            if (palette.hidden) {
                oeffnePalette('aktionen');
            } else {
                schliessePalette();
            }
        } else if (ereignis.key === 'Escape' && !palette.hidden) {
            schliessePalette();
        }
    });
}


/* =============================================================================
   11. SANFTES EINBLENDEN BEIM SCROLLEN & START ALLER MODULE
   ============================================================================= */
function initialisiereScrollAnimationen() {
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
        { threshold: 0.08 }
    );

    elemente.forEach((el) => beobachter.observe(el));
}

// Startet alle Module sauber, sobald das HTML vollständig geladen ist
document.addEventListener('DOMContentLoaded', () => {
    // Aktualisiert das Jahr in der Fußzeile automatisch
    const jahrFeld = document.getElementById('aktuelles-jahr');
    if (jahrFeld) {
        jahrFeld.textContent = String(new Date().getFullYear());
    }

    initialisiereThema();
    initialisiereNavigation();
    initialisiereTelemetrie();
    initialisiereWerkbank();
    initialisierePerformanceLabor();
    initialisiereFokusTabs();
    initialisierePortfolio();
    initialisiereKonfiguratorUndFormular();
    initialisiereBefehlspalette();
    initialisiereScrollAnimationen();
});
