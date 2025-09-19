const buscador = document.getElementById("buscador");
const filtro = document.getElementById("filtro");
const items = document.querySelectorAll("li");

// Normalizar texto: minúsculas y sin tildes
const normalizar = texto =>
    texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Función principal de filtrado
function filtrar() {
    const texto = normalizar(buscador.value);
    const tipo = filtro.value;

    // Filtrar cada li
    items.forEach(li => {
        const titulo = normalizar(li.querySelector("a")?.textContent || "");
        const autor = normalizar(li.dataset.author || "");
        const momentos = (li.dataset.momento || "").toLowerCase().split(",").map(normalizar);
        const bib = normalizar(li.dataset.bib || "");
        const nold = li.dataset.nold || "";
        const nnew = normalizar(li.dataset.nnew || "");

        let mostrar = false;

        if(tipo === "titulo") mostrar = titulo.includes(texto);
        else if(tipo === "autor") mostrar = autor.includes(texto);
        else if(tipo === "momento") mostrar = momentos.some(m => m.includes(texto));
        else if(tipo === "bib") mostrar = bib.includes(texto);
        else if(tipo === "nold") mostrar = nold.includes(texto);
        else if(tipo === "nnew") mostrar = nnew.includes(texto);
        else if(tipo === "todos") mostrar = titulo.includes(texto) ||
                                          autor.includes(texto) ||
                                          momentos.some(m => m.includes(texto)) ||
                                          bib.includes(texto) ||
                                          nold.includes(texto) ||
                                          nnew.includes(texto);

        li.style.display = mostrar ? "" : "none";
    });

    // Función recursiva para evaluar visibilidad de listas y encabezados
    function actualizarVisibilidad(element) {
        if (!element) return false;

        if (element.tagName === "UL") {
            // Comprobar si hay li visibles
            let visibles = false;
            element.querySelectorAll(":scope > li").forEach(li => {
                if(li.style.display !== "none") visibles = true;
            });

            // Recursivo: comprobar sublistas y encabezados dentro de li
            element.querySelectorAll(":scope > li > ul").forEach(subul => {
                if(actualizarVisibilidad(subul)) visibles = true;
            });

            element.style.display = visibles ? "" : "none";
            return visibles;
        }

        // Encabezados h1-h6
        if (/^H[1-6]$/i.test(element.tagName)) {
            // Tomar todo hasta el próximo encabezado del mismo nivel o superior
            let nivel = parseInt(element.tagName[1]);
            let sibling = element.nextElementSibling;
            let visibles = false;
            while(sibling) {
                if(/^H[1-6]$/i.test(sibling.tagName) && parseInt(sibling.tagName[1]) <= nivel) break;
                if(actualizarVisibilidad(sibling)) visibles = true;
                sibling = sibling.nextElementSibling;
            }
            element.style.display = visibles ? "" : "none";
            return visibles;
        }

        // Otros elementos, si contienen UL o h, evaluamos hijos
        let anyVisible = false;
        element.childNodes.forEach(child => {
            if(actualizarVisibilidad(child)) anyVisible = true;
        });
        return anyVisible;
    }

    // Aplicar visibilidad jerárquica desde el body o un contenedor principal
    actualizarVisibilidad(document.body);
}

buscador.addEventListener("keyup", filtrar);
filtro.addEventListener("change", filtrar);
