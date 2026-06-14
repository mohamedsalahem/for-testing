const express = require('express');
const router = express.Router();

const banners = [
  {
    id: 1,
    image: '/images/home_sacs.webp',
    imageMobile: '/images/home_sacs_m.webp',
    title: 'Bags',
    subtitle: 'Hand bags, Messenger bags, Rucksacks...',
    buttonText: 'See all',
    buttonColor: '#ff6255',
    link: '/bags',
  },
  {
    id: 2,
    image: '/images/home_brand_940.webp',
    imageMobile: '/images/home_brand_940_m.webp',
    title: 'Dream in Green',
    subtitle: 'some items that you can\'t resist',
    buttonText: 'Shop',
    buttonColor: '#00d29f',
    link: '/Dream-in-Green-b940.php',
  },
  {
    id: 3,
    image: '/images/home_brand_58890.webp',
    imageMobile: '/images/home_brand_58890_m.webp',
    title: 'EMINENCE',
    subtitle: 'this season\'s must-have items',
    buttonText: 'Shop',
    buttonColor: '#224f51',
    link: '/Eminence-b58890.php',
  },
  {
    id: 4,
    image: null,
    imageMobile: null,
    title: 'Moony Mood',
    subtitle: 'The new collection has arrived!',
    buttonText: 'Shop',
    buttonColor: '#ff6255',
    link: '/Moony-Mood-b551.php',
  },
  {
    id: 5,
    image: null,
    imageMobile: null,
    title: 'Carlington',
    subtitle: 'to be completely on-trend',
    buttonText: 'Shop',
    buttonColor: '#17386e',
    link: '/Carlington-b472.php',
  },
];

const influencers = [
  { id: 1, image: '/images/home/influence/30726250.webp', username: 'alexandra.lauclair', brand: 'Moony Mood', link: '/Moony-Mood-EDEN-x30726250.php' },
  { id: 2, image: '/images/home/influence/29991981.webp', username: 'laurine__br', brand: 'adidas', link: '/adidas-adizero-Evo-SL-W-x29991981.php' },
  { id: 3, image: '/images/home/influence/6931825.webp', username: 'rodrigocnj', brand: 'Casual Attitude', link: '#', hasVideo: true },
  { id: 4, image: '/images/home/influence/30931076.webp', username: 'urbanblueville', brand: 'Vivienne Westwood', link: '/Vivienne-Westwood-BELLE-HEART-FRAME-PURSE-x30931076.php' },
  { id: 5, image: '/images/home/influence/31293292.webp', username: 'thuvnn', brand: 'Vagabond Shoemakers', link: '#', hasVideo: true },
  { id: 6, image: '/images/home/influence/31020216.webp', username: 'alinaal.jpg', brand: '', link: '' },
  { id: 7, image: '/images/home/influence/27372143.webp', username: 'its.finnii', brand: 'Havaianas', link: '#', hasVideo: true },
  { id: 8, image: '/images/home/influence/31112301.webp', username: 'agulax', brand: '', link: '' },
];

const trends = [
  { id: 33232, title: 'Sporty spirit', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33232.jpg' },
  { id: 33184, title: 'Summer fashion', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33184.jpg' },
  { id: 33136, title: 'Striped clothing', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33136.jpg' },
  { id: 33088, title: 'Boho style', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33088.jpg' },
  { id: 33040, title: 'Flower mania', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33040.jpg' },
  { id: 32992, title: '90s minimalist', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32992.jpg' },
  { id: 32944, title: 'Polka dots', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32944.jpg' },
  { id: 32896, title: 'Sunny days', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32896.jpg' },
  { id: 32848, title: 'Urban touch', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32848.jpg' },
  { id: 32800, title: 'Graphics', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32800.jpg' },
];

const carouselProducts = [
  { id: 8019, name: 'Arizona', brand: 'BIRKENSTOCK', image: 'https://photos6.spartoo.net/photos/801/8019/8019_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/801/8019/8019_150_B.jpg', price: 137.00, link: '/BIRKENSTOCK-Arizona-x8019.php' },
  { id: 1562, name: 'CHUCK TAYLOR ALL STAR CORE OX', brand: 'Converse', image: 'https://photos6.spartoo.net/photos/156/1562/1562_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/156/1562/1562_150_B.jpg', price: 107.00, link: '/Converse-CHUCK-TAYLOR-ALL-STAR-CORE-OX-x1562.php' },
  { id: 175733, name: 'CLASSIC', brand: 'Crocs', image: 'https://photos6.spartoo.net/photos/175/175733/175733_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/175/175733/175733_150_B.jpg', price: 83.00, link: '/Crocs-CLASSIC-x175733.php' },
  { id: 27420951, name: 'RIO DE JANEIRO', brand: 'Cacatoès', image: 'https://photos6.spartoo.net/photos/274/27420951/27420951_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/274/27420951/27420951_150_B.jpg', price: 53.00, link: '/Cacatoes-RIO-DE-JANEIRO-x27420951.php' },
  { id: 6008, name: '2750 CLASSIC', brand: 'Superga', image: 'https://photos6.spartoo.net/photos/600/6008/6008_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/600/6008/6008_150_B.jpg', price: 113.00, link: '/Superga-2750-CLASSIC-x6008.php' },
  { id: 39512, name: 'Classic Slip-On', brand: 'Vans', image: 'https://photos6.spartoo.net/photos/395/39512/39512_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/395/39512/39512_150_B.jpg', price: 121.00, link: '/Vans-Classic-Slip-On-x39512.php' },
  { id: 29130767, name: 'ASMILO', brand: 'Citrouille et Compagnie', image: 'https://photos6.spartoo.net/photos/291/29130767/29130767_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/291/29130767/29130767_150_B.jpg', price: 53.00, link: '/Citrouille-et-Compagnie-ASMILO-x29130767.php' },
  { id: 22916207, name: 'MAYA', brand: 'Semerdjian', image: 'https://photos6.spartoo.net/photos/229/22916207/22916207_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/229/22916207/22916207_150_B.jpg', price: 196.00, link: '/Semerdjian-MAYA-x22916207.php' },
  { id: 28720958, name: 'Blaire Black Athena', brand: 'Dr. Martens', image: 'https://photos6.spartoo.net/photos/287/28720958/28720958_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/287/28720958/28720958_150_B.jpg', price: 196.00, link: '/Dr.-Martens-Blaire-Black-Athena-x28720958.php' },
  { id: 18723744, name: 'GLOBEK', brand: 'TBS', image: 'https://photos6.spartoo.net/photos/187/18723744/18723744_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/187/18723744/18723744_150_B.jpg', price: 212.00, link: '/TBS-GLOBEK-x18723744.php' },
  { id: 26911085, name: 'SH1322', brand: 'L\'Atelier Tropézien', image: 'https://photos6.spartoo.net/photos/269/26911085/26911085_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/269/26911085/26911085_150_B.jpg', price: 90.00, link: '/L-Atelier-Tropezien-SH1322-x26911085.php' },
  { id: 29191725, name: '28210-001', brand: 'Tamaris', image: 'https://photos6.spartoo.net/photos/291/29191725/29191725_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/291/29191725/29191725_150_B.jpg', price: 121.00, link: '/Tamaris-28210-001-x29191725.php' },
];

const carouselClothes = [
  { id: 29035619, name: 'YSMINA', brand: 'Betty London', image: 'https://photos6.spartoo.net/photos/290/29035619/29035619_350_B.jpg', price: 61.00, link: '/Betty-London-YSMINA-x29035619.php' },
  { id: 28730438, name: 'LE VRAI 4.0 CLAUDE', brand: 'K-Way', image: 'https://photos6.spartoo.net/photos/287/28730438/28730438_350_B.jpg', price: 212.00, link: '/K-Way-LE-VRAI-4.0-CLAUDE-x28730438.php' },
  { id: 30896475, name: 'TShirtRN 3P Classic', brand: 'BOSS', image: 'https://photos6.spartoo.net/photos/308/30896475/30896475_350_B.jpg', price: 68.00, link: '/BOSS-TShirtRN-3P-Classic-x30896475.php' },
  { id: 24250910, name: 'SS ORIGINAL HM TEE', brand: 'Levi\'s', image: 'https://photos6.spartoo.net/photos/242/24250910/24250910_350_B.jpg', price: 38.00, link: '/Levi-s-SS-ORIGINAL-HM-TEE-x24250910.php' },
  { id: 4700380, name: 'SYTRO', brand: 'Teddy Smith', image: 'https://photos6.spartoo.net/photos/470/4700380/4700380_350_B.jpg', price: 61.00, link: '/Teddy-Smith-SYTRO-x4700380.php' },
  { id: 28864899, name: 'ONLFRY', brand: 'Only', image: 'https://photos6.spartoo.net/photos/288/28864899/28864899_350_B.jpg', price: 91.00, link: '/Only-ONLFRY-x28864899.php' },
  { id: 30896369, name: 'JJELOGO TEE SS', brand: 'Jack & Jones', image: 'https://photos6.spartoo.net/photos/308/30896369/30896369_350_B.jpg', price: 20.00, link: '/Jack-ET-Jones-JJELOGO-TEE-SS-x30896369.php' },
  { id: 291879, name: 'SLIM FIT TWIN TIPPED', brand: 'Fred Perry', image: 'https://photos6.spartoo.net/photos/291/291879/291879_350_B.jpg', price: 151.00, link: '/Fred-Perry-SLIM-FIT-TWIN-TIPPED-x291879.php' },
  { id: 30725548, name: 'TEE X3', brand: 'Tommy Hilfiger', image: 'https://photos6.spartoo.net/photos/307/30725548/30725548_350_B.jpg', price: 75.00, link: '/Tommy-Hilfiger-TEE-X3-x30725548.php' },
  { id: 3399568, name: 'EFLOMU', brand: 'BOTD', image: 'https://photos6.spartoo.net/photos/339/3399568/3399568_350_B.jpg', price: 20.00, link: '/BOTD-EFLOMU-x3399568.php' },
  { id: 28731316, name: 'EVERYDAY SOLID VOLLEY 15', brand: 'Quiksilver', image: 'https://photos6.spartoo.net/photos/287/28731316/28731316_350_B.jpg', price: 46.00, link: '/Quiksilver-EVERYDAY-SOLID-VOLLEY-15-x28731316.php' },
  { id: 19052163, name: 'ONSPLY', brand: 'Only & Sons', image: 'https://photos6.spartoo.net/photos/190/19052163/19052163_350_B.jpg', price: 53.00, link: '/Only-ET-Sons-ONSPLY-x19052163.php' },
];

const brands = [
  { id: 671, name: 'Patagonia', image: 'newsletter/marques/confidences/671.jpg', link: '/Patagonia-b671.php' },
  { id: 1483, name: 'Jack & Jones', image: 'newsletter/marques/confidences/1483.jpg', link: '/Jack-ET-Jones-b1483.php' },
  { id: 579, name: 'Nat et Nin', image: 'newsletter/marques/confidences/579.jpg', link: '/Nat-et-Nin-b579.php' },
  { id: 30499, name: 'Polo Ralph Lauren', image: 'newsletter/marques/confidences/30499.jpg', link: '/Ralph-Lauren-st-11220-0.php' },
  { id: 30501, name: 'Lauren Ralph Lauren', image: 'newsletter/marques/confidences/30501.jpg', link: '/Ralph-Lauren-st-11220-0.php' },
  { id: 1500, name: 'Only', image: 'newsletter/marques/confidences/1500.jpg', link: '/Only-b1500.php' },
  { id: 2430, name: 'K-Way', image: 'newsletter/marques/confidences/2430.jpg', link: '/K-Way-b2430.php' },
  { id: 59002, name: 'Coach', image: 'newsletter/marques/confidences/59002.jpg', link: '/Coach-b59002.php' },
  { id: 775, name: 'Guess', image: 'newsletter/marques/confidences/775.jpg', link: '/Guess-b775.php' },
  { id: 95, name: 'Levi\'s', image: 'newsletter/marques/confidences/95.jpg', link: '/Levi-s-b95.php' },
  { id: 627, name: 'The North Face', image: 'newsletter/marques/confidences/627.jpg', link: '/The-North-Face-b627.php' },
  { id: 59834, name: 'LANCASTER', image: 'newsletter/marques/confidences/59834.jpg', link: '/LANCASTER-b59834.php' },
];

const brands2 = [
  { id: 118, name: 'Les Tropeziennes par M.Belarbi', image: 'newsletter/marques/confidences/118.jpg', link: '/Les-Tropeziennes-par-M.Belarbi-b118.php' },
  { id: 409, name: 'UGG', image: 'newsletter/marques/confidences/409.jpg', link: '/UGG-b409.php' },
  { id: 2, name: 'adidas', image: 'newsletter/marques/confidences/2.jpg', link: '/adidas.php' },
  { id: 52, name: 'Vans', image: 'newsletter/marques/confidences/52.jpg', link: '/Vans-b52.php' },
  { id: 70, name: 'Skechers', image: 'newsletter/marques/confidences/70.jpg', link: '/skechers.php' },
  { id: 21, name: 'Clarks', image: 'newsletter/marques/confidences/21.jpg', link: '/Clarks-b21.php' },
  { id: 508, name: 'Crocs', image: 'newsletter/marques/confidences/508.jpg', link: '/Crocs-b508.php' },
  { id: 5, name: 'Converse', image: 'newsletter/marques/confidences/5.jpg', link: '/Converse-b5.php' },
  { id: 16, name: 'Aigle', image: 'newsletter/marques/confidences/16.jpg', link: '/Aigle-b16.php' },
  { id: 103, name: 'Timberland', image: 'newsletter/marques/confidences/103.jpg', link: '/Timberland-b103.php' },
  { id: 337, name: 'New Balance', image: 'newsletter/marques/confidences/337.jpg', link: '/New-Balance-b337.php' },
  { id: 88139, name: 'ALOHAS', image: 'newsletter/marques/confidences/88139.jpg', link: '/ALOHAS-b88139.php' },
  { id: 76, name: 'Dr. Martens', image: 'newsletter/marques/confidences/76.jpg', link: '/Dr.-Martens-b76.php' },
  { id: 63, name: 'Asics', image: 'newsletter/marques/confidences/63.jpg', link: '/Asics-b63.php' },
  { id: 61485, name: 'Semerdjian', image: 'newsletter/marques/confidences/61485.jpg', link: '/Semerdjian-b61485.php' },
  { id: 97, name: 'BIRKENSTOCK', image: 'https://imgext.spartoo.net/images/mobile/home/carousel_brand_97.jpg', link: '/birkenstock.php' },
];

router.get('/carousels', (req, res) => {
  res.json({ influencers, trends, carouselProducts, carouselClothes });
});

router.get('/banners', (req, res) => {
  res.json(banners);
});

router.get('/brands', (req, res) => {
  res.json({ brands, brands2 });
});

router.get('/trends', (req, res) => {
  res.json(trends);
});

module.exports = router;
