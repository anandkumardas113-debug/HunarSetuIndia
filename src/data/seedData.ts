import { Product, LectureCourse } from '../types';

const INITIAL_PRODUCT_DATA: Product[] = [
  new Product({
    id: 'prod_1',
    title: 'Handcrafted Terracotta Clay Water Carafe & Tumbler Set',
    brand: 'Mitti Kala Sangam (Bihar SHG)',
    category: 'Pottery & Clay Art',
    shortDescription: 'Naturally cooling, porous unglazed earthen jug with hand-etched tribal motifs.',
    longDescription: 'Handmade by skilled women artisans of rural Bihar using pure riverbed clay. This terracotta carafe naturally chills drinking water without electricity while neutralizing pH levels. Comes with matching tumblers, fired in traditional kiln with zero chemical additives.',
    price: 649,
    imageUrl: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80',
    materials: '100% Organic Purified Clay, Kiln-fired Terracotta',
    highlights: {
      'Craft Technique': 'Wheel-thrown & Sun-dried',
      'Artisan Collective': 'Mitti Kala Mahila Mandal',
      'Capacity': '1.5 Liters jug + 2 x 250ml tumblers',
      'Origin': 'Madhubani Region, Bihar',
      'Care': 'Rinse with warm water, avoid chemical detergents'
    },
    reviews: [
      {
        id: 'rev_1',
        author: 'Ananya Sharma',
        rating: 5,
        date: '2026-03-02',
        comment: 'Water stays cool and tastes remarkably sweet. Beautiful earthy scent!'
      },
      {
        id: 'rev_2',
        author: 'Vikram Mehta',
        rating: 5,
        date: '2026-03-10',
        comment: 'Packaging was sturdy, finish is remarkably smooth for raw terracotta.'
      }
    ],
    reviewsCount: 28,
    rating: 4.9,
    boughtCount: 230,
    inStock: true
  }),
  new Product({
    id: 'prod_2',
    title: 'Natural Moonj & Golden Grass Handwoven Storage Basket',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Eco-friendly biodegradable coiled storage organizer with fitted lid.',
    longDescription: 'Moonj grass is harvested from wild riverbanks and soaked before artisan mothers coil and stitch it into sturdy storage vessels. Dyed only with vegetable bark and turmeric extracts. Perfect for kitchen storage, textiles, or ornamental bread basket.',
    price: 899,
    imageUrl: 'https://images.unsplash.com/photo-1590736969955-71cc94801759?w=800&auto=format&fit=crop&q=80',
    materials: 'Saccharum Bengalense (Moonj wild grass), Natural botanical dyes',
    highlights: {
      'Craft Technique': 'Coiled basketry weaving',
      'Dimensions': '10 inches diameter x 8 inches depth',
      'Weight': '420 grams',
      'Ecological Footprint': '100% Zero Plastic & Compostable',
      'Artisan Group': 'Pratibha Mahila SHG, Prayagraj'
    },
    reviews: [
      {
        id: 'rev_3',
        author: 'Pooja Iyer',
        rating: 5,
        date: '2026-02-18',
        comment: 'Extremely durable and looks very elegant on our dining table.'
      }
    ],
    reviewsCount: 19,
    rating: 4.8,
    boughtCount: 145,
    inStock: true
  }),
  new Product({
    id: 'prod_3',
    title: 'Handspun Eri Silk & Organic Cotton Stole (Ahimsa Silk)',
    brand: 'Arunodaya Weavers (Assam SHG)',
    category: 'Handloom Textiles',
    shortDescription: 'Cruelty-free thermal silk stole hand-dyed with madder root and indigo.',
    longDescription: 'Eri silk, also celebrated as Ahimsa silk, is cultivated without harming the silkworm. Spun on traditional takli spindles and woven on bamboo handlooms by rural Assamese women weavers. Soft, breathable in summer and insulating in winter.',
    price: 1499,
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
    materials: 'Pure Handspun Ahimsa Eri Silk (60%), Organic Handloom Cotton (40%)',
    highlights: {
      'Weave Pattern': 'Traditional Tribal Diamond Border',
      'Dye Type': 'Natural Indigo & Wild Madder Root',
      'Dimensions': '200 cm x 70 cm',
      'Fair Trade Certification': 'Direct Producer Certified SHG'
    },
    reviews: [
      {
        id: 'rev_4',
        author: 'Rhea Sen',
        rating: 5,
        date: '2026-01-28',
        comment: 'Such a heavenly texture, you can feel the warmth and human touch behind it.'
      }
    ],
    reviewsCount: 34,
    rating: 4.9,
    boughtCount: 310,
    inStock: true
  }),
  new Product({
    id: 'prod_4',
    title: 'Cold-Pressed Wild Forest Honey & Raw Turmeric Preserve',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Organic Agro & Food',
    shortDescription: 'Unpasteurized monofloral honey infused with Lakadong high-curcumin turmeric.',
    longDescription: 'Responsibly gathered from wild Apis dorsata bee combs in sustainable forest buffer zones. Combined with GI-tagged Lakadong raw turmeric slices dried in mountain sunlight. Never heated or chemically filtered, preserving live enzymes.',
    price: 520,
    imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80',
    materials: '100% Wild Raw Honey, Lakadong Turmeric Root',
    highlights: {
      'Curcumin Content': 'High potency ~7.5%',
      'Net Weight': '450 grams jar',
      'Extraction Method': 'Gravity dripped cold filtering',
      'Harvest Season': 'Autumn Wild Blossom'
    },
    reviews: [
      {
        id: 'rev_5',
        author: 'Gaurav Kulkarni',
        rating: 5,
        date: '2026-03-05',
        comment: 'The golden color and rich herbal scent is incomparable to factory honey.'
      }
    ],
    reviewsCount: 42,
    rating: 5.0,
    boughtCount: 420,
    inStock: true
  }),
  new Product({
    id: 'prod_5',
    title: 'Traditional Dokra Bell Metal Tribal Figurine Candle Stand',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Dokra & Bell Metal',
    shortDescription: 'Lost-wax cast bronze alloy diya and candle stand handcrafted by indigenous artisans.',
    longDescription: 'Dokra is a 4,000-year-old non-ferrous casting art form dating back to the Mohenjo-daro Dancing Girl. Each piece requires hand-modeling beeswax wires, casting in clay molds, and molten metal pouring. No two castings are identical.',
    price: 1150,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
    materials: 'Recycled brass and bronze bell-metal alloy',
    highlights: {
      'Casting Technique': 'Cire perdue (Lost-wax casting)',
      'Dimensions': '7 inches tall x 4 inches base',
      'Weight': '680 grams',
      'Heritage': 'Tribal Craft of Bastar & Bankura'
    },
    reviews: [
      {
        id: 'rev_6',
        author: 'Arjun Das',
        rating: 5,
        date: '2026-02-14',
        comment: 'Authentic primitive folk art feel. The detailing is rustic and exquisite.'
      }
    ],
    reviewsCount: 15,
    rating: 4.7,
    boughtCount: 88,
    inStock: true
  }),
  new Product({
    id: 'prod_6',
    title: 'Handblock Printed Dabu Cotton Bedsheet with Pillow Covers',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Block Print & Textiles',
    shortDescription: 'Mud-resist mud block indigo print made with 200 thread count organic cotton.',
    longDescription: 'Dabu is an ancient mud-resist hand-block printing method practiced in Bagru, Rajasthan. Clay and sawdust resist paste is pressed with carved teak wood blocks, then dip-dyed multiple times in deep natural indigo vats before sun curing.',
    price: 1690,
    imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80',
    materials: '100% Breathable Combed Cotton (200 TC), Natural Indigo',
    highlights: {
      'Size': 'King Size (108 x 108 inches) + 2 Pillow Shams',
      'Print Technique': 'Double Dabu Hand Block Print',
      'Washing Guide': 'Cold delicate hand wash with mild soap'
    },
    reviews: [
      {
        id: 'rev_7',
        author: 'Meenakshi Sundaram',
        rating: 5,
        date: '2026-03-08',
        comment: 'Softest cotton fabric! Color did not bleed on the first wash.'
      }
    ],
    reviewsCount: 31,
    rating: 4.9,
    boughtCount: 260,
    inStock: true
  }),
  new Product({
    id: 'prod_7',
    title: 'Handcrafted Tribal Women Figurine Set',
    brand: 'Rural Handicraft Collective',
    category: 'Handicrafts',
    shortDescription: 'Set of four decorated metal figurines representing traditional women artisans.',
    longDescription: 'A colourful set of hand-decorated metal figurines crafted for shelves, desks and festive home displays.',
    price: 1299,
    imageUrl: `${import.meta.env.BASE_URL}products/product-01.jpeg`,
    materials: 'Metal, hand-painted accents',
    highlights: { 'Set': '4 figurines', 'Craft': 'Hand-painted metalwork', 'Display': 'Indoor decor' }
  }),
  new Product({
    id: 'prod_8',
    title: 'Tribal Wood and Bead Statement Necklace',
    brand: 'Rural Handicraft Collective',
    category: 'Jewelry & Accessories',
    shortDescription: 'Artisan necklace and earring set with wood, beads and geometric pendants.',
    longDescription: 'A bold handmade jewellery set featuring carved wood pieces, colourful beads and traditional metallic detailing.',
    price: 899,
    imageUrl: `${import.meta.env.BASE_URL}products/product-02.jpeg`,
    materials: 'Wood, glass beads, metal findings',
    highlights: { 'Set': 'Necklace and earrings', 'Style': 'Tribal statement', 'Closure': 'Traditional tie cord' }
  }),
  new Product({
    id: 'prod_9',
    title: 'Hand-Painted Clay Tea Light Set',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Set of six colourful traditional clay diyas for festive decoration.',
    longDescription: 'Decorative clay tea-light holders painted in bright Indian motifs for Diwali, ceremonies and celebrations.',
    price: 699,
    imageUrl: `${import.meta.env.BASE_URL}products/product-03.jpeg`,
    materials: 'Clay, natural paint',
    highlights: { 'Set': '6 diyas', 'Use': 'Tea lights or candles', 'Craft': 'Hand-painted pottery' }
  }),
  new Product({
    id: 'prod_10',
    title: 'Pink Tassel Hanging Temple Decoration',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Decorative beaded hanging with pink and gold tassels.',
    longDescription: 'A detailed handmade hanging ornament suitable for temples, entrances and festive wall decor.',
    price: 749,
    imageUrl: `${import.meta.env.BASE_URL}products/product-04.jpeg`,
    materials: 'Metal frame, beads, silk tassels',
    highlights: { 'Occasion': 'Festive decor', 'Mount': 'Ceiling or wall hook', 'Finish': 'Beaded tassels' }
  }),
  new Product({
    id: 'prod_11',
    title: 'Blue and Yellow Beaded Ceiling Lantern',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Handmade beaded hanging lantern with a tiered golden finish.',
    longDescription: 'An elegant handcrafted ceiling hanging with multicolour beading and traditional fringe work.',
    price: 1199,
    imageUrl: `${import.meta.env.BASE_URL}products/product-05.jpeg`,
    materials: 'Beads, metal frame, thread',
    highlights: { 'Style': 'Tiered hanging lantern', 'Use': 'Indoor decor', 'Craft': 'Hand beaded' }
  }),
  new Product({
    id: 'prod_12',
    title: 'Lotus Flower Hanging Decoration',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Pink and green lotus-inspired hanging for festive spaces.',
    longDescription: 'A handcrafted floral hanging with lotus-shaped motifs, beads and colourful droplet details.',
    price: 649,
    imageUrl: `${import.meta.env.BASE_URL}products/product-06.jpeg`,
    materials: 'Fabric, beads, decorative cord',
    highlights: { 'Motif': 'Lotus', 'Occasion': 'Festivals and weddings', 'Display': 'Door or window' }
  }),
  new Product({
    id: 'prod_13',
    title: 'Red Lotus Door Hanging Set',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Matching red lotus door hangings with pearl beading.',
    longDescription: 'Traditional decorative wall hangings with lotus motifs, red beads and pearl-like accents.',
    price: 799,
    imageUrl: `${import.meta.env.BASE_URL}products/product-07.jpeg`,
    materials: 'Wood, beads, fabric, decorative thread',
    highlights: { 'Set': 'Multiple hangings', 'Theme': 'Lotus', 'Placement': 'Door or wall' }
  }),
  new Product({
    id: 'prod_14',
    title: 'Handcrafted Door Bandhanwar',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Colourful beaded bandhanwar for entrance decoration.',
    longDescription: 'A long handcrafted door toran decorated with embroidered panels and metallic hanging bells.',
    price: 999,
    imageUrl: `${import.meta.env.BASE_URL}products/product-08.jpeg`,
    materials: 'Fabric, mirror work, beads',
    highlights: { 'Placement': 'Main entrance', 'Occasion': 'Weddings and festivals', 'Craft': 'Hand embellished' }
  }),
  new Product({
    id: 'prod_15',
    title: 'Hand-Engraved Copper Spice Pot',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Dokra & Bell Metal',
    shortDescription: 'Decorative engraved copper storage pot with lid.',
    longDescription: 'A traditional copper pot adorned with floral engraving, suitable for herbs, jewellery or festive display.',
    price: 1399,
    imageUrl: `${import.meta.env.BASE_URL}products/product-09.jpeg`,
    materials: 'Copper',
    highlights: { 'Craft': 'Hand engraving', 'Use': 'Decorative storage', 'Finish': 'Polished copper' }
  }),
  new Product({
    id: 'prod_16',
    title: 'Tribal Painted Pottery Vase Pair',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Pair of black clay vases with hand-etched tribal artwork.',
    longDescription: 'Two striking artisan vases decorated with detailed figurative motifs and hand-painted geometric borders.',
    price: 1499,
    imageUrl: `${import.meta.env.BASE_URL}products/product-10.jpeg`,
    materials: 'Clay, black finish, paint',
    highlights: { 'Set': '2 vases', 'Design': 'Tribal artwork', 'Use': 'Indoor decor' }
  }),
  new Product({
    id: 'prod_17',
    title: 'Painted Terracotta Dining Set',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Hand-painted terracotta bowls, cups and serving tray set.',
    longDescription: 'A coordinated terracotta dining set with wave motifs and colourful glazed accents.',
    price: 1899,
    imageUrl: `${import.meta.env.BASE_URL}products/product-11.jpeg`,
    materials: 'Terracotta clay',
    highlights: { 'Set': 'Tray, bowls and glass', 'Craft': 'Hand-painted', 'Use': 'Serving and decor' }
  }),
  new Product({
    id: 'prod_18',
    title: 'Traditional Terracotta Kitchenware Set',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Natural clay bowls, pots and plates for traditional cooking and serving.',
    longDescription: 'An extensive handmade terracotta kitchen set with bowls, plates, pots, cups and traditional tools.',
    price: 2199,
    imageUrl: `${import.meta.env.BASE_URL}products/product-12.jpeg`,
    materials: 'Natural terracotta clay',
    highlights: { 'Set': '10-piece kitchenware', 'Finish': 'Unglazed natural clay', 'Use': 'Serving and storage' }
  }),
  new Product({
    id: 'prod_19',
    title: 'Silver Turtle Decorative Plate',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Handicrafts',
    shortDescription: 'Engraved silver-tone lotus plate with a raised turtle motif.',
    longDescription: 'A detailed gift plate presented in a decorative box, featuring lotus and turtle symbolism.',
    price: 1599,
    imageUrl: `${import.meta.env.BASE_URL}products/product-13.jpeg`,
    materials: 'Silver-tone metal',
    highlights: { 'Design': 'Turtle and lotus', 'Packaging': 'Gift box', 'Occasion': 'Home decor or gifting' }
  }),
  new Product({
    id: 'prod_20',
    title: 'Vintage Train Desk Organizer',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Home Decor',
    shortDescription: 'Decorative antique-style train organizer for pens and stationery.',
    longDescription: 'A sculptural metal train model with compartments for pens and small desk essentials.',
    price: 1799,
    imageUrl: `${import.meta.env.BASE_URL}products/product-14.jpeg`,
    materials: 'Metal, antique finish',
    highlights: { 'Use': 'Desk stationery', 'Style': 'Vintage', 'Craft': 'Metal embossing' }
  }),
  new Product({
    id: 'prod_21',
    title: 'Multicolour Macrame Storage Box',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Woven square storage box with colourful chevron patterns.',
    longDescription: 'A sturdy handcrafted storage box with a fitted lid and colourful woven macrame details.',
    price: 899,
    imageUrl: `${import.meta.env.BASE_URL}products/product-15.jpeg`,
    materials: 'Cotton cord, woven fibers',
    highlights: { 'Use': 'Jewellery or keepsakes', 'Pattern': 'Chevron weave', 'Style': 'Colourful macrame' }
  }),
  new Product({
    id: 'prod_22',
    title: 'Handwoven Wicker Jewellery Basket',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Round wicker basket with lid for jewellery and accessories.',
    longDescription: 'A natural handwoven basket with green accents and a matching lid, ideal for gifting or storage.',
    price: 849,
    imageUrl: `${import.meta.env.BASE_URL}products/product-16.jpeg`,
    materials: 'Natural wicker and cotton cord',
    highlights: { 'Use': 'Jewellery storage', 'Craft': 'Handwoven wicker', 'Finish': 'Natural with green accent' }
  }),
  new Product({
    id: 'prod_23',
    title: 'Natural Bamboo Handle Basket',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Natural woven basket with colourful edge and bamboo handle.',
    longDescription: 'A practical handwoven basket with floral detailing and a secure lid for dry household items.',
    price: 799,
    imageUrl: `${import.meta.env.BASE_URL}products/product-17.jpeg`,
    materials: 'Bamboo, natural fiber, cotton cord',
    highlights: { 'Handle': 'Bamboo', 'Use': 'Storage or gifting', 'Craft': 'Handwoven' }
  }),
  new Product({
    id: 'prod_24',
    title: 'Rainbow Multicolour Wicker Basket',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Brightly decorated handwoven basket with a curved handle.',
    longDescription: 'A colourful open-top wicker basket featuring geometric motifs and traditional woven patterns.',
    price: 749,
    imageUrl: `${import.meta.env.BASE_URL}products/product-18.jpeg`,
    materials: 'Natural fiber, dyed cotton',
    highlights: { 'Pattern': 'Geometric woven motif', 'Use': 'Storage or display', 'Craft': 'Handwoven' }
  }),
  new Product({
    id: 'prod_25',
    title: 'Round Spiral Wicker Basket Set',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Natural wicker basket set with spiral top and handles.',
    longDescription: 'A pair of traditional woven baskets with deep natural tones and handcrafted ring handles.',
    price: 999,
    imageUrl: `${import.meta.env.BASE_URL}products/product-19.jpeg`,
    materials: 'Natural wicker',
    highlights: { 'Set': '2 baskets', 'Pattern': 'Spiral weave', 'Use': 'Decorative storage' }
  }),
  new Product({
    id: 'prod_26',
    title: 'Blue Mirror Work Pen Holder',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Hand-embroidered blue and silver cylindrical desk organizer.',
    longDescription: 'A compact embroidered pen holder decorated with mirror work and geometric motifs.',
    price: 599,
    imageUrl: `${import.meta.env.BASE_URL}products/product-20.jpeg`,
    materials: 'Fabric, mirror pieces, thread',
    highlights: { 'Use': 'Stationery organizer', 'Craft': 'Mirror embroidery', 'Colour': 'Blue and silver' }
  }),
  new Product({
    id: 'prod_27',
    title: 'Traditional Silk Bangle Set',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Jewelry & Accessories',
    shortDescription: 'Stacked silk bangles decorated with mirrors and gold bells.',
    longDescription: 'A vibrant set of handcrafted traditional bangles in blue, red, orange and golden tones.',
    price: 699,
    imageUrl: `${import.meta.env.BASE_URL}products/product-21.jpeg`,
    materials: 'Silk thread, metal bells, mirrors',
    highlights: { 'Set': 'Stacked bangles', 'Occasion': 'Festive wear', 'Finish': 'Bell and mirror detail' }
  }),
  new Product({
    id: 'prod_28',
    title: 'Patchwork Potli Gift Bag Set',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Apparel & Tailoring',
    shortDescription: 'Set of colourful patchwork drawstring potli bags.',
    longDescription: 'A set of traditional fabric potli bags in patchwork patterns, finished with secure drawstrings for gifting and celebrations.',
    price: 749,
    imageUrl: `${import.meta.env.BASE_URL}products/product-22.jpeg`,
    materials: 'Printed fabric, cotton cord',
    highlights: { 'Set': 'Multiple potli bags', 'Use': 'Gifts and festive favours', 'Closure': 'Drawstring' }
  }),
  new Product({
    id: 'prod_29',
    title: 'Hand-Carved Wooden Kitchen Utensil Set',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Handicrafts',
    shortDescription: 'Traditional wooden spoons, forks, spatulas and serving bowls.',
    longDescription: 'A complete handcrafted wooden kitchenware collection with smooth finishes and ergonomic handles.',
    price: 1299,
    imageUrl: `${import.meta.env.BASE_URL}products/product-23.png`,
    materials: 'Natural hardwood',
    highlights: { 'Set': 'Spatulas, spoons and bowls', 'Finish': 'Hand polished', 'Use': 'Serving and cooking' }
  }),
  new Product({
    id: 'prod_30',
    title: 'Traditional Painted Folk Mask Collection',
    brand: 'Rural Handicraft Collective',
    category: 'Handicrafts',
    shortDescription: 'Colourful handcrafted masks inspired by regional folk theatre.',
    longDescription: 'A dramatic collection of hand-painted masks showcasing traditional expressions and bright textile trims.',
    price: 1499,
    imageUrl: `${import.meta.env.BASE_URL}products/product-24.png`,
    materials: 'Wood, paint, fabric',
    highlights: { 'Theme': 'Folk theatre', 'Craft': 'Hand painted', 'Display': 'Wall decor' }
  }),
  new Product({
    id: 'prod_31',
    title: 'Antique Carved Mirror Frame Pair',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Home Decor',
    shortDescription: 'Ornately carved round and arch mirrors with floral borders.',
    longDescription: 'Decorative carved mirror frames with traditional floral and vine patterns in a dark antique finish.',
    price: 1799,
    imageUrl: `${import.meta.env.BASE_URL}products/product-25.png`,
    materials: 'Carved wood, mirror',
    highlights: { 'Set': 'Round and arch mirrors', 'Finish': 'Antique', 'Style': 'Floral carving' }
  }),
  new Product({
    id: 'prod_32',
    title: 'Hand-Painted Decorative Lampshade Set',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Traditional painted paper lamps illuminated with warm festival lights.',
    longDescription: 'A set of detailed conical lampshades decorated with folk patterns and vibrant colours.',
    price: 1399,
    imageUrl: `${import.meta.env.BASE_URL}products/product-26.png`,
    materials: 'Painted paper, metal frame',
    highlights: { 'Set': 'Decorative lampshades', 'Use': 'Festival lighting', 'Craft': 'Hand painted' }
  }),
  new Product({
    id: 'prod_33',
    title: 'Carved Wooden Spoon and Serving Set',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Handicrafts',
    shortDescription: 'Elegant handmade wooden serving spoons and kitchen utensils.',
    longDescription: 'A practical collection of hand-shaped wooden utensils with decorative edges and a natural finish.',
    price: 1199,
    imageUrl: `${import.meta.env.BASE_URL}products/product-27.png`,
    materials: 'Natural hardwood',
    highlights: { 'Set': 'Spoons, forks and spatulas', 'Finish': 'Natural wood', 'Use': 'Kitchen and serving' }
  }),
  new Product({
    id: 'prod_34',
    title: 'Terracotta Clay Servingware Collection',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Natural terracotta bowls, pots and spoons arranged in a complete set.',
    longDescription: 'Handmade clay servingware with traditional shapes and a rustic unglazed finish.',
    price: 1699,
    imageUrl: `${import.meta.env.BASE_URL}products/product-28.png`,
    materials: 'Natural terracotta clay',
    highlights: { 'Set': 'Bowls, pots and serving spoons', 'Finish': 'Unglazed', 'Craft': 'Handmade pottery' }
  }),
  new Product({
    id: 'prod_35',
    title: 'Carved Wooden Bowl and Cup Set',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Handicrafts',
    shortDescription: 'Deep carved wooden bowls and serving cups with natural grain.',
    longDescription: 'A coordinated set of artisan-carved wooden vessels for dining or decorative display.',
    price: 1599,
    imageUrl: `${import.meta.env.BASE_URL}products/product-29.png`,
    materials: 'Seasoned hardwood',
    highlights: { 'Set': 'Bowls and cups', 'Craft': 'Hand carving', 'Finish': 'Natural polish' }
  }),
  new Product({
    id: 'prod_36',
    title: 'Hand-Carved Wooden Decorative Bowls',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Handicrafts',
    shortDescription: 'Ornamental carved wooden bowls and goblets with floral motifs.',
    longDescription: 'A decorative collection of premium carved wooden tableware with rich border detailing.',
    price: 1899,
    imageUrl: `${import.meta.env.BASE_URL}products/product-30.png`,
    materials: 'Seasoned hardwood',
    highlights: { 'Set': 'Bowls and goblets', 'Motif': 'Floral carving', 'Use': 'Decorative tableware' }
  }),
  new Product({
    id: 'prod_37',
    title: 'Carved Wooden Vessel and Storage Set',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Handicrafts',
    shortDescription: 'Hand-carved pots, cups and bowls with traditional relief patterns.',
    longDescription: 'A rustic wooden vessel set featuring detailed curved carving and sculptural handles.',
    price: 1999,
    imageUrl: `${import.meta.env.BASE_URL}products/product-31.png`,
    materials: 'Natural hardwood',
    highlights: { 'Set': 'Vessels and bowls', 'Craft': 'Hand carved', 'Finish': 'Dark natural polish' }
  }),
  new Product({
    id: 'prod_38',
    title: 'Traditional Painted Wall Plate Set',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Handicrafts',
    shortDescription: 'Assorted decorative plates in folk red, green and geometric patterns.',
    longDescription: 'Colourful wall plates handcrafted with intricate traditional painted motifs.',
    price: 1299,
    imageUrl: `${import.meta.env.BASE_URL}products/product-32.png`,
    materials: 'Painted wood or fiber',
    highlights: { 'Set': '6 decorative plates', 'Theme': 'Folk geometric', 'Display': 'Wall hanging' }
  }),
  new Product({
    id: 'prod_39',
    title: 'Wooden Owl Wall Clock',
    brand: 'Rural Handicraft Collective',
    category: 'Handicrafts',
    shortDescription: 'Large handcrafted owl-shaped wooden wall clock.',
    longDescription: 'A unique folk art wall clock with an owl motif, miniature carved owls and colourful details.',
    price: 1499,
    imageUrl: `${import.meta.env.BASE_URL}products/product-33.png`,
    materials: 'Wood, clock mechanism',
    highlights: { 'Motif': 'Owl', 'Use': 'Wall clock', 'Craft': 'Hand painted woodwork' }
  }),
  new Product({
    id: 'prod_40',
    title: 'Golden Folk Figurine Wall Set',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Home Decor',
    shortDescription: 'Golden framed folk figurines and ornate decorative wall pieces.',
    longDescription: 'A dramatic set of hand-crafted gold-toned ornamental pieces inspired by temple and folk art.',
    price: 2199,
    imageUrl: `${import.meta.env.BASE_URL}products/product-34.png`,
    materials: 'Metal, decorative finish',
    highlights: { 'Set': 'Multiple wall pieces', 'Finish': 'Golden', 'Style': 'Folk decorative' }
  }),
  new Product({
    id: 'prod_41',
    title: 'Beaded Circular Wall Plate Collection',
    brand: 'Surya Kiran Mahila Samiti',
    category: 'Home Decor',
    shortDescription: 'Bright beaded and embroidered circular wall hangings.',
    longDescription: 'A collection of handmade round wall decor pieces featuring seed patterns and colourful beadwork.',
    price: 1599,
    imageUrl: `${import.meta.env.BASE_URL}products/product-35.png`,
    materials: 'Fabric, beads, wood',
    highlights: { 'Set': 'Circular wall hangings', 'Craft': 'Beadwork', 'Display': 'Wall decor' }
  }),
  new Product({
    id: 'prod_42',
    title: 'Embossed Copper Decorative Plate',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Dokra & Bell Metal',
    shortDescription: 'Hand-embossed copper bowl and plate with detailed relief work.',
    longDescription: 'Traditional metal embossing in warm copper tones, suitable for gifting or decorative display.',
    price: 1799,
    imageUrl: `${import.meta.env.BASE_URL}products/product-36.png`,
    materials: 'Copper',
    highlights: { 'Craft': 'Hand embossing', 'Finish': 'Aged copper', 'Use': 'Decorative metalwork' }
  }),
  new Product({
    id: 'prod_43',
    title: 'Decorative Elephant Painting',
    brand: 'Rural Handicraft Collective',
    category: 'Home Decor',
    shortDescription: 'Traditional elephant artwork presented in warm gold and ivory tones.',
    longDescription: 'A decorative painted elephant artwork inspired by royal Indian craft and heritage patterns.',
    price: 2299,
    imageUrl: `${import.meta.env.BASE_URL}products/product-37.png`,
    materials: 'Canvas, paint',
    highlights: { 'Theme': 'Royal elephant', 'Colours': 'Ivory and gold', 'Display': 'Wall art' }
  }),
  new Product({
    id: 'prod_44',
    title: 'Floral Black Ceramic Vase',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Tall ceramic vase decorated with blue, cream and black floral motifs.',
    longDescription: 'A hand-painted ceramic vase with detailed floral patterns and a traditional silhouette.',
    price: 1199,
    imageUrl: `${import.meta.env.BASE_URL}products/product-38.png`,
    materials: 'Glazed ceramic',
    highlights: { 'Craft': 'Hand painted', 'Colours': 'Black, cream and blue', 'Use': 'Flower vase' }
  }),
  new Product({
    id: 'prod_45',
    title: 'Colourful Woven Storage Basket Set',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Set of patterned woven baskets with handles and lids.',
    longDescription: 'Handcrafted fibre storage baskets with colourful textile accents and secure fitted covers.',
    price: 1699,
    imageUrl: `${import.meta.env.BASE_URL}products/product-39.png`,
    materials: 'Natural fibre, woven thread',
    highlights: { 'Set': 'Multiple baskets', 'Craft': 'Hand weaving', 'Use': 'Storage and decor' }
  }),
  new Product({
    id: 'prod_46',
    title: 'Round Woven Wall Bag Collection',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Round woven handbags with embroidered floral and geometric panels.',
    longDescription: 'A collection of artistically crafted round baskets and bags with colourful fabric embellishments.',
    price: 999,
    imageUrl: `${import.meta.env.BASE_URL}products/product-40.png`,
    materials: 'Natural cane, fabric, thread',
    highlights: { 'Style': 'Round woven bag', 'Use': 'Casual bag or wall decor', 'Craft': 'Hand woven' }
  }),
  new Product({
    id: 'prod_47',
    title: 'Natural Lavender Soap Gift Set',
    brand: 'Vanashree Tribal Farmers Collective',
    category: 'Organic Agro & Food',
    shortDescription: 'Handwrapped natural soap bars with dried lavender.',
    longDescription: 'A set of artisan soap bars wrapped in kraft paper and finished with twine, lavender and botanical accents.',
    price: 499,
    imageUrl: `${import.meta.env.BASE_URL}products/product-41.png`,
    materials: 'Natural soap base, lavender',
    highlights: { 'Set': 'Lavender soap bars', 'Packaging': 'Paper wrapped', 'Use': 'Personal care' }
  }),
  new Product({
    id: 'prod_48',
    title: 'Painted Folk Mask Desk Pair',
    brand: 'Rural Handicraft Collective',
    category: 'Handicrafts',
    shortDescription: 'Small hand-painted masks inspired by regional performance art.',
    longDescription: 'A pair of traditional folk masks with colourful headdresses and expressive hand-painted faces.',
    price: 899,
    imageUrl: `${import.meta.env.BASE_URL}products/product-42.png`,
    materials: 'Wood, paint',
    highlights: { 'Set': '2 masks', 'Theme': 'Folk performance', 'Finish': 'Hand painted' }
  }),
  new Product({
    id: 'prod_49',
    title: 'Hand-Painted Tribal Pottery Collection',
    brand: 'Mitti Kala Mahila Mandal',
    category: 'Pottery & Clay Art',
    shortDescription: 'Colourful painted terracotta pitcher, bowl and plates.',
    longDescription: 'A decorative pottery set featuring tribal motifs and vibrant hand-painted borders.',
    price: 1899,
    imageUrl: `${import.meta.env.BASE_URL}products/product-43.jpeg`,
    materials: 'Terracotta clay, paint',
    highlights: { 'Set': 'Pitcher and tableware', 'Craft': 'Hand painted', 'Theme': 'Tribal art' }
  }),
  new Product({
    id: 'prod_50',
    title: 'Colourful Bamboo Storage Basket Set',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Multicolour handwoven bamboo baskets with handles.',
    longDescription: 'A set of vibrant bamboo baskets combining woven fibre patterns and practical handles.',
    price: 1199,
    imageUrl: `${import.meta.env.BASE_URL}products/product-44.jpeg`,
    materials: 'Bamboo, dyed cane',
    highlights: { 'Set': 'Multiple baskets', 'Colours': 'Multicolour', 'Use': 'Storage and gifting' }
  }),
  new Product({
    id: 'prod_51',
    title: 'Festive Bamboo Basket Collection',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Assorted bamboo baskets in red, green and colourful patterns.',
    longDescription: 'A handcrafted collection of festive baskets made from natural bamboo and bright woven strips.',
    price: 1099,
    imageUrl: `${import.meta.env.BASE_URL}products/product-45.jpeg`,
    materials: 'Bamboo, woven cane',
    highlights: { 'Set': 'Assorted baskets', 'Occasion': 'Festive gifting', 'Craft': 'Hand woven' }
  }),
  new Product({
    id: 'prod_52',
    title: 'Silver-Etched Elephant Figurine',
    brand: 'Shilpika Metal Crafts SHG',
    category: 'Dokra & Bell Metal',
    shortDescription: 'Decorative elephant sculpture with detailed silver-tone embossing.',
    longDescription: 'A finely detailed metal elephant figurine with traditional ornamental patterns and premium finish.',
    price: 2299,
    imageUrl: `${import.meta.env.BASE_URL}products/product-46.jpeg`,
    materials: 'Silver-tone metal alloy',
    highlights: { 'Motif': 'Royal elephant', 'Craft': 'Metal embossing', 'Use': 'Decorative gifting' }
  }),
  new Product({
    id: 'prod_53',
    title: 'Traditional Bamboo Hat and Basket Set',
    brand: 'Pratibha Weaver SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Natural bamboo hats and woven baskets in tribal patterns.',
    longDescription: 'A coordinated collection of handmade bamboo hats and baskets with geometric woven accents.',
    price: 1399,
    imageUrl: `${import.meta.env.BASE_URL}products/product-47.jpeg`,
    materials: 'Bamboo, natural cane',
    highlights: { 'Set': 'Bamboo hats and baskets', 'Craft': 'Handwoven', 'Style': 'Tribal geometric' }
  }),
  new Product({
    id: 'prod_54',
    title: 'Handmade Terracotta Clay Pot',
    brand: 'Asha Mahila SHG',
    category: 'Pottery & Clay Art',
    shortDescription: 'Traditional unglazed terracotta pot handmade in Baramasiya.',
    longDescription: 'A traditional handmade terracotta pot crafted by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. Its natural clay finish makes it suitable for traditional storage and rustic home decor.',
    price: 1499,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-terracotta-pot.jpeg`,
    materials: 'Natural terracotta clay',
    highlights: {
      'Craft': 'Hand-shaped terracotta',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Storage or home decor'
    }
  }),
  new Product({
    id: 'prod_55',
    title: 'Handwoven Bamboo Open Basket',
    brand: 'Asha Mahila SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Large open bamboo basket woven for storage and household use.',
    longDescription: 'A sturdy open-weave bamboo basket handcrafted by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. Suitable for storage, produce collection and traditional household use.',
    price: 299,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-woven-basket-open.jpeg`,
    materials: 'Natural bamboo',
    highlights: {
      'Craft': 'Handwoven bamboo',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Storage and household utility'
    }
  }),
  new Product({
    id: 'prod_56',
    title: 'Round Handwoven Bamboo Basket',
    brand: 'Asha Mahila SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Round natural bamboo basket with an open woven structure.',
    longDescription: 'A round handcrafted bamboo basket produced by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. The open weave and raised rim give it a traditional utility-basket form.',
    price: 499,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-woven-basket-round.jpeg`,
    materials: 'Natural bamboo',
    highlights: {
      'Craft': 'Handwoven bamboo',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Storage and utility'
    }
  }),
  new Product({
    id: 'prod_57',
    title: 'Traditional Bamboo Utility Basket',
    brand: 'Asha Mahila SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Deep handwoven bamboo basket with a broad rim.',
    longDescription: 'A deep natural bamboo utility basket handcrafted by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. It is designed for practical storage and traditional household use.',
    price: 1499,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-bamboo-basket.jpeg`,
    materials: 'Natural bamboo',
    highlights: {
      'Craft': 'Handwoven bamboo',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Storage and utility'
    }
  }),
  new Product({
    id: 'prod_58',
    title: 'Handwoven Bamboo Basket Cover',
    brand: 'Asha Mahila SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Traditional domed bamboo basket cover with woven detailing.',
    longDescription: 'A handcrafted domed bamboo basket cover made by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. The woven construction provides a traditional natural finish.',
    price: 299,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-bamboo-basket-cover.jpeg`,
    materials: 'Natural bamboo',
    highlights: {
      'Craft': 'Handwoven bamboo',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Traditional basket cover'
    }
  }),
  new Product({
    id: 'prod_59',
    title: 'Handwoven Bamboo Winnowing Tray',
    brand: 'Asha Mahila SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Flat handwoven bamboo tray for winnowing and household use.',
    longDescription: 'A traditional flat bamboo tray handcrafted by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. The woven construction is suitable for winnowing, sorting and rustic display.',
    price: 499,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-winnowing-tray.jpeg`,
    materials: 'Natural bamboo',
    highlights: {
      'Craft': 'Handwoven bamboo',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Winnowing, sorting or display'
    }
  }),
  new Product({
    id: 'prod_60',
    title: 'Handwoven Bamboo Winnowing Tray - Side View',
    brand: 'Asha Mahila SHG',
    category: 'Fiber & Basketry',
    shortDescription: 'Traditional flat bamboo tray shown from a side angle.',
    longDescription: 'A traditional bamboo winnowing tray handcrafted by Asha Mahila SHG in Baramasiya, Dhanbad, Jharkhand. This alternate view shows the curved sides and woven construction.',
    price: 1499,
    imageUrl: `${import.meta.env.BASE_URL}products/asha-mahila-winnowing-tray-side.jpeg`,
    materials: 'Natural bamboo',
    highlights: {
      'Craft': 'Handwoven bamboo',
      'Artisan Collective': 'Asha Mahila SHG',
      'Location': 'Baramasiya, Dhanbad, Jharkhand',
      'Use': 'Winnowing, sorting or display'
    }
  })
];

export const INITIAL_PRODUCTS: Product[] = INITIAL_PRODUCT_DATA.map((product, index) => {
  const sectionIndex = index % 3;
  const mixIndex = Math.floor(index / 3);

  if (sectionIndex === 0) {
    product.price = mixIndex % 2 === 0 ? 1499 : 999;
  } else if (sectionIndex === 1) {
    product.price = [99, 299, 199][mixIndex % 3];
  } else {
    product.price = mixIndex % 2 === 0 ? 499 : 799;
  }

  return product;
});

export const SHG_COURSES: LectureCourse[] = [
  {
    id: 'course_1',
    title: 'मिट्टी की हांडी और बर्तन बनाने की कला (Pottery & Clay Pot Making in Hindi)',
    category: 'कुम्हारी व मिट्टी कला (Pottery & Terracotta)',
    instructor: 'Craft With Sagar (मास्टर पॉटर सागर जी)',
    duration: '29:38',
    level: 'Beginner',
    youtubeId: 'OkerUP6_Y3U',
    youtubeUrl: 'https://www.youtube.com/watch?v=OkerUP6_Y3U',
    thumbnail: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&auto=format&fit=crop&q=80',
    description: 'पारंपरिक चाक पर मिट्टी गूंथने, सेंटरिंग करने, और मजबूत मिट्टी की हांडी/बर्तन तैयार करने की पूरी तकनीक हिंदी में।',
    keySkillsTaught: ['Clay Wedging & Kneading', 'Potter Wheel Centering', 'Wall Pulling & Thickness', 'Handi Neck & Kiln Firing']
  },
  {
    id: 'course_2',
    title: 'साड़ी और कपड़ों पर ब्लॉक प्रिंटिंग (Saree & Fabric Block Printing Part 1)',
    category: 'हथकरघा व वस्त्र प्रिंटिंग (Handloom & Textile Art)',
    instructor: 'Sri Om Traditions (श्री ओम ट्रैडिशन्स)',
    duration: '16:19',
    level: 'Intermediate',
    youtubeId: 'pr8yDXUPZw0',
    youtubeUrl: 'https://www.youtube.com/watch?v=pr8yDXUPZw0',
    thumbnail: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&auto=format&fit=crop&q=80',
    description: 'लकड़ी के नक्काशीदार ब्लॉक्स से कॉटन व सिल्क कपड़ों पर कलर पैड तैयार करने, संरेखण और सटीक ब्लॉक प्रिंटिंग की विधि।',
    keySkillsTaught: ['Color Tray & Sponge Prep', 'Teak Block Stamping', 'Pattern Alignment & Registration', 'Color Fastness & Washing']
  },
  {
    id: 'course_3',
    title: 'पारंपरिक बांस व मूंज की टोकरी निर्माण (Bamboo & Grass Basket Craft)',
    category: 'प्राकृतिक फाइबर व टोकरी निर्माण (Natural Fiber & Basketry)',
    instructor: 'P Craft Shannel (पी क्राफ्ट चैनल)',
    duration: '16:24',
    level: 'Beginner',
    youtubeId: '5dlY686nJlk',
    youtubeUrl: 'https://www.youtube.com/watch?v=5dlY686nJlk',
    thumbnail: 'https://images.unsplash.com/photo-1590736969955-71cc94801759?w=600&auto=format&fit=crop&q=80',
    description: 'बांस की तीलियां छीलना, लचीला बनाना, गोलाकार बुनाई और मजबूत किनारी (rim finishing) तैयार करने का व्यावहारिक प्रशिक्षण।',
    keySkillsTaught: ['Bamboo Splitting & Shaving', 'Base Radial Weaving', 'Vertical Stiffening', 'Rim & Handle Binding']
  },
  {
    id: 'course_4',
    title: 'सिलाई और कटिंग मास्टरक्लास (Complete Tailoring & Stitching Course Class 1)',
    category: 'परिधान एवं सिलाई कार्य (Apparel & Tailoring)',
    instructor: 'JIGYASA STITCHING (जिज्ञासा स्टिचिंग)',
    duration: '26:30',
    level: 'Beginner',
    youtubeId: 'Jv9hpPmcMMU',
    youtubeUrl: 'https://www.youtube.com/watch?v=Jv9hpPmcMMU',
    thumbnail: 'https://images.unsplash.com/photo-1528458908811-9a7f34c56e30?w=600&auto=format&fit=crop&q=80',
    description: 'सिलाई मशीन की सेटिंग, बॉबिन भरना, सीधी व गोल सिलाई, कपड़ों की कटिंग और फिनिशिंग टांके लगाने की बुनियादी से एडवांस तकनीक।',
    keySkillsTaught: ['Machine Threading & Tension', 'Straight & Curved Seams', 'Fabric Measurement & Cutting', 'Finishing & Hemming']
  },
  {
    id: 'course_5',
    title: 'SHG बही-खाता एवं पांच सूत्र प्रशिक्षण (NRLM SHG Bookkeeping & Register Training)',
    category: 'समूह प्रबंधन एवं वित्तीय साक्षरता (SHG Management & Finance)',
    instructor: 'M2 Official (एम२ ऑफिशियल - SHG ट्रेनर)',
    duration: '24:45',
    level: 'Beginner',
    youtubeId: 'ZGCMcbJ13QA',
    youtubeUrl: 'https://www.youtube.com/watch?v=ZGCMcbJ13QA',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    description: 'स्वयं सहायता समूह (SHG) के पांच सूत्र, बैठक कार्यवाही रजिस्टर, बचत व ऋण बही, रोकड़ बही (Cash Book) और बैंक लेनदेन का संधारण।',
    keySkillsTaught: ['SHG 5-Sutra Governance', 'Meeting Register Protocol', 'Savings & Loan Ledger', 'Cash Book Auditing']
  },
  {
    id: 'course_6',
    title: 'मल्टीकलर ब्लॉक प्रिंटिंग व बॉर्डर डिजाइन (Advanced Saree Block Printing Part 2)',
    category: 'हथकरघा व वस्त्र प्रिंटिंग (Handloom & Textile Art)',
    instructor: 'Sri Om Traditions (श्री ओम ट्रैडिशन्स)',
    duration: '14:52',
    level: 'Advanced',
    youtubeId: 'OjQWGpvnifM',
    youtubeUrl: 'https://www.youtube.com/watch?v=OjQWGpvnifM',
    thumbnail: 'https://images.unsplash.com/photo-1607344645866-009c320b5ab8?w=600&auto=format&fit=crop&q=80',
    description: 'दोहरे व तीहरे रंगों का सामंजस्य, बॉर्डर व पल्लू पर जटिल पैटर्न प्रिंटिंग और डाई सुखाने का सुरक्षित तरीका।',
    keySkillsTaught: ['Multi-color Registration', 'Border & Pallu Stamping', 'Pigment Fixation', 'Quality Inspection']
  }
];
