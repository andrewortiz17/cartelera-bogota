/**
 * Crea la encuesta de BogoCine en Google Forms (con su hoja de respuestas).
 *
 * Cómo usarlo:
 *  1. Entra a https://script.google.com con tu cuenta de Google → "Nuevo proyecto".
 *  2. Borra lo que aparece, pega TODO este archivo y guarda (Ctrl+S).
 *  3. Arriba elige la función "crearEncuesta" y dale "Ejecutar".
 *  4. Google te pide permiso para crear formularios y hojas en TU Drive: acéptalo.
 *  5. Abre "Registro de ejecución": ahí salen el enlace para compartir y el de edición.
 *
 * Generado desde app/www/data/salas.json (salas de cadena). Si cambias los nombres
 * en el formulario, scrapers/calificaciones.py ya no los reconocerá.
 */

const SALAS = [
  "Cine Colombia · Andino",
  "Cine Colombia · Avenida Chile",
  "Cine Colombia · Calle 100",
  "Cine Colombia · Cedritos",
  "Cine Colombia · Centro Mayor",
  "Cine Colombia · Embajador",
  "Cine Colombia · Galerías",
  "Cine Colombia · Gran Estación",
  "Cine Colombia · Lumina Distrito Cultural",
  "Cine Colombia · Metrópolis",
  "Cine Colombia · Nuestro Bogotá",
  "Cine Colombia · Plaza Central",
  "Cine Colombia · Plaza de las Américas",
  "Cine Colombia · Portal 80",
  "Cine Colombia · Portoalegre",
  "Cine Colombia · Santafé",
  "Cine Colombia · Titán Plaza",
  "Cine Colombia · Unicentro",
  "Cinemark · Atlantis",
  "Cinemark · Floresta (Cafam)",
  "Cinemark · Gran Plaza Bosa",
  "Cinemark · Gran Plaza El Ensueño",
  "Cinemark · Micentro El Porvenir",
  "Cinemark · Multiplaza",
  "Cinemark · Parque Colina",
  "Cinemark · Plaza Imperial",
  "Procinal · Bima",
  "Procinal · Bulevar Niza",
  "Procinal · Centro Suba",
  "Procinal · Ciudad Tunal",
  "Procinal · IMAX Plaza de las Américas",
  "Procinal · Palatino",
  "Procinal · Plaza de las Américas",
  "Procinal · Salitre Plaza",
  "Procinal · Tintal Plaza",
  "Procinal · Unicentro de Occidente",
  "Cinépolis · Diverplaza",
  "Cinépolis · Hayuelos",
  "Cinépolis · Mallplaza NQS",
  "Cinépolis · VIP Plaza Claro",
  "Royal Films · Altavista",
  "Royal Films · Milenio Plaza",
  "Royal Films · Multicine Plaza de las Américas",
  "Royal Films · Paseo Villa del Río",
  "Royal Films · San Rafael",
  "Viziona · Viziona Cines (El Edén)"
];

// Las 7 categorías. scrapers/calificaciones.py usa estos mismos textos.
const CATEGORIAS = [
  'Comodidad (sillas y espacio)',
  'Imagen y sonido',
  'Precio de las boletas',
  'Ubicación (qué tan fácil es llegar)',
  'Limpieza',
  'Atención del personal',
  'Confitería (comida y sus precios)',
];

const ESCALA = ['1', '2', '3', '4', '5'];
const SIN_MENOS = 'No tengo uno / solo conozco un cine';

function crearEncuesta() {
  const form = FormApp.create('¿Cuál es tu cine favorito en Bogotá?');
  form.setDescription(
    'Encuesta corta (2 minutos) de BogoCine, una app que reúne la cartelera de todos los cines de Bogotá.\n\n' +
    'Elige el cine de cadena que más te gusta y el que menos, y califícalos de 1 a 5. ' +
    'Con los resultados vamos a mostrar en la app una calificación de cada cine hecha por la gente.\n\n' +
    'Es anónima: no pedimos nombre, correo ni ningún dato personal.');
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setAllowResponseEdits(false);
  form.setConfirmationMessage('¡Gracias! Pronto vas a ver los resultados en BogoCine.');

  form.addMultipleChoiceItem()
    .setTitle('¿Cada cuánto vas a cine?')
    .setChoiceValues(['Más de una vez al mes', 'Una vez al mes', 'Cada dos o tres meses', 'Pocas veces al año'])
    .setRequired(true);

  // --- Cine favorito ---
  form.addPageBreakItem().setTitle('Tu cine favorito');
  form.addListItem()
    .setTitle('Tu cine favorito')
    .setHelpText('Busca por cadena y centro comercial.')
    .setChoiceValues(SALAS)
    .setRequired(true);
  form.addGridItem()
    .setTitle('Califica tu cine favorito')
    .setHelpText('1 = muy malo · 5 = excelente')
    .setRows(CATEGORIAS)
    .setColumns(ESCALA)
    .setRequired(true);

  // --- Cine que menos le gusta ---
  const paginaMenos = form.addPageBreakItem().setTitle('El cine que menos te gusta');
  const menos = form.addListItem()
    .setTitle('El cine que menos te gusta')
    .setHelpText('Que sea distinto a tu favorito. Si solo vas a uno, elige la primera opción.')
    .setRequired(true);
  const paginaNotaMenos = form.addPageBreakItem().setTitle('Califica el cine que menos te gusta');
  form.addGridItem()
    .setTitle('Califica el cine que menos te gusta')
    .setHelpText('1 = muy malo · 5 = excelente')
    .setRows(CATEGORIAS)
    .setColumns(ESCALA)
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('¿Algo más que quieras contarnos? (opcional)')
    .setRequired(false);

  const opciones = [menos.createChoice(SIN_MENOS, FormApp.PageNavigationType.SUBMIT)];
  SALAS.forEach(function (s) { opciones.push(menos.createChoice(s, paginaNotaMenos)); });
  menos.setChoices(opciones);

  const hoja = SpreadsheetApp.create('Respuestas encuesta BogoCine');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, hoja.getId());

  const enlace = form.getPublishedUrl();
  let corto = enlace;
  try { corto = form.shortenFormUrl(enlace); } catch (e) { }
  Logger.log('ENLACE PARA COMPARTIR: ' + corto);
  Logger.log('Editar el formulario: ' + form.getEditUrl());
  Logger.log('Hoja de respuestas: ' + hoja.getUrl());
}
