console.log("=== SISTEMA DE GESTIÓN DE BIBLIOTECA ===\n");

// Base de datos de libros
const libros = [
  { id: 1, titulo: "JavaScript: The Good Parts", autor: "Douglas Crockford", genero: "Programación", disponible: true },
  { id: 2, titulo: "Clean Code", autor: "Robert C. Martin", genero: "Programación", disponible: false },
  { id: 3, titulo: "The Pragmatic Programmer", autor: "Andrew Hunt", genero: "Programación", disponible: true },
  { id: 4, titulo: "1984", autor: "George Orwell", genero: "Ficción", disponible: true },
  { id: 5, titulo: "To Kill a Mockingbird", autor: "Harper Lee", genero: "Ficción", disponible: false }
];

// Base de datos de usuarios ( Nuevo agregado  )
const usuarios = [
    { id: 101, nombre: "Ana", historial: [] },
    { id: 102, nombre: "Luis", historial: [] }
];


// Constantes de configuracion ( Nuevo agregado  )
const DIAS_PRESTAMO_PERMITIDOS = 14;
const TARIFA_MULTA_POR_DIA = 0.50;  // 50 pesos por dia de retraso


// Sistema de gestión ( Mejorado)
const biblioteca = {
  // Obtener libros disponibles
  obtenerDisponibles() {
    return libros.filter(libro => libro.disponible);
  },

  // Buscar libros por título o autor
  buscar(criterio) {
    const termino = criterio.toLowerCase();
    return libros.filter(libro =>
      libro.titulo.toLowerCase().includes(termino) ||
      libro.autor.toLowerCase().includes(termino)
    );
  },
  // Nuevo: Busqueda Avanzada 
  busquedaAvanzada({ titulo = "", autor = "", genero = "" }) {
    let resultados = libros; // se inicia con todos los libros

    // Usamos .filter()
    if (titulo) {
      resultados = resultados.filter(libro => libro.titulo.toLowerCase().includes(titulo.toLowerCase()));
    }
    if (autor) {
      resultados = resultados.filter(libro => libro.autor.toLowerCase().includes(autor.toLowerCase()));
    }
    if (genero) {
      resultados = resultados.filter(libro => libro.genero.toLowerCase().includes(genero.toLowerCase()));
    }
    return resultados;
  },

// Prestar libro // Requiere Usuario 
prestar(id, usuarioId) {
  // usamos .find() para localizar el objeto
  const libro = libros.find(l => l.id === id);
  const usuario = usuarios.find(u => u.id === usuarioId);

  //validar 
  if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };
  if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
  if (!libro.disponible) return { exito: false, mensaje: "Libro no disponible" };
  
  // ejecutamos la accion 
  libro.disponible = false;

  // Registro de historial de prestamos ( Nuevo agregado  )
  const registroHistorial = {
    libroId: libro.id,
    titulo: libro.titulo,
    fechaPrestamo: new Date(),
    devuelto: false,
    fechaDevolucion: null
  };

  // Actualizar historial del usuario
  usuario.historial.push(registroHistorial);

  return { exito: true, mensaje: `Libro "${libro.titulo}" prestado exitosamente a ${usuario.nombre}` };
},


  // Devolver libro  Modificado Calcula multas
  devolver(libroId, usuarioId) {
    const libro = libros.find(l => l.id === libroId);
    const usuario = usuarios.find(u => u.id === usuarioId);

    if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };
    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (libro.disponible) return { exito: false, mensaje: "El libro ya está disponible en la biblioteca" };
 
    // actualizamos el estado del libro
    libro.disponible = true;

    // actualizar historial del usuario ( Nuevo agregado  )
    const registroHistorial = usuario.historial.find(r => 
        r.libroId === libroId && !r.devuelto
    );

    if (!registroHistorial) {
        return { exito: false, mensaje: "No se encontró un registro de préstamo para este libro y usuario" };
    }

    // Actualizar historial de prestamos
    registroHistorial.devuelto = true;
    registroHistorial.fechaDevolucion = new Date();

    // Calcular multa por retraso ( Nuevo agregado  )
    const msPorDia = 1000 * 60 * 60 * 24;
    const diasTranscurridos = Math.floor((registroHistorial.fechaDevolucion - registroHistorial.fechaPrestamo) / msPorDia);
    let multa = 0;
    let mensajeMulta = "";
    if (diasTranscurridos > DIAS_PRESTAMO_PERMITIDOS) {
        const diasRetraso = diasTranscurridos - DIAS_PRESTAMO_PERMITIDOS;
        multa = diasRetraso * TARIFA_MULTA_POR_DIA;
        mensajeMulta = ` Multa de ${diasRetraso} días por $${multa.toFixed(2)}`;
    }
    return {
        exito: true,
        mensaje: `Libro "${libro.titulo}" devuelto exitosamente por ${usuario.nombre}.${mensajeMulta}`,
        multa: multa
    };
  },


   // Estadísticas ( cambios destructurado)
  obtenerEstadisticas() {
    const total = libros.length;
    const disponibles = libros.filter(l => l.disponible).length;
    const prestados = total - disponibles;
    const porGenero = libros.reduce((acc, libro) => {
        const { genero } = libro;
        acc[genero] = (acc[genero] || 0) + 1;
        return acc;
    }, {});     
        return { total, disponibles, prestados, porGenero };
  },  
 
  //Nuevo : Reporte de popularidad
  obtenerPopularidad() {
    // usamos flatMap para obtener todos los prestamos
    const todosLosPrestamos = usuarios.flatMap(usuario => usuario.historial);
    
    // usamos reduce para contar prestamos por libro
    const conteoPrestamos = todosLosPrestamos.reduce((acc, registro) => {
        
        // ✅ CORRECCIÓN 1: Aquí estaba el error de tipeo. 
        // Cambiado 'prestamo' por 'registro'
        const { titulo } = registro; 
        
        acc[titulo] = (acc[titulo] || 0) + 1;
        return acc;
    }, {});
    
    // 3. Usamos Object.entries() y .sort() para ordenar el reporte.
    // Object.entries() convierte { "Clean Code": 2 } en [ ["Clean Code", 2] ]
    const reporteOrdenado = Object.entries(conteoPrestamos)
      .map(([titulo, prestamos]) => ({ titulo, prestamos })) // Re convertimos a objetos
      .sort((a, b) => b.prestamos - a.prestamos); // Orden mayor a menor

    return reporteOrdenado;
  }
};   

// Demostraciones prácticas
console.log("📚 LIBROS DISPONIBLES:");
biblioteca.obtenerDisponibles().forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\n🔍 BÚSQUEDA 'JavaScript':");
biblioteca.buscar("JavaScript").forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\n📊 ESTADÍSTICAS:");
const stats = biblioteca.obtenerEstadisticas();
console.log(`Total de libros: ${stats.total}`);
console.log(`Disponibles: ${stats.disponibles}`);
console.log(`Prestados: ${stats.prestados}`);
console.log("Por género:", stats.porGenero);


// ✅ CORRECCIÓN 2: Eliminé el bloque de demostración antiguo 
// que llamaba a `prestar()` y `devolver()` sin un ID de usuario 
// y también la función `procesarPrestamo` que dependía de él.


// Destructuring en bucles
console.log("\n📋 LISTADO DE LIBROS CON DESTRUCTURING:");
for (const { titulo, autor, genero, disponible } of libros) {
  const estado = disponible ? "✅ Disponible" : "❌ Prestado";
  console.log(`${titulo} - ${autor} (${genero}) ${estado}`);
}

// Estadísticas avanzadas usando métodos modernos
console.log("\n🎯 ANÁLISIS AVANZADO:");
const librosPorGenero = libros.reduce((acc, { genero, disponible }) => {
  if (!acc[genero]) acc[genero] = { total: 0, disponibles: 0 };
  acc[genero].total++;
  if (disponible) acc[genero].disponibles++;
  return acc;
}, {});

Object.entries(librosPorGenero).forEach(([genero, stats]) => {
  console.log(`${genero}: ${stats.disponibles}/${stats.total} disponibles`);
});

// ===============================================
// === DEMOSTRACIONES DE NUEVAS FUNCIONALIDADES ===
// ===============================================
// (Este bloque está perfecto y ahora funcionará)

console.log("\n=== SISTEMA DE GESTIÓN DE BIBLIOTECA v2.0 ===\n");

console.log("🔍 BÚSQUEDA AVANZADA (Autor: Martin, Genero: Programación):");
// Pasamos un objeto como criterio
const busqueda = biblioteca.busquedaAvanzada({
  autor: "Martin",
  genero: "Programación"
});
// Usamos destructuring en el forEach
busqueda.forEach(({ titulo }) => {
  console.log(`- ${titulo}`);
});

console.log("\n📖 OPERACIONES DE PRÉSTAMO (con Usuarios):");
console.log(biblioteca.prestar(3, 101).mensaje); // Ana presta "The Pragmatic Programmer"
console.log(biblioteca.prestar(2, 102).mensaje); // Luis intenta prestar "Clean Code" (no disponible)
console.log(biblioteca.prestar(4, 101).mensaje); // Ana presta "1984"

// Simulamos el paso de 15 días para el libro 3 (para generar multa)
// (Usamos .find() para asegurar que modificamos el registro correcto)
const prestamoLibro3 = usuarios.find(u => u.id === 101).historial.find(h => h.libroId === 3);
if (prestamoLibro3) {
    const fechaPasada = new Date();
    fechaPasada.setDate(fechaPasada.getDate() - 15); // Restamos 15 días
    prestamoLibro3.fechaPrestamo = fechaPasada;
}

console.log("\n📚 OPERACIONES DE DEVOLUCIÓN (con Multas):");
console.log(biblioteca.devolver(3, 101).mensaje); // Ana devuelve "The Pragmatic Programmer" (con multa)
console.log(biblioteca.devolver(4, 101).mensaje); // Ana devuelve "1984" (sin multa)

console.log("\n📈 REPORTE DE POPULARIDAD:");
const popularidad = biblioteca.obtenerPopularidad();
popularidad.forEach(({ titulo, prestamos }, index) => {
  console.log(`${index + 1}. ${titulo} (${prestamos} préstamo/s)`);
});

console.log("\n👤 HISTORIAL DE USUARIO (Ana):");
// Usamos destructuring en el for...of
const ana = usuarios.find(u => u.id === 101);
for (const { titulo, fechaPrestamo, fechaDevolucion, devuelto } of ana.historial) {
  const estado = devuelto ? `Devuelto el ${fechaDevolucion.toLocaleDateString('es-CL')}` : "En préstamo";
  console.log(`- ${titulo} (Prestado el ${fechaPrestamo.toLocaleDateString('es-CL')}) - ${estado}`);
}