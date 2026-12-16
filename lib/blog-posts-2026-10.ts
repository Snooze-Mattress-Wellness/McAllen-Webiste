/*
 * The two blog posts published October 27, 2026 from the agency's drafts ("McAllen Blog – Memory Foam vs Hybrid –
 * 2026-10-27" and "McAllen Blog – Full, Queen or King: Mattress Size Guide – 2026-10-20"). The article text is the
 * drafts' copy verbatim; the only omissions are the two "[PLACEHOLDER – get quote from store]" Sleep Coach boxes the
 * drafts marked as needing a human, which can be added later together with McAllen-store photos (the drafts' Drive
 * photos are from another store, so the posts use the site's own McAllen images). Inline links are the drafts' own.
 * Spanish versions (different slugs, hand-translated) live in lib/i18n/blog-es/.
 * Updated December 17, 2026 from Travis's blog SEO plan (Nov 10): exact titles, metas and H1s, the answer or size chart
 * under the H1, the new sections, the source fixes; the November hooks and the King for Queen offer (not in the Offer
 * Calendar feed) are out.
 */
import type { BlogPost } from './blog-posts';
import { IMG } from './blog-images';
import { blogPath, slugPair } from './blog-slugs';

export const MEMORY_FOAM_POST: BlogPost = {
  ...slugPair('hybrid', 'en'),
  category: 'choosing',
  title: 'Memory Foam or Hybrid? How to Pick a Mattress for Hot McAllen Nights',
  metaTitle: 'Are Hybrid Mattresses Cooler Than Memory Foam? | McAllen',
  metaDescription: 'Hybrids tend to sleep cooler than all-foam beds. See how each handles McAllen heat, couples and back support, then try both with a free Dream Mapping fit.',
  keywords: ['are hybrid mattresses cooler than memory foam', 'memory foam vs hybrid mattress', 'memory foam mattress McAllen', 'foam mattress McAllen', 'does memory foam sleep hot', 'hybrid mattress for hot sleepers', 'how long does a memory foam mattress last', 'memory foam or hybrid for couples'],
  datePublished: '2026-10-27',
  dateModified: '2026-12-17',
  dateDisplay: 'October 27, 2026',
  readTime: '6 min read',
  featured: { ...IMG.station, alt: 'Sleep Coach reviewing a Dream Mapping pressure map on screen while a customer lies on a mattress' },
  excerpt: "The thermostat in your McAllen bedroom reads 78, the ceiling fan is on high, and you've already flipped your pillow to the cool side twice before midnight.",
  lead: { answer: "Quick answer: a hybrid usually sleeps cooler than an all-foam mattress. Its coil layer lets air move through the bed, while dense memory foam holds more body heat. If you run hot in McAllen's long, humid summers, start with a hybrid or a cooling foam, then get fitted. Support for your body matters as much as temperature." },
  sections: [
    {
      paragraphs: [
        "The thermostat in your McAllen bedroom reads 78, the ceiling fan is on high, and you've already flipped your pillow to the cool side twice before midnight. If that sounds familiar, the bed you're lying on may be part of the problem. And the question we hear more than almost any other is a simple one: memory foam or hybrid?",
        'Shoppers walk into our showroom on North 10th Street with strong opinions on both. One person loved the hug of a memory foam bed in a store years ago, then remembers how warm it slept by August. Another wants a hybrid because "springs sleep cooler," but shares a bed with a partner who wakes up every time they roll over. Both instincts are partly right. If you already know you sleep hot, start with our [cooling mattresses in McAllen](/cooling-mattresses). Otherwise, here\'s how the two really compare.',
      ],
    },
    {
      heading: 'What is the difference between a memory foam and a hybrid mattress?',
      paragraphs: [
        'A memory foam mattress is built entirely from foam: a dense support foam on the bottom and softer memory foam on top that slowly molds to your body. A hybrid puts a foam comfort layer over a core of individually wrapped coils. Those coils add bounce, firmer edges and open space for air to move.',
        "The difference is easiest to feel. On memory foam, you sink in a little and the bed shapes itself around your hips and shoulders. On a hybrid, you feel more like you're resting on the mattress, with a slight spring when you shift positions. Neither feeling is better. It's a preference, and it changes with your body, the way you sleep and who's sharing the bed.",
        'The lines blur, too. Many foam beds now use gel or cooling covers, and many hybrids have a thick memory foam top, so the label tells you less than how the bed actually supports you. Browse the foam options on our [memory foam mattresses](/memory-foam-mattresses) page.',
      ],
      table: {
        caption: 'Memory foam vs. hybrid at a glance',
        compact: true,
        head: ['Compare', 'Memory foam', 'Hybrid'],
        rows: [
          ['Feel', 'You sink in a little; it shapes around hips and shoulders', 'You rest on the mattress, with a slight spring'],
          ['Heat', 'Tends to hold body heat', 'Generally runs cooler; air moves through the coils'],
          ['Motion isolation', 'Stronger: the foam absorbs movement', 'Close behind with individually wrapped coils'],
          ['Edge support', 'Soft foam can give way at the side', 'Firmer edges'],
          ['Bounce', 'Less', 'More, from the coils'],
          ['Lifespan', 'About 6 to 7 years (Sleep Foundation)', 'About 6.5 to 7.5 years (Sleep Foundation)'],
          ['Best for', 'Couples who want less motion transfer', 'Warm sleepers, guest rooms and beds many people use'],
        ],
      },
    },
    {
      heading: 'Does memory foam sleep hotter than a hybrid?',
      paragraphs: [
        "Usually, yes. Traditional memory foam is dense and less breathable than other materials, and because it contours closely around you, it tends to absorb and hold body heat. A hybrid's coil core leaves room for air to circulate, so it generally runs cooler. Gel-infused foams, copper and cooling covers narrow the gap, but the core design still matters.",
        'That matters more here than it does in Denver or Chicago. [NOAA climate normals](https://www.climate-zone.com/climate/us/brownsville) for nearby Harlingen put the average November high at 80°F, and average humidity in the Valley sits in the low to mid 70s for most of the winter. Sticky air makes a warm bed feel warmer. Meanwhile, the Sleep Foundation suggests [a bedroom around 65°F](https://www.sleepfoundation.org/bedroom-environment/best-temperature-for-sleep) for most adults. Few of us in Edinburg, Pharr or Mission keep the AC that low, especially with a summer electric bill still fresh in memory.',
        "So if you run hot, a hybrid is a reasonable place to start. If you love the feel of memory foam, it doesn't have to be off the table. Look for foams built with cooling materials, pair them with breathable cotton or linen sheets, and skip the thick quilted mattress pad. Our [cooling mattresses](/cooling-mattresses) page lists the models on our floor that are built for warm sleepers.",
      ],
    },
    {
      heading: 'What makes a mattress sleep cool in South Texas?',
      paragraphs: [
        'Start with the core. Coils leave open space for air to move through the bed, which is why a hybrid has a head start on warm, humid nights.',
        'Then look at the foam and the cover. Gel-infused and copper foams narrow the gap with a coil bed. Copper by Spring Air, for example, pairs a copper-infused cooling cover with copper-infused memory foam over coils.',
        'What goes on top counts too. Skip the thick quilted pad, and choose breathable [sheets](/premium-sheets) and a breathable, washable [mattress protector](/mattress-protectors).',
      ],
    },
    {
      heading: 'Which is better for back pain and side sleepers?',
      paragraphs: [
        'Neither type wins for everyone. A mattress can help with back comfort when it keeps your spine in a neutral line, and that depends on your body shape, weight and sleep position far more than on whether the bed has coils. Side sleepers usually need extra cushion at the shoulder and hip, which a soft memory foam or a hybrid with a generous comfort layer can both provide.',
        'Two people can lie on the same "medium" bed and get completely different results. A heavier back sleeper may sink too far into soft foam, while a petite side sleeper may feel a firm hybrid push back at the shoulder.',
        `That's why we start every fitting with Dream Mapping, our pressure mapping technology. It uses thousands of sensors to show where your body is carrying pressure and where it needs more support, then gives you a Sleep Score so you can compare beds with real data instead of a five-minute feel test. If you want to see how it works, read [how Dream Mapping works](${blogPath('dreamMapping', 'en')}) or visit our [Dream Mapping](/dream-mapping) page. And don't forget your pillow: it can account for up to 30% of your support while you sleep.`,
      ],
      image: { ...IMG.sleeper, alt: 'Woman sleeping on her side on a mattress cutaway that shows the coil support layer beneath the comfort layers', caption: 'Side sleepers need cushion at the shoulder and hip; a pressure map shows whether a bed delivers it.' },
    },
    {
      heading: 'Is memory foam or a hybrid better for couples and multigenerational homes?',
      paragraphs: [
        "For couples, memory foam is the stronger choice for motion isolation, because the foam absorbs movement instead of passing it across the bed. Hybrids with individually wrapped coils come close, though. For homes where grandparents, kids and guests all use the same bed, a hybrid's firmer edge makes it easier to sit, stand and get in and out.",
        "In plenty of Valley homes, the guest room isn't really a guest room. It's where a grandparent stays for months, where cousins crash after a quinceañera, or where family from Monterrey sleeps over the holidays. That bed has to work for a lot of different bodies. Edge support is easy to overlook until someone who needs a steady place to push up from tries to get out of a soft foam bed that gives way at the side.",
        `If one of you sleeps hot and the other is always cold, say so at your fitting. A Sleep Coach can map you both and show how each bed handles your pressure points. And if you are still deciding [which size fits two](${blogPath('sizes', 'en')}), start with our size chart.`,
      ],
      image: { ...IMG.mappingVisit, alt: 'Couple being fitted at the Dream Mapping station in McAllen', caption: 'Couples are mapped individually, so each of you sees what your body needs.' },
    },
    {
      heading: 'How long does each type last in a hot, humid climate?',
      paragraphs: [
        'The Sleep Foundation [estimates](https://www.sleepfoundation.org/mattress-information/how-long-should-a-mattress-last) that foam mattresses last about 6 to 7 years and hybrids about 6.5 to 7.5 years, with higher-density foams and better coils lasting longer. Most mattresses begin to lose support after 7–10 years, even when they still feel comfortable. Quality of materials matters more than the category.',
        'In a humid climate, a breathable, washable mattress protector is cheap insurance against sweat and spills, and rotating the mattress every few months helps either type wear more evenly.',
      ],
    },
    {
      heading: 'What should Winter Texans and holiday hosts look for?',
      paragraphs: [
        "For a bed that's used part of the year or by a rotation of visitors, a medium-feel hybrid is often the most forgiving choice: cooler on warm nights, easier to get in and out of, and comfortable for a wide range of sleepers. If the main sleeper has one clear need, like pressure relief at the hip, fit the bed to that person first.",
        "Winter Texans typically settle into the Valley from about October through March, and [local reporting](https://www.krgv.com/news/winter-texans-begin-relocation-to-rgv) has put their numbers at around 100,000 a season. If you're one of them, your RV park or winter home may have come with whatever mattress the last owner left behind. Five months is a long time to sleep on a guess. The same goes for a guest bed your family uses for long visits.",
      ],
    },
    {
      heading: 'How do I choose without guessing?',
      paragraphs: [
        "Try both types back to back, in your real sleep position, for longer than a minute, and see what your pressure map says. Bring your partner and your own pillow, wear comfortable clothes, and tell your Sleep Coach how warm you sleep and how often you wake up. That's the Snooze Way: you leave knowing which bed fits your body, not just which one felt nice.",
        "The visit is quick, there's no pressure to buy that day, and major brands are backed by our 365-Night Sleep Guarantee. If back comfort is your main concern, our [mattresses for back pain](/mattresses-for-back-pain) page is a good place to start before you come in. Shopping from out of town? See our notes for [Edinburg](/mattress-store-edinburg), [Mission](/mattress-store-mission) and [Pharr](/mattress-store-pharr) shoppers.",
      ],
    },
  ],
  faqs: [
    { question: 'Do hybrid mattresses sleep cooler than memory foam?', answer: "Generally, yes. The coil core in a hybrid lets air move through the mattress, while traditional memory foam is denser and tends to hold body heat. Memory foam made with gel, copper or other cooling materials can close much of that gap, so it's worth trying both before you decide." },
    { question: 'Is memory foam a good choice for hot sleepers in South Texas?', answer: 'It can be, if you choose a foam built for cooling and pair it with breathable sheets. If you regularly wake up sweating, start by trying hybrids and cooling foam models side by side. Your Dream Mapping results and how warm you sleep should both guide the choice.' },
    { question: 'Which lasts longer, memory foam or a hybrid?', answer: "They're close. The Sleep Foundation estimates about 6 to 7 years for foam and 6.5 to 7.5 years for hybrids, with quality materials lasting longer. Density of the foam and quality of the coils matter more than the category, and a protector helps either type last." },
    { question: 'Is memory foam or a hybrid better for couples?', answer: 'Memory foam usually does a better job of absorbing motion, so a restless partner is less likely to wake you. Hybrids with individually wrapped coils isolate motion well too, and they add firmer edges and a cooler feel. Couples with different needs can be mapped together to compare.' },
    { question: 'Do hybrid mattresses sleep hot?', answer: 'Usually not as hot as an all-foam mattress, because air can move through the coil layer. A hybrid with a thick memory foam top can still hold some heat, so look at the foam and the cover as well as the coils.' },
    { question: 'My partner sleeps hot and I sleep cold. Which type works for both?', answer: 'A hybrid is a reasonable place to start, since it generally runs cooler for the hot sleeper. If you want different feels as well, a split king lets each of you choose your own mattress. Tell your Sleep Coach how each of you sleeps, and you can both be mapped.' },
    { question: 'Can I try both types in McAllen before I buy?', answer: 'Yes. Our McAllen showroom has memory foam and hybrid mattresses on the floor, and a Sleep Coach can run Dream Mapping on each so you can compare your pressure points and Sleep Score side by side before you decide.' },
  ],
  visit: {
    heading: 'Visit Snooze Mattress in McAllen',
    lines: [
      'Snooze mattress + wellness',
      '7913 North 10th Street, Suite 130, McAllen, TX 78504',
      '[(956) 586-5646](tel:+19565865646)',
      'Monday to Saturday 10 a.m. to 7 p.m., Sunday noon to 6 p.m.',
      'Stop guessing between foam and coils. [Book your Dream Mapping visit](/booking) and find the mattress that fits your body and the way you sleep.',
    ],
    fine: 'The 365-Night Sleep Guarantee applies to major brands; see store for details. This article is general information, not medical advice. If you have ongoing pain, talk with your doctor.',
  },
  sources: [
    { label: 'Sleep Foundation, "Best Temperature for Sleep"', href: 'https://www.sleepfoundation.org/bedroom-environment/best-temperature-for-sleep' },
    { label: 'Sleep Foundation, "How to Make a Memory Foam Mattress Sleep Cooler"', href: 'https://www.sleepfoundation.org/mattress-information/how-to-make-a-memory-foam-mattress-sleep-cooler' },
    { label: 'Sleep Foundation, "What Is a Hybrid Mattress?"', href: 'https://www.sleepfoundation.org/mattress-information/what-is-a-hybrid-mattress' },
    { label: 'Sleep Foundation, "How Long Should a Mattress Last?"', href: 'https://www.sleepfoundation.org/mattress-information/how-long-should-a-mattress-last' },
    { label: 'Climate-Zone, Brownsville/Rio Grande Valley climate (NOAA 1991–2020 normals, Harlingen station; humidity modelled from NASA POWER)', href: 'https://www.climate-zone.com/climate/us/brownsville' },
    { label: 'KRGV, "Winter Texans begin relocation to RGV"', href: 'https://www.krgv.com/news/winter-texans-begin-relocation-to-rgv' },
  ],
};

export const SIZE_GUIDE_POST: BlogPost = {
  ...slugPair('sizes', 'en'),
  category: 'choosing',
  title: 'Full vs. Queen vs. King: Mattress Size Chart for Your McAllen Home',
  metaTitle: 'Full vs Queen vs King Mattress Size Chart | McAllen, TX',
  metaDescription: 'A queen is 60" x 80", a full 54" x 75", a king 76" x 80". See the size chart, room sizes and what fits couples and holiday guests in McAllen.',
  keywords: ['mattress size chart', 'full vs queen mattress', 'full vs king', 'mattress size guide', 'queen mattress McAllen', 'king size mattress McAllen', 'full size mattress McAllen', 'queen vs king mattress', 'how long is a full bed', 'king vs California king', 'mattress for guest room'],
  datePublished: '2026-10-27',
  dateModified: '2026-12-17',
  dateDisplay: 'October 27, 2026',
  readTime: '7 min read',
  featured: { ...IMG.specialists, alt: 'Sleep Coach helping a couple compare mattresses in the Snooze Mattress showroom' },
  excerpt: 'What size mattress do you actually need? It depends on who is sleeping in the bed, how they sleep, and how much floor you are willing to give up.',
  lead: {
    table: {
      caption: 'Mattress size chart',
      compact: true,
      head: ['Size', 'Inches', 'Centimeters'],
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
        'What size mattress do you actually need? We hear that question over and over in our McAllen showroom.',
        "The honest answer depends on three things: who's sleeping in the bed, how they sleep, and how much floor you're willing to give up. Here are the real numbers, plus what we've learned helping Valley families get fitted at our store on North 10th Street.",
      ],
    },
    {
      heading: "Full vs. queen: what's the difference?",
      paragraphs: [
        'A queen is 60 x 80 inches; a full is 54 x 75. The queen is 6 inches wider and 5 inches longer, which gives two adults 30 inches each instead of 27, and gives taller sleepers room for their feet.',
        'Compare the [queen mattresses](/queen-mattresses) and the [full and twin mattresses](/full-twin-mattresses) we carry in McAllen.',
      ],
    },
    {
      heading: 'Full vs. king',
      paragraphs: [
        'A king is 76 x 80 inches and a full is 54 x 75, so a king is 22 inches wider and 5 inches longer. Two adults get 38 inches each on a king and 27 on a full. A full suits one adult, a teen or a small guest room; a king suits couples who want space and fits best in a room around 12 x 12 feet. See our [king mattresses](/king-mattresses).',
      ],
    },
    {
      heading: 'What are the standard mattress sizes?',
      paragraphs: [
        'Standard U.S. mattress sizes are twin (38 x 75 inches), twin XL (38 x 80), full (54 x 75), queen (60 x 80), king (76 x 80) and California king (72 x 84). Exact measurements can vary by about an inch between brands. A queen is the usual starting point for couples, and a king gives each sleeper the most room.',
      ],
      table: {
        caption: 'Standard U.S. mattress sizes',
        head: ['Size', 'Dimensions (inches)', 'Width per person (2 sleepers)', 'Suggested minimum room', 'Usually best for'],
        rows: [
          ['Twin', '38 x 75', 'n/a', '7 x 10 ft', 'Kids, bunk beds, daybeds'],
          ['Twin XL', '38 x 80', 'n/a', '8 x 10 ft', 'Tall teens, college dorms, split king setups'],
          ['Full', '54 x 75', '27 in', 'About 9.5 x 10.5 ft', 'One adult, teens, small guest rooms'],
          ['Queen', '60 x 80', '30 in', '10 x 10 ft', 'Most couples, primary and guest rooms'],
          ['King', '76 x 80', '38 in', '12 x 12 ft', 'Couples who want space, kids and pets who climb in'],
          ['California king', '72 x 84', '36 in', '12 x 12 ft', 'Tall sleepers'],
        ],
        note: 'Room sizes are general guidelines that leave walking space around the bed. Measure your own room before you shop.',
      },
      image: { src: '/blog/mcallen/mattress-size-chart.webp', width: 1080, height: 1350, alt: 'Mattress size chart in inches: twin 38 x 75, twin XL 38 x 80, full 54 x 75, queen 60 x 80, king 76 x 80, California king 72 x 84', download: '/blog/mcallen/mattress-size-chart.jpg' },
    },
    {
      heading: 'Is a queen big enough for two adults?',
      paragraphs: [
        "For most couples, yes, but it's snug. A queen is 60 inches wide, so each person gets 30 inches. That's only a little wider than a crib mattress. If either of you sprawls, sleeps hot, or wakes up every time the other one rolls over, those 30 inches start to feel small.",
        "That second point comes up a lot in McAllen. Two people on a queen share a lot of body heat, and our nights stay warm well into the fall. Sleeping hot is one of the most common complaints couples bring to us. A few extra inches between you is one of the simplest ways to cut down on shared warmth. The other is the mattress itself, since some materials hold heat more than others, and that's something a Sleep Coach can walk you through.",
        "Here's a quick test you can do on any bed at home. Both of you lie on your backs with your hands behind your heads. If your elbows touch, or one of you is already near the edge, it's worth looking at a king.",
      ],
      image: { ...IMG.coaches, alt: 'Snooze Mattress Sleep Coaches Pablo Munguia and George Torres beside the Dream Mapping display in the McAllen store', caption: 'Our McAllen Sleep Coaches help couples sort out size and support in one visit.' },
    },
    {
      heading: 'How much bigger is a king than a queen?',
      paragraphs: [
        'A king is 16 inches wider than a queen (76 vs. 60 inches) and the same 80 inches long. That works out to 38 inches per person, the same width as a twin. In fact, a king is basically two twin XLs side by side. Plan on a room around 12 x 12 feet to fit one comfortably.',
        "A king makes sense if the kids or the dog end up in your bed on Saturday mornings, if you and your partner keep different hours, or if one of you is a restless sleeper. It also opens up a split king, which is two twin XL mattresses on two [adjustable bases](/adjustable-mattress-bases). Each side can raise and lower on its own, and each person can pick the feel that's right for their body.",
      ],
      image: { ...IMG.bedroom, alt: 'Adjustable mattress bases in two bedroom settings, including a split king setup', caption: 'A split king is two twin XL mattresses on two adjustable bases.' },
    },
    {
      heading: 'King vs. California king: which one fits better?',
      paragraphs: [
        "A California king is 4 inches longer than a standard king (84 vs. 80 inches) and 4 inches narrower (72 vs. 76). It's made for tall sleepers whose feet hang off the end of a regular bed. If nobody in your house is over about 6 feet, a standard king gives you a little more total sleeping surface and wider sheet choices.",
        "One thing people forget: king and California king sheets aren't interchangeable. If you switch, budget for new [sheets](/premium-sheets) and a new mattress protector.",
      ],
    },
    {
      heading: 'How long is a full bed, and who is it for?',
      paragraphs: [
        'A full bed, also called a double, is 54 inches wide and 75 inches long, the same length as a twin. That\'s 5 inches shorter than a queen, so anyone taller than about 5\'10" may find their feet near the edge. A full works best for one adult, a teenager, or a small guest room that usually hosts one person.',
        "Two adults can share a full, but they'll each get about 27 inches. That's fine for a weekend visit. Night after night, most couples find it tight.",
      ],
    },
    {
      heading: 'What size mattress works for a guest room or a multigenerational home?',
      paragraphs: [
        "If your guest room hosts couples and is at least 10 x 10 feet, a queen is the safest choice. If it's smaller, or usually hosts one person, a full leaves more floor space. And if a parent or grandparent lives with you full time, treat their bed like a primary bed, not a guest bed.",
        'That last situation is common here. 26% of Hispanic Americans lived in multigenerational homes in 2021 (Pew Research Center, 2022 report). In a lot of Valley homes, the "guest room" is really abuela\'s room. When that\'s the case, think about more than size. Mattress height matters for getting in and out of bed easily, and an adjustable base can make it simpler to sit up to read or watch TV.',
        'Setting up for the season? If you\'re a Winter Texan furnishing a park model or RV, measure before you shop.',
      ],
    },
    {
      heading: 'How do you know what fits your body, not just your room?',
      paragraphs: [
        'Size is half the decision. The other half is support: how the mattress holds your shoulders, hips and lower back in the position you actually sleep in. Two mattresses can be the same size and feel completely different to a side sleeper and a back sleeper.',
        `That's why every fitting at Snooze Mattress in McAllen starts with Dream Mapping, our pressure mapping technology. It uses thousands of sensors to show where your body needs support, and it takes just a few minutes. Couples can be mapped too, so each of you can see what your body needs before you pick a bed you'll share. If you're curious about the science, here's [how Dream Mapping works](${blogPath('dreamMapping', 'en')}).`,
        "You'll find queen, king and California king options across the [mattresses we carry in McAllen](/mattresses), from Tempur-Pedic and Stearns & Foster to Beautyrest and Sealy.",
      ],
    },
  ],
  faqs: [
    { question: 'Can two adults sleep on a full bed?', answer: 'Yes, but each person gets about 27 inches of width, which is less than a twin. It works for short visits. For everyday sleep, most couples are more comfortable on a queen or king.' },
    { question: 'What is a split king?', answer: "A split king is two twin XL mattresses (38 x 80 inches each) placed side by side to make a 76 x 80 king. It's usually paired with two adjustable bases, so each sleeper can choose their own position and mattress feel." },
    { question: 'Will a king mattress fit in a 12 x 12 bedroom?', answer: 'Usually, yes. A 76-inch-wide king in a 144-inch-wide room leaves about 34 inches on each side, enough for walking space and small nightstands. Measure doors and hallways too, so you know the mattress can get into the room.' },
    { question: 'How do I measure my bedroom for a new mattress?', answer: 'Measure wall to wall in both directions, then subtract space for nightstands and dressers. Aim to keep about 24 to 30 inches of walking space on the sides and foot of the bed. Write the numbers down and bring them with you when you shop.' },
    { question: 'Do I need new sheets if I size up?', answer: 'Yes. Sheets, mattress protectors and comforters are sized to the mattress, so a move from queen to king (or king to California king) means new bedding. Check the pocket depth on fitted sheets too, since many newer mattresses are thicker than older ones.' },
    { question: 'Is a California king bigger than a king?', answer: "Not overall. A California king is 4 inches longer but 4 inches narrower than a standard king, so it has slightly less total surface. It's the better choice for tall sleepers; a standard king is better for couples who want more width." },
  ],
  visit: {
    heading: 'Find your fit in McAllen',
    lines: [
      'Not every mattress fits every body, and not every size fits every bedroom. Bring your room measurements, bring whoever shares the bed, and let a Sleep Coach help you sort out size and support in one visit. No pressure, just better sleep.',
      'Snooze Mattress in McAllen',
      '7913 North 10th Street, Suite 130, McAllen, TX 78504',
      '[(956) 586-5646](tel:+19565865646)',
      'Monday to Saturday, 10 AM to 7 PM · Sunday, 12 to 6 PM',
      '[Book your Dream Mapping appointment](/booking) or stop by today. Get fitted today.',
    ],
  },
  sources: [
    { label: 'Mattress dimensions and room guidelines: Amerisleep mattress size chart', href: 'https://amerisleep.com/blog/mattress-sizes-and-dimensions-chart/' },
    { label: 'Multigenerational household figures: Pew Research Center, Financial Issues Top the List of Reasons U.S. Adults Live in Multigenerational Homes (2022)', href: 'https://www.pewresearch.org/wp-content/uploads/sites/20/2022/03/PSDT_03.24.22_multigenerationalhouseholds.report.pdf' },
  ],
};
