document.addEventListener("DOMContentLoaded", () => {
    // 1. Configuración de la API con tu URL y Token
    const URL_API = "https://football-data.org";
    const TOKEN = "b4d7d7b4851b48c6bc738a27ca7c2ec0"; // <-- REEMPLAZA ESTO CON LA KEY DE THUNDER CLIENT

    // 2. Crear la sección de los partidos dinámicamente en el HTML
    const container = document.querySelector(".container");
    const seccionPartidos = document.createElement("div");
    seccionPartidos.innerHTML = `
        <h3 class="text-center mb-3 mt-4">⚽ Partidos del Día en Vivo (API)</h3>
        <div class="row justify-content-center mb-5">
            <div class="col-12 col-md-8">
                <div class="card shadow-sm">
                    <ul id="lista-partidos-api" class="list-group list-group-flush">
                        <li class="list-group-item text-center text-muted">Cargando partidos desde la API de fútbol...</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
    
    // Insertar la sección justo antes del título "Posiciones por Grupo"
    const tituloPosiciones = document.querySelector("h3.text-center.mb-3");
    if (tituloPosiciones) {
        container.insertBefore(seccionPartidos, tituloPosiciones);
    } else {
        container.appendChild(seccionPartidos);
    }

    // 3. Llamar a la API y procesar los datos
    async function cargarPartidosMundial() {
        try {
            const response = await fetch(URL_API, {
                method: 'GET',
                headers: { 'X-Auth-Token': TOKEN }
            });

            if (!response.ok) throw new Error("Error al conectar con la API de fútbol");

            const data = await response.json();
            const partidos = data.matches || [];
            const listaHTML = document.getElementById('lista-partidos-api');
            listaHTML.innerHTML = ""; // Limpiar mensaje de carga

            if (partidos.length === 0) {
                listaHTML.innerHTML = `<li class="list-group-item text-center text-muted">No hay partidos programados para hoy.</li>`;
                return;
            }

            // 4. Recorrer el JSON y dibujar cada partido en tu diseño Bootstrap
            partidos.forEach(partido => {
                const local = partido.homeTeam.name;
                const escudoLocal = partido.homeTeam.crest || "";
                const visitante = partido.awayTeam.name;
                const escudoVisitante = partido.awayTeam.crest || "";
                const estado = partido.status;
                const grupo = partido.group ? partido.group.replace("_", " ") : "Fase Final";

                // Definir marcador si el partido ya empezó o terminó
                let marcadorTexto = "VS";
                if (estado === "FINISHED" || estado === "IN_PLAY") {
                    marcadorTexto = `${partido.score.fullTime.home} - ${partido.score.fullTime.away}`;
                }

                // Badge rojo si está jugándose en vivo
                const badgeEstado = estado === "IN_PLAY" ? '<span class="badge bg-danger ms-2">EN VIVO</span>' : '';

                // Crear fila HTML con los estilos de tu Bootstrap
                const item = document.createElement('li');
                item.className = "list-group-item d-flex justify-content-between align-items-center py-3";
                item.innerHTML = `
                    <div class="text-start flex-grow-1" style="width: 35%;">
                        <img src="${escudoLocal}" style="width:25px; height:auto; margin-right:8px;" alt="${local}"> 
                        <span class="fw-bold d-none d-sm-inline">${local}</span>
                        <span class="fw-bold d-inline d-sm-none">${partido.homeTeam.tla || local.substring(0,3)}</span>
                    </div>
                    <div class="text-center" style="width: 30%;">
                        <div class="badge bg-success fw-bold px-3 py-2 fs-6">${marcadorTexto}</div>
                        <div class="text-muted small mt-1">${grupo} ${badgeEstado}</div>
                    </div>
                    <div class="text-end flex-grow-1" style="width: 35%;">
                        <span class="fw-bold d-none d-sm-inline">${visitante}</span>
                        <span class="fw-bold d-inline d-sm-none">${partido.awayTeam.tla || visitante.substring(0,3)}</span>
                        <img src="${escudoVisitante}" style="width:25px; height:auto; margin-left:8px;" alt="${visitante}">
                    </div>
                `;
                listaHTML.appendChild(item);
            });

        } catch (error) {
            console.error(error);
            document.getElementById('lista-partidos-api').innerHTML = 
                `<li class="list-group-item list-group-item-danger text-center fw-bold">⚠️ Error: Revisa tu API Token en script.js</li>`;
        }
    }

    // Ejecutar consulta
    cargarPartidosMundial();
});
