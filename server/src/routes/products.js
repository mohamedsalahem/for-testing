const express = require('express');
const router = express.Router();

const products = [
  { id: 8019, name: 'Arizona', brand: 'BIRKENSTOCK', category: 'shoes', image: 'https://photos6.spartoo.net/photos/801/8019/8019_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/801/8019/8019_150_B.jpg', price: 137.00, gender: 'women', link: '/BIRKENSTOCK-Arizona-x8019.php' },
  { id: 1562, name: 'CHUCK TAYLOR ALL STAR CORE OX', brand: 'Converse', category: 'shoes', image: 'https://photos6.spartoo.net/photos/156/1562/1562_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/156/1562/1562_150_B.jpg', price: 107.00, gender: 'women', link: '/Converse-CHUCK-TAYLOR-ALL-STAR-CORE-OX-x1562.php' },
  { id: 175733, name: 'CLASSIC', brand: 'Crocs', category: 'shoes', image: 'https://photos6.spartoo.net/photos/175/175733/175733_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/175/175733/175733_150_B.jpg', price: 83.00, gender: 'unisex', link: '/Crocs-CLASSIC-x175733.php' },
  { id: 27420951, name: 'RIO DE JANEIRO', brand: 'Cacatoès', category: 'shoes', image: 'https://photos6.spartoo.net/photos/274/27420951/27420951_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/274/27420951/27420951_150_B.jpg', price: 53.00, gender: 'women', link: '/Cacatoes-RIO-DE-JANEIRO-x27420951.php' },
  { id: 6008, name: '2750 CLASSIC', brand: 'Superga', category: 'shoes', image: 'https://photos6.spartoo.net/photos/600/6008/6008_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/600/6008/6008_150_B.jpg', price: 113.00, gender: 'women', link: '/Superga-2750-CLASSIC-x6008.php' },
  { id: 39512, name: 'Classic Slip-On', brand: 'Vans', category: 'shoes', image: 'https://photos6.spartoo.net/photos/395/39512/39512_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/395/39512/39512_150_B.jpg', price: 121.00, gender: 'unisex', link: '/Vans-Classic-Slip-On-x39512.php' },
  { id: 29130767, name: 'ASMILO', brand: 'Citrouille et Compagnie', category: 'shoes', image: 'https://photos6.spartoo.net/photos/291/29130767/29130767_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/291/29130767/29130767_150_B.jpg', price: 53.00, gender: 'children', link: '/Citrouille-et-Compagnie-ASMILO-x29130767.php' },
  { id: 22916207, name: 'MAYA', brand: 'Semerdjian', category: 'shoes', image: 'https://photos6.spartoo.net/photos/229/22916207/22916207_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/229/22916207/22916207_150_B.jpg', price: 196.00, gender: 'women', link: '/Semerdjian-MAYA-x22916207.php' },
  { id: 28720958, name: 'Blaire Black Athena', brand: 'Dr. Martens', category: 'shoes', image: 'https://photos6.spartoo.net/photos/287/28720958/28720958_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/287/28720958/28720958_150_B.jpg', price: 196.00, gender: 'women', link: '/Dr.-Martens-Blaire-Black-Athena-x28720958.php' },
  { id: 18723744, name: 'GLOBEK', brand: 'TBS', category: 'shoes', image: 'https://photos6.spartoo.net/photos/187/18723744/18723744_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/187/18723744/18723744_150_B.jpg', price: 212.00, gender: 'women', link: '/TBS-GLOBEK-x18723744.php' },
  { id: 26911085, name: 'SH1322', brand: "L'Atelier Tropézien", category: 'shoes', image: 'https://photos6.spartoo.net/photos/269/26911085/26911085_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/269/26911085/26911085_150_B.jpg', price: 90.00, gender: 'women', link: '/L-Atelier-Tropezien-SH1322-x26911085.php' },
  { id: 29191725, name: '28210-001', brand: 'Tamaris', category: 'shoes', image: 'https://photos6.spartoo.net/photos/291/29191725/29191725_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/291/29191725/29191725_150_B.jpg', price: 121.00, gender: 'women', link: '/Tamaris-28210-001-x29191725.php' },
  { id: 29035619, name: 'YSMINA', brand: 'Betty London', category: 'clothes', image: 'https://photos6.spartoo.net/photos/290/29035619/29035619_350_B.jpg', price: 61.00, gender: 'women', link: '/Betty-London-YSMINA-x29035619.php' },
  { id: 28730438, name: 'LE VRAI 4.0 CLAUDE', brand: 'K-Way', category: 'clothes', image: 'https://photos6.spartoo.net/photos/287/28730438/28730438_350_B.jpg', price: 212.00, gender: 'men', link: '/K-Way-LE-VRAI-4.0-CLAUDE-x28730438.php' },
  { id: 30896475, name: 'TShirtRN 3P Classic', brand: 'BOSS', category: 'clothes', image: 'https://photos6.spartoo.net/photos/308/30896475/30896475_350_B.jpg', price: 68.00, gender: 'men', link: '/BOSS-TShirtRN-3P-Classic-x30896475.php' },
  { id: 24250910, name: 'SS ORIGINAL HM TEE', brand: "Levi's", category: 'clothes', image: 'https://photos6.spartoo.net/photos/242/24250910/24250910_350_B.jpg', price: 38.00, gender: 'men', link: '/Levi-s-SS-ORIGINAL-HM-TEE-x24250910.php' },
  { id: 4700380, name: 'SYTRO', brand: 'Teddy Smith', category: 'clothes', image: 'https://photos6.spartoo.net/photos/470/4700380/4700380_350_B.jpg', price: 61.00, gender: 'men', link: '/Teddy-Smith-SYTRO-x4700380.php' },
  { id: 28864899, name: 'ONLFRY', brand: 'Only', category: 'clothes', image: 'https://photos6.spartoo.net/photos/288/28864899/28864899_350_B.jpg', price: 91.00, gender: 'women', link: '/Only-ONLFRY-x28864899.php' },
  { id: 30896369, name: 'JJELOGO TEE SS', brand: 'Jack & Jones', category: 'clothes', image: 'https://photos6.spartoo.net/photos/308/30896369/30896369_350_B.jpg', price: 20.00, gender: 'men', link: '/Jack-ET-Jones-JJELOGO-TEE-SS-x30896369.php' },
  { id: 291879, name: 'SLIM FIT TWIN TIPPED', brand: 'Fred Perry', category: 'clothes', image: 'https://photos6.spartoo.net/photos/291/291879/291879_350_B.jpg', price: 151.00, gender: 'men', link: '/Fred-Perry-SLIM-FIT-TWIN-TIPPED-x291879.php' },
  { id: 30725548, name: 'TEE X3', brand: 'Tommy Hilfiger', category: 'clothes', image: 'https://photos6.spartoo.net/photos/307/30725548/30725548_350_B.jpg', price: 75.00, gender: 'men', link: '/Tommy-Hilfiger-TEE-X3-x30725548.php' },
  { id: 3399568, name: 'EFLOMU', brand: 'BOTD', category: 'clothes', image: 'https://photos6.spartoo.net/photos/339/3399568/3399568_350_B.jpg', price: 20.00, gender: 'men', link: '/BOTD-EFLOMU-x3399568.php' },
  { id: 28731316, name: 'EVERYDAY SOLID VOLLEY 15', brand: 'Quiksilver', category: 'clothes', image: 'https://photos6.spartoo.net/photos/287/28731316/28731316_350_B.jpg', price: 46.00, gender: 'men', link: '/Quiksilver-EVERYDAY-SOLID-VOLLEY-15-x28731316.php' },
  { id: 19052163, name: 'ONSPLY', brand: 'Only & Sons', category: 'clothes', image: 'https://photos6.spartoo.net/photos/190/19052163/19052163_350_B.jpg', price: 53.00, gender: 'men', link: '/Only-ET-Sons-ONSPLY-x19052163.php' },
];

router.get('/', (req, res) => {
  let result = [...products];
  const { gender, category, brand, search } = req.query;

  if (gender) result = result.filter((p) => p.gender === gender);
  if (category) result = result.filter((p) => p.category === category);
  if (brand) result = result.filter((p) => p.brand.toLowerCase().includes(brand.toLowerCase()));
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((p) =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
  }

  res.json(result);
});

router.get('/:id', (req, res) => {
  const product = products.find((p) => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

module.exports = router;
