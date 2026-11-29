'use strict';

(() => {
  const tracks = [
    'Home row', 'Home row', 'Top row', 'Top row', 'Bottom row', 'Bottom row',
    'Mixed rows', 'Mixed rows', 'Number row', 'Mixed rows', 'Mixed rows', 'Mixed rows',
  ];
  const additions = {
    en: [
      ['Near the middle', 'F · G · H · J', 'fg gf hj jh fghj jhgf flag had'],
      ['Outside fingers', 'A · ;', 'aa ;; a;a ;a; ask all sad;'],
      ['Reach left', 'Q · W · E · R · T', 'qwert trewq wet tree tweet'],
      ['Reach right', 'Y · U · I · O · P', 'yuiop poiuy you pop puppy'],
      ['Sweep left', 'Z · X · C · V · B', 'zxcvb bvcxz buzz cave crab'],
      ['Sweep right', 'N · M · , · .', 'nm,. .,mn moon, noon. name.'],
      ['Index fingers', 'R · T · Y · U', 'rt yu fg hj bright tiger hunt'],
      ['Pause and stop', 'Comma · Period', 'red, blue, green. stop, go.'],
      ['Number pairs', '1 through 0', '12 34 56 78 90 10 20 30 40 50'],
      ['Tiny words', 'Spaces', 'up in on it at we go by me so'],
      ['Alphabet trip', 'A through Z', 'abc def ghi jkl mno pqr stu vwx yz'],
      ['Mini story', 'Words · Punctuation', 'a small frog sat on a big log.'],
    ],
    de: [
      ['In der Mitte', 'F · G · H · J', 'fg gf hj jh fghj jhgf jagd fahne'],
      ['Ganz außen', 'A · Ö', 'aa öö aöa öaö aal öl saal'],
      ['Oben links', 'Q · W · E · R · T', 'qwert trewq wer wert quer'],
      ['Oben rechts', 'Z · U · I · O · P', 'zuiop poiuz zu pur pupu'],
      ['Unten links', 'Y · X · C · V · B', 'yxcvb bvcxy box, vati, bach'],
      ['Unten rechts', 'N · M · , · .', 'nm,. .,mn mond, mann. namen.'],
      ['Zeigefinger', 'R · T · Z · U', 'rt zu fg hj tiger, fahrt, hut'],
      ['Komma und Punkt', ', · .', 'rot, blau, grün. halt, los.'],
      ['Zahlenpaare', '1–0', '12 34 56 78 90 10 20 30 40 50'],
      ['Kurze Wörter', 'Leerzeichen', 'du im am zu da ja an ab so'],
      ['Alphabetreise', 'A–Z', 'abc def ghi jkl mno pqr stu vwx yz'],
      ['Mini-Geschichte', 'Wörter · Satzzeichen', 'ein kleiner frosch sitzt am teich.'],
    ],
    es: [
      ['En el centro', 'F · G · H · J', 'fg gf hj jh fghj jhgf hada faja'],
      ['Los dedos pequeños', 'A · Ñ', 'aa ññ aña ñañ aña ñaña'],
      ['Arriba a la izquierda', 'Q · W · E · R · T', 'qwert trewq que ter querer'],
      ['Arriba a la derecha', 'Y · U · I · O · P', 'yuiop poiuy yo oy uy pio'],
      ['Abajo a la izquierda', 'Z · X · C · V · B', 'zxcvb bvcxz voz, vaca, diez'],
      ['Abajo a la derecha', 'N · M · , · .', 'nm,. .,mn mano, mono. nombre.'],
      ['Dedos índices', 'R · T · Y · U', 'rt yu fg hj tigre, ruta, fuerte'],
      ['Coma y punto', ', · .', 'rojo, azul, verde. alto.'],
      ['Pares de números', '1–0', '12 34 56 78 90 10 20 30 40 50'],
      ['Palabras cortas', 'Espacios', 'yo tu mi la en de el un lo si'],
      ['Viaje por el alfabeto', 'A–Z · Ñ', 'abc def ghi jkl mnño pqr stu vwx yz'],
      ['Mini cuento', 'Palabras · Puntuación', 'una rana canta cerca del lago.'],
    ],
  };
  const drills = Object.fromEntries(Object.entries(additions).map(([language, rows]) => [
    language, rows.map(([title, hint, text], index) => ({ title, hint, text, track: tracks[index] })),
  ]));

  const categories = [
    { id: 'space', title: 'Space', color: 'violet', icon: 'sparkles', description: 'Planets, rings, and the Moon' },
    { id: 'animals', title: 'Animals', color: 'green', icon: 'paw', description: 'Wild neighbors on land and at sea' },
    { id: 'earth', title: 'Earth', color: 'blue', icon: 'globe', description: 'Ice, rain, and volcanoes' },
    { id: 'science', title: 'Science', color: 'amber', icon: 'bulb', description: 'The colors, forces, and sounds around us' },
  ];
  const topics = {
    space: [
      ['Moon', {
        en: ['The Moon travels around Earth.', 'Sunlight makes the Moon shine in our sky.', 'Dark areas on the Moon are wide plains.', 'The Moon has craters left by impacts.'],
        de: ['Der Mond kreist um die Erde.', 'Wir sehen das Licht der Sonne auf dem Mond.', 'Dunkle Flächen auf dem Mond sind weite Ebenen.', 'Auf dem Mond gibt es viele Krater.'],
        es: ['La Luna gira alrededor de la Tierra.', 'La luz del Sol hace brillar a la Luna.', 'La Luna tiene llanuras de color oscuro.', 'Muchas rocas de la Luna tienen marcas de golpes.'],
      }, ['The Moon', 'Der Mond', 'La Luna']],
      ['Mars', {
        en: ['Mars is a rocky planet with a rusty red color.', 'Mars has two small moons.', 'Great dust storms can cover much of Mars.', 'A day on Mars is a little longer than a day on Earth.'],
        de: ['Mars ist ein felsiger Planet mit rotem Staub.', 'Mars hat zwei kleine Monde.', 'Große Staubstürme ziehen über den Mars.', 'Ein Marstag ist etwas länger als ein Tag auf der Erde.'],
        es: ['Marte es un planeta rocoso de color rojo.', 'Marte tiene dos lunas pequeñas.', 'El polvo de Marte puede formar grandes tormentas.', 'Un giro de Marte dura poco menos de veinticinco horas.'],
      }, ['Mars', 'Der Mars', 'Marte']],
      ['Saturn', {
        en: ['Saturn is a giant planet with bright rings.', 'Chunks of ice make up much of the rings.', 'Saturn has no solid surface like Earth.', 'Titan is one of the moons of Saturn.'],
        de: ['Saturn ist ein riesiger Planet mit hellen Ringen.', 'Viele Stücke in den Ringen bestehen aus Eis.', 'Saturn hat keine feste Oberfläche wie die Erde.', 'Titan ist einer der Monde des Saturn.'],
        es: ['Saturno es un planeta gigante con anillos brillantes.', 'Los anillos de Saturno contienen mucho hielo.', 'Saturno es un gigante de gas sin suelo firme.', 'Saturno tiene muchas lunas.'],
      }, ['Saturn and its rings', 'Saturn und seine Ringe', 'Los anillos de Saturno']],
    ],
    animals: [
      ['Emperor_penguin', {
        en: ['Emperor penguins live in Antarctica.', 'The birds use their flippers to swim.', 'A father penguin holds the egg on his feet.', 'Groups of penguins huddle to stay warm.'],
        de: ['Kaiserpinguine leben in der Antarktis.', 'Pinguine nutzen ihre Flügel zum Schwimmen.', 'Das Männchen trägt das Ei auf den Füßen.', 'Die Tiere rücken bei Kälte eng zusammen.'],
        es: ['Estas aves de plumas claras y oscuras viven cerca del polo sur.', 'Estas aves usan las alas para nadar.', 'El macho lleva el huevo sobre sus patas.', 'Muchas aves se juntan para conservar el calor.'],
      }, ['Emperor penguins', 'Kaiserpinguine', 'Aves del polo sur']],
      ['Honey_bee', {
        en: ['Honey bees visit flowers to collect food.', 'A honey bee can carry pollen between flowers.', 'Honey bees live together in colonies.', 'A bee can dance to show where to find food.'],
        de: ['Honigbienen sammeln Nahrung an Blüten.', 'Bienen tragen Pollen von Blüte zu Blüte.', 'Honigbienen leben zusammen in einem Volk.', 'Mit einem Tanz zeigt eine Biene den Weg zur Nahrung.'],
        es: ['Las abejas de la miel buscan flores para comer.', 'Una abeja lleva polen de una flor a otra.', 'Las abejas de la miel viven en grupos.', 'Una abeja puede bailar para indicar el camino al alimento.'],
      }, ['Honey bees', 'Honigbienen', 'Abejas de la miel']],
      ['Octopus', {
        en: ['An octopus is a sea animal with eight arms.', 'Suckers on its arms can grip rocks and food.', 'An octopus can slip through small gaps.', 'Many octopuses blend in by changing color.'],
        de: ['Ein Oktopus ist ein Meerestier mit acht Armen.', 'Mit Saugnäpfen hält er Felsen und Beute fest.', 'Sein weicher Körper passt durch enge Spalten.', 'Viele Oktopusse tarnen sich mit wechselnden Farben.'],
        es: ['El pulpo es un animal marino con ocho brazos.', 'Los brazos tienen ventosas para sujetar alimento.', 'El cuerpo del pulpo puede pasar por huecos estrechos.', 'Muchos pulpos cambian de color para ocultarse.'],
      }, ['Octopuses', 'Oktopusse', 'Los pulpos']],
    ],
    earth: [
      ['Volcano', {
        en: ['A volcano is an opening in the outer rock of a planet.', 'Hot rock that flows out is called lava.', 'Some eruptions send ash into the air.', 'Volcanoes can build mountains and islands.'],
        de: ['Ein Vulkan ist eine Öffnung in der festen Hülle eines Planeten.', 'Geschmolzenes Gestein an der Oberfläche heißt Lava.', 'Bei einem Ausbruch kann Asche aufsteigen.', 'Vulkane können Berge und Inseln bilden.'],
        es: ['La lava puede salir por una abertura en la roca.', 'La lava es roca fundida que sale a la superficie.', 'A veces la ceniza sale junto con la lava.', 'La lava puede formar montes e islas.'],
      }, ['Volcanoes and lava', 'Vulkane und Lava', 'La lava']],
      ['Water_cycle', {
        en: ['Water moves between oceans, land, and air.', 'Heat from the Sun helps water evaporate.', 'Tiny drops of water can form clouds.', 'Rain can flow through streams and rivers to the sea.'],
        de: ['Wasser wandert zwischen Meer, Land und Luft.', 'Durch Sonnenwärme kann Wasser verdunsten.', 'Wolken können aus kleinen Wassertropfen bestehen.', 'Regenwasser kann über Bäche und Flüsse ins Meer fließen.'],
        es: ['El agua se mueve entre el mar, la tierra y el aire.', 'El calor del Sol ayuda a evaporar el agua.', 'Las gotas pequeñas de agua pueden formar nubes.', 'La lluvia vuelve al mar por los arroyos.'],
      }, ['The water cycle', 'Der Wasserkreislauf', 'El ciclo del agua']],
      ['Glacier', {
        en: ['A glacier is a large mass of ice that moves slowly.', 'Layers of snow build up and turn into ice.', 'Glaciers can shape the valleys below them.', 'Some glaciers reach the sea and shed chunks of ice.'],
        de: ['Ein Gletscher ist eine langsam fließende Eismasse.', 'Unter dicken Schneeschichten kann Eis entstehen.', 'Gletscher können Täler formen und Steine bewegen.', 'Manche Gletscher reichen bis zum Meer.'],
        es: ['Un glaciar es una gran masa de hielo que fluye lentamente.', 'La nieve se acumula y puede formar hielo.', 'El hielo en movimiento puede dar forma a los valles.', 'Algunos glaciares llegan hasta el mar.'],
      }, ['Glaciers', 'Gletscher', 'Los glaciares']],
    ],
    science: [
      ['Rainbow', {
        en: ['A rainbow can appear when sunlight meets drops of water.', 'Water drops bend light and spread it into colors.', 'Red is on the outer edge of the main rainbow.', 'A rainbow is a circle, but the ground usually blocks part of it.'],
        de: ['Ein Regenbogen entsteht aus Licht und Wassertropfen.', 'Wassertropfen zerlegen Licht in viele Farben.', 'Beim Hauptregenbogen liegt Rot am äußeren Rand.', 'Von einem runden Regenbogen sehen wir oft nur einen Bogen.'],
        es: ['Sale un arco de colores si el Sol ilumina gotas de agua.', 'Las gotas separan la luz en muchos colores.', 'El rojo queda en el borde exterior del arco principal.', 'La forma completa de un arco de lluvia es un aro.'],
      }, ['Rainbows', 'Regenbögen', 'El arco de colores']],
      ['Magnet', {
        en: ['A magnet can pull on iron without touching it.', 'A magnet has a north pole and a south pole.', 'Two matching poles push away from each other.', 'Opposite poles pull toward each other.'],
        de: ['Ein Magnet kann Eisen aus der Ferne anziehen.', 'Ein Magnet hat einen Nordpol und einen Südpol.', 'Gleiche Pole stoßen sich ab.', 'Zwei verschiedene Pole ziehen sich an.'],
        es: ['Un magneto puede atraer hierro sin tocarlo.', 'Un magneto tiene un polo norte y un polo sur.', 'Dos polos iguales se repelen.', 'Los polos opuestos se atraen.'],
      }, ['Magnets', 'Magnete', 'Los magnetos']],
      ['Sound', {
        en: ['Sound begins when something vibrates.', 'Sound can travel through air, water, and wood.', 'Fast vibrations can make a higher note.', 'Sound needs material such as air or water to travel.'],
        de: ['Schall entsteht, wenn etwas schwingt.', 'Schall breitet sich in Luft, Wasser und Holz aus.', 'Schnellere Schwingungen können einen höheren Ton erzeugen.', 'Im leeren Weltraum kann Schall sich nicht ausbreiten.'],
        es: ['El sonido nace cuando algo vibra.', 'El sonido viaja por el aire, el agua y la madera.', 'Una cuerda que vibra muy deprisa puede dar una nota aguda.', 'El sonido necesita un material, como aire o agua, para viajar.'],
      }, ['Sound and vibrations', 'Schall und Schwingungen', 'El sonido']],
    ],
  };

  function generate(language, category, previous) {
    const options = topics[category].filter(([id]) => id !== previous);
    const [topic, translations, titles] = options[Math.floor(Math.random() * options.length)];
    const [intro, ...facts] = translations[language];
    const first = facts.splice(Math.floor(Math.random() * facts.length), 1)[0];
    const second = facts[Math.floor(Math.random() * facts.length)];
    const parts = [intro, first, second];
    return {
      topic, category, parts,
      kind: 'paragraph',
      track: categories.find(item => item.id === category).title,
      title: titles[['en', 'de', 'es'].indexOf(language)],
      text: parts.join(' '),
    };
  }
  window.typingLibrary = { drills, categories, generate };
})();
