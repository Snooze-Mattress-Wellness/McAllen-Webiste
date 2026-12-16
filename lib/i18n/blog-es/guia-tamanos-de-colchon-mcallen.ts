/* Spanish version of /blog/mattress-size-guide-mcallen (lib/blog-posts-2026-10.ts), hand-translated; own slug. Updated
   December 17, 2026 from Travis's blog SEO plan and put in the formal usted form throughout. */
import type { BlogPost } from '@/lib/blog-posts';
import { IMG } from '@/lib/blog-images';
import { slugPair } from '@/lib/blog-slugs';

export const POST_ES: BlogPost = {
  ...slugPair('sizes', 'es'),
  category: 'choosing',
  title: 'Medidas de colchón: twin, full, queen y king en pulgadas y cm',
  metaTitle: '¿Cuánto mide un colchón full, queen y king? Medidas',
  metaDescription: 'Un colchón full mide 54 x 75 pulgadas (137 x 191 cm). Vea la tabla de medidas twin, full, queen y king y qué tamaño cabe en su recámara en McAllen.',
  keywords: ['cuánto mide un colchón full', 'medidas de colchón', 'medidas de colchón queen', 'medidas de colchón king', 'es más grande full o king', 'guía de tamaños de colchón', 'colchón queen McAllen', 'colchón king McAllen', 'colchón full McAllen', 'colchón para cuarto de visitas'],
  datePublished: '2026-10-27',
  dateModified: '2026-12-17',
  dateDisplay: '27 de octubre de 2026',
  readTime: '7 min de lectura',
  featured: { ...IMG.specialists, alt: 'Sleep Coach ayudando a una pareja a comparar colchones en la sala de exhibición de Snooze Mattress' },
  excerpt: '¿Qué tamaño de colchón necesita en realidad? Depende de quién va a dormir en la cama, cómo duerme y cuánto piso está dispuesto a sacrificar.',
  lead: {
    table: {
      caption: 'Tabla de medidas de colchón',
      compact: true,
      head: ['Tamaño', 'Pulgadas', 'Centímetros'],
      rows: [
        ['Twin', '38 x 75', '97 x 191'],
        ['Twin XL', '38 x 80', '97 x 203'],
        ['Full', '54 x 75', '137 x 191'],
        ['Queen', '60 x 80', '152 x 203'],
        ['King', '76 x 80', '193 x 203'],
        ['Cal king', '72 x 84', '183 x 213'],
      ],
    },
  },
  sections: [
    {
      paragraphs: [
        '¿Qué tamaño de colchón necesita en realidad? Escuchamos esa pregunta una y otra vez en nuestra sala de exhibición en McAllen.',
        'La respuesta honesta depende de tres cosas: quién va a dormir en la cama, cómo duerme y cuánto piso está dispuesto a sacrificar. Aquí están los números reales, más lo que hemos aprendido ayudando a familias del Valle a encontrar su ajuste en nuestra tienda de North 10th Street.',
      ],
    },
    {
      heading: 'Full vs. queen: ¿cuál es la diferencia?',
      paragraphs: [
        'Un queen mide 60 x 80 pulgadas; un full mide 54 x 75. El queen es 6 pulgadas más ancho y 5 pulgadas más largo, lo que les da a dos adultos 30 pulgadas a cada uno en lugar de 27, y les da a las personas altas espacio para los pies.',
        'Compare los [colchones queen](/es/queen-mattresses) y los [colchones full y twin](/es/full-twin-mattresses) que manejamos en McAllen.',
      ],
    },
    {
      heading: 'Full vs. king: ¿es más grande full o king?',
      paragraphs: [
        'El king es más grande. Un king mide 76 x 80 pulgadas (193 x 203 cm) y un full mide 54 x 75 (137 x 191 cm), así que el king es 22 pulgadas más ancho y 5 pulgadas más largo. Dos adultos tienen 38 pulgadas cada uno en un king y 27 en un full. Un full le queda a un adulto, a un adolescente o a un cuarto de visitas pequeño; un king les queda a las parejas que quieren espacio y cabe mejor en una recámara de unos 12 x 12 pies. Vea nuestros [colchones king](/es/king-mattresses).',
      ],
    },
    {
      heading: '¿Cuáles son los tamaños estándar de colchón?',
      paragraphs: [
        'Los tamaños estándar de colchón en Estados Unidos son twin (38 x 75 pulgadas), twin XL (38 x 80), full (54 x 75), queen (60 x 80), king (76 x 80) y California king (72 x 84). Las medidas exactas pueden variar alrededor de una pulgada entre marcas. Un queen es el punto de partida habitual para las parejas, y un king le da a cada persona el mayor espacio.',
      ],
      table: {
        caption: 'Tamaños estándar de colchón en Estados Unidos',
        head: ['Tamaño', 'Medidas (pulgadas)', 'Ancho por persona (2 personas)', 'Recámara mínima sugerida', 'Ideal para'],
        rows: [
          ['Twin', '38 x 75', 'n/a', '7 x 10 pies', 'Niños, literas, sofás cama'],
          ['Twin XL', '38 x 80', 'n/a', '8 x 10 pies', 'Adolescentes altos, dormitorios universitarios, split king'],
          ['Full', '54 x 75', '27 pulg.', 'Aprox. 9.5 x 10.5 pies', 'Un adulto, adolescentes, cuartos de visitas pequeños'],
          ['Queen', '60 x 80', '30 pulg.', '10 x 10 pies', 'La mayoría de las parejas, recámaras principales y de visitas'],
          ['King', '76 x 80', '38 pulg.', '12 x 12 pies', 'Parejas que quieren espacio, niños y mascotas que se suben'],
          ['California king', '72 x 84', '36 pulg.', '12 x 12 pies', 'Personas altas'],
        ],
        note: 'Los tamaños de recámara son guías generales que dejan espacio para caminar alrededor de la cama. Mida su propia recámara antes de comprar.',
      },
      image: { src: '/blog/mcallen/mattress-size-chart.webp', width: 1080, height: 1350, alt: 'Tabla de medidas de colchón en pulgadas (en inglés): twin 38 x 75, twin XL 38 x 80, full 54 x 75, queen 60 x 80, king 76 x 80, California king 72 x 84', download: '/blog/mcallen/mattress-size-chart.jpg' },
    },
    {
      heading: '¿Un queen es suficiente para dos adultos?',
      paragraphs: [
        'Para la mayoría de las parejas sí, pero queda justo. Un queen mide 60 pulgadas de ancho, así que a cada persona le tocan 30 pulgadas. Eso es apenas un poco más ancho que un colchón de cuna. Si alguno de los dos se despatarra, duerme con calor o se despierta cada vez que el otro se voltea, esas 30 pulgadas empiezan a sentirse pequeñas.',
        'Ese segundo punto se repite mucho en McAllen. Dos personas en un queen comparten mucho calor corporal, y nuestras noches siguen cálidas hasta bien entrado el otoño. Dormir con calor es una de las quejas más comunes que nos traen las parejas. Unas pulgadas más de distancia entre los dos es una de las formas más simples de reducir el calor compartido. La otra es el colchón mismo, porque algunos materiales retienen más calor que otros, y eso es algo que un Sleep Coach le puede explicar.',
        'Aquí tiene una prueba rápida que puede hacer en cualquier cama en casa. Acuéstense los dos boca arriba con las manos detrás de la cabeza. Si sus codos se tocan, o uno de los dos ya está cerca de la orilla, vale la pena considerar un king.',
      ],
      image: { ...IMG.coaches, alt: 'Los Sleep Coaches de Snooze Mattress Pablo Munguia y George Torres junto a la pantalla de Dream Mapping en la tienda de McAllen', caption: 'Nuestros Sleep Coaches de McAllen ayudan a las parejas a resolver tamaño y soporte en una sola visita.' },
    },
    {
      heading: '¿Qué tanto más grande es un king que un queen?',
      paragraphs: [
        'Un king es 16 pulgadas más ancho que un queen (76 contra 60 pulgadas) y tiene el mismo largo de 80 pulgadas. Eso da 38 pulgadas por persona, el mismo ancho que un twin. De hecho, un king es básicamente dos twin XL uno junto al otro. Calcule una recámara de unos 12 x 12 pies para que quepa cómodamente.',
        'Un king tiene sentido si los niños o el perro terminan en su cama los sábados por la mañana, si usted y su pareja tienen horarios distintos o si uno de los dos es inquieto al dormir. También abre la puerta a un split king, que son dos colchones twin XL sobre dos [bases ajustables](/es/adjustable-mattress-bases). Cada lado sube y baja por su cuenta, y cada persona puede elegir la sensación que le va a su cuerpo.',
      ],
      image: { ...IMG.bedroom, alt: 'Bases ajustables de colchón en dos recámaras, incluida una configuración split king', caption: 'Un split king son dos colchones twin XL sobre dos bases ajustables.' },
    },
    {
      heading: 'King vs. California king: ¿cuál queda mejor?',
      paragraphs: [
        'Un California king es 4 pulgadas más largo que un king estándar (84 contra 80 pulgadas) y 4 pulgadas más angosto (72 contra 76). Está hecho para personas altas a quienes se les salen los pies de una cama normal. Si nadie en su casa mide más de unos 6 pies, un king estándar le da un poco más de superficie total para dormir y más opciones de sábanas.',
        'Algo que la gente olvida: las sábanas de king y de California king no son intercambiables. Si cambia de tamaño, considere el gasto de [sábanas](/es/premium-sheets) nuevas y un protector de colchón nuevo.',
      ],
    },
    {
      heading: '¿Cuánto mide una cama full y para quién es?',
      paragraphs: [
        'Una cama full, también llamada matrimonial o doble, mide 54 pulgadas de ancho y 75 de largo, el mismo largo que un twin. Eso es 5 pulgadas menos que un queen, así que cualquier persona de más de 5\'10" puede sentir los pies cerca de la orilla. Un full funciona mejor para un adulto, un adolescente o un cuarto de visitas pequeño que normalmente recibe a una sola persona.',
        'Dos adultos pueden compartir un full, pero a cada uno le tocan unas 27 pulgadas. Está bien para una visita de fin de semana. Noche tras noche, a la mayoría de las parejas les queda apretado.',
      ],
    },
    {
      heading: '¿Qué tamaño de colchón funciona para un cuarto de visitas o un hogar multigeneracional?',
      paragraphs: [
        'Si su cuarto de visitas recibe parejas y mide al menos 10 x 10 pies, un queen es la opción más segura. Si es más pequeño, o normalmente recibe a una sola persona, un full deja más espacio libre. Y si un padre, madre o abuelo vive con usted de tiempo completo, trate su cama como una cama principal, no como una de visitas.',
        'Esa última situación es común aquí. El 26% de los hispanos en Estados Unidos vivía en hogares multigeneracionales en 2021 (Pew Research Center, informe de 2022). En muchos hogares del Valle, el "cuarto de visitas" es en realidad el cuarto de la abuela. Cuando ese es el caso, piense en más que el tamaño. La altura del colchón importa para entrar y salir de la cama con facilidad, y una base ajustable puede hacer más sencillo incorporarse para leer o ver la tele.',
        '¿Se está instalando para la temporada? Si es Winter Texan y está amueblando un park model o un RV, mida antes de comprar.',
      ],
    },
    {
      heading: '¿Cómo sabe qué le queda a su cuerpo, y no solo a su recámara?',
      paragraphs: [
        'El tamaño es la mitad de la decisión. La otra mitad es el soporte: cómo sostiene el colchón sus hombros, sus caderas y la parte baja de su espalda en la posición en la que realmente duerme. Dos colchones pueden ser del mismo tamaño y sentirse completamente distintos para alguien que duerme de lado y alguien que duerme boca arriba.',
        `Por eso cada ajuste en Snooze Mattress en McAllen empieza con Dream Mapping, nuestra tecnología de mapeo de presión. Usa miles de sensores para mostrar dónde necesita soporte su cuerpo, y tarda solo unos minutos. Las parejas también se pueden mapear, para que cada uno vea lo que su cuerpo necesita antes de elegir la cama que van a compartir. Si le da curiosidad la ciencia, aquí explicamos [cómo funciona Dream Mapping](/es/blog/${slugPair('dreamMapping', 'es').slug}).`,
        'Encontrará opciones en queen, king y California king entre los [colchones que manejamos en McAllen](/es/mattresses), desde Tempur-Pedic y Stearns & Foster hasta Beautyrest y Sealy.',
      ],
    },
  ],
  faqs: [
    { question: '¿Pueden dormir dos adultos en una cama full?', answer: 'Sí, pero a cada persona le tocan unas 27 pulgadas de ancho, menos que un twin. Funciona para visitas cortas. Para dormir todos los días, la mayoría de las parejas están más cómodas en un queen o un king.' },
    { question: '¿Qué es un split king?', answer: 'Un split king son dos colchones twin XL (de 38 x 80 pulgadas cada uno) colocados uno junto al otro para formar un king de 76 x 80. Normalmente se combina con dos bases ajustables, para que cada persona elija su propia posición y la sensación de su colchón.' },
    { question: '¿Cabe un colchón king en una recámara de 12 x 12?', answer: 'Normalmente sí. Un king de 76 pulgadas de ancho en una recámara de 144 pulgadas de ancho deja unas 34 pulgadas de cada lado, suficiente para caminar y para burós pequeños. Mida también las puertas y los pasillos, para saber que el colchón puede entrar al cuarto.' },
    { question: '¿Cómo mido mi recámara para un colchón nuevo?', answer: 'Mida de pared a pared en ambas direcciones y luego reste el espacio de los burós y las cómodas. Trate de dejar entre 24 y 30 pulgadas para caminar a los lados y al pie de la cama. Anote las medidas y tráigalas cuando venga a comprar.' },
    { question: '¿Necesito sábanas nuevas si subo de tamaño?', answer: 'Sí. Las sábanas, los protectores de colchón y los edredones vienen a la medida del colchón, así que pasar de queen a king (o de king a California king) significa ropa de cama nueva. Revise también la profundidad de bolsillo de las sábanas de cajón, porque muchos colchones nuevos son más gruesos que los anteriores.' },
    { question: '¿Un California king es más grande que un king?', answer: 'No en total. Un California king es 4 pulgadas más largo pero 4 pulgadas más angosto que un king estándar, así que tiene un poco menos de superficie. Es la mejor opción para personas altas; un king estándar es mejor para parejas que quieren más ancho.' },
  ],
  visit: {
    heading: 'Encuentre su ajuste en McAllen',
    lines: [
      'No todos los colchones le quedan a todos los cuerpos, y no todos los tamaños le quedan a todas las recámaras. Traiga las medidas de su cuarto, traiga a quien comparte la cama con usted y deje que un Sleep Coach le ayude a resolver tamaño y soporte en una sola visita. Sin presión, solo mejor sueño.',
      'Snooze Mattress en McAllen',
      '7913 North 10th Street, Suite 130, McAllen, TX 78504',
      '[(956) 586-5646](tel:+19565865646)',
      'Lunes a sábado, de 10 AM a 7 PM · Domingo, de 12 a 6 PM',
      '[Reserve su cita de Dream Mapping](/es/booking) o pase a vernos hoy. Encuentre su ajuste hoy mismo.',
    ],
  },
  sources: [
    { label: 'Medidas de colchón y guías de recámara: tabla de tamaños de colchón de Amerisleep', href: 'https://amerisleep.com/blog/mattress-sizes-and-dimensions-chart/' },
    { label: 'Cifras de hogares multigeneracionales: Pew Research Center, Financial Issues Top the List of Reasons U.S. Adults Live in Multigenerational Homes (2022)', href: 'https://www.pewresearch.org/wp-content/uploads/sites/20/2022/03/PSDT_03.24.22_multigenerationalhouseholds.report.pdf' },
  ],
};
