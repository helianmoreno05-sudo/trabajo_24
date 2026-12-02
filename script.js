let lista = document.getElementById("lista");
let archivo = document.getElementById("archivo");
let visor = document.getElementById("visor");
let imagen = document.getElementById("imagen");
let barras = document.getElementById("barras");

let unDia = 24 * 60 * 60 * 1000; // 24 horas en milisegundos

// cada historia es { imagen: "base64...", fecha: 123456 }
let historias = JSON.parse(localStorage.getItem("historias")) || [];

let actual = 0;
let temporizador = null;

function guardar() {
    try {
        localStorage.setItem("historias", JSON.stringify(historias));
    } catch (e) {
        alert("No hay mas espacio para guardar historias");
        historias.pop();
    }
}

// quitar las que tienen mas de 24 horas
function borrarViejas() {
    let ahora = Date.now();
    historias = historias.filter(function (h) {
        return ahora - h.fecha < unDia;
    });
    guardar();
}

function mostrarLista() {
    lista.innerHTML = "";

    for (let i = 0; i < historias.length; i++) {
        let img = document.createElement("img");
        img.src = historias[i].imagen;
        img.className = "circulo";
        img.alt = "historia " + (i + 1);
        img.addEventListener("click", function () {
            abrir(i);
        });
        lista.appendChild(img);
    }
}

// el boton + abre el selector de archivos
document.getElementById("btnMas").addEventListener("click", function () {
    archivo.click();
});

archivo.addEventListener("change", function () {
    let foto = archivo.files[0];
    if (!foto) {
        return;
    }

    let lector = new FileReader();
    lector.onload = function () {
        achicarImagen(lector.result);
    };
    lector.readAsDataURL(foto);

    archivo.value = "";
});

// la imagen no puede ser mas grande que 1080 x 1920
function achicarImagen(base64) {
    let img = new Image();
    img.onload = function () {
        let ancho = img.width;
        let alto = img.height;

        let escala = Math.min(1080 / ancho, 1920 / alto, 1);
        ancho = Math.round(ancho * escala);
        alto = Math.round(alto * escala);

        let canvas = document.createElement("canvas");
        canvas.width = ancho;
        canvas.height = alto;
        canvas.getContext("2d").drawImage(img, 0, 0, ancho, alto);

        historias.push({
            imagen: canvas.toDataURL("image/jpeg", 0.7),
            fecha: Date.now()
        });
        guardar();
        mostrarLista();
    };
    img.src = base64;
}

// ---------- visor ----------

function abrir(numero) {
    actual = numero;
    visor.classList.remove("oculto");

    // una barra por cada historia
    barras.innerHTML = "";
    for (let i = 0; i < historias.length; i++) {
        barras.innerHTML += '<div class="barra-fondo"><div class="barra-llena"></div></div>';
    }

    mostrarHistoria();
}

function mostrarHistoria() {
    clearInterval(temporizador);
    imagen.src = historias[actual].imagen;

    let llenas = document.querySelectorAll(".barra-llena");
    for (let i = 0; i < llenas.length; i++) {
        if (i < actual) {
            llenas[i].style.width = "100%";
        } else {
            llenas[i].style.width = "0%";
        }
    }

    // la barra se llena en 3 segundos
    let progreso = 0;
    temporizador = setInterval(function () {
        progreso += 1;
        llenas[actual].style.width = progreso + "%";

        if (progreso >= 100) {
            siguiente();
        }
    }, 30);
}

function siguiente() {
    if (actual < historias.length - 1) {
        actual++;
        mostrarHistoria();
    } else {
        cerrar();
    }
}

function anterior() {
    if (actual > 0) {
        actual--;
    }
    mostrarHistoria();
}

function cerrar() {
    clearInterval(temporizador);
    visor.classList.add("oculto");
}

document.getElementById("btnCerrar").addEventListener("click", cerrar);
document.getElementById("zonaIzq").addEventListener("click", anterior);
document.getElementById("zonaDer").addEventListener("click", siguiente);

// deslizar con el dedo
let inicioX = 0;

visor.addEventListener("touchstart", function (e) {
    inicioX = e.touches[0].clientX;
});

visor.addEventListener("touchend", function (e) {
    let finX = e.changedTouches[0].clientX;

    if (finX - inicioX > 50) {
        anterior();
    } else if (inicioX - finX > 50) {
        siguiente();
    }
});

// flechas del teclado
document.addEventListener("keydown", function (e) {
    if (visor.classList.contains("oculto")) return;

    if (e.key == "ArrowRight") siguiente();
    if (e.key == "ArrowLeft") anterior();
    if (e.key == "Escape") cerrar();
});

// al cargar la pagina y cada minuto revisa si hay viejas
borrarViejas();
mostrarLista();

setInterval(function () {
    borrarViejas();
    mostrarLista();
}, 60000);
