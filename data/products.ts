export type Category = 'Laptops' | 'Smartphones' | 'Audio' | 'Periféricos' | 'Smart Home' | 'Componentes';

export interface ProductVariant {
  color: string;
  storage?: string;
  ram?: string;
  priceDelta: number;
  sku: string;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  stock: number;
  sku: string;
  image: string;
  gallery: string[];
  badge?: string;
  description: string;
  highlights: string[];
  specs: Record<string, string>;
  variants: ProductVariant[];
  refurbished?: boolean;
}

const photo = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const products: Product[] = [
  {
    id: 'kv-lap-01', slug: 'zenbook-14-oled', name: 'Zenbook 14 OLED', brand: 'ASUS', category: 'Laptops',
    price: 4299, oldPrice: 4899, rating: 4.9, reviews: 128, stock: 8, sku: 'KVH-ASU-ZB14',
    image: photo('photo-1496181133206-80ce9b88a853'), gallery: [photo('photo-1496181133206-80ce9b88a853'), photo('photo-1517336714731-489689fd1ca8'), photo('photo-1498050108023-c5249f4df085')], badge: 'Más vendido',
    description: 'Potencia profesional en un diseño ultraligero. Su pantalla OLED 2.8K hace que cada proyecto, película y videollamada se vea extraordinaria.',
    highlights: ['OLED 2.8K con negros perfectos', 'Hasta 15 h de autonomía', 'Ligera: 1.2 kg'],
    specs: { Procesador: 'Intel Core Ultra 7 155H', Pantalla: '14” OLED 2.8K · 120 Hz', Memoria: '16 GB LPDDR5X', Almacenamiento: 'SSD NVMe 1 TB', Gráficos: 'Intel Arc integrados', Batería: '75 Wh · USB-C 65 W', Peso: '1.2 kg', Garantía: '12 meses' },
    variants: [{ color: 'Azul niebla', ram: '16 GB', storage: '1 TB', priceDelta: 0, sku: 'KVH-ASU-ZB14-BL' }, { color: 'Gris jade', ram: '16 GB', storage: '1 TB', priceDelta: 100, sku: 'KVH-ASU-ZB14-GR' }]
  },
  {
    id: 'kv-lap-02', slug: 'macbook-air-13-m3', name: 'MacBook Air 13” M3', brand: 'Apple', category: 'Laptops',
    price: 4899, oldPrice: 5299, rating: 4.9, reviews: 96, stock: 6, sku: 'KVH-APL-MBA13',
    image: photo('photo-1517336714731-489689fd1ca8'), gallery: [photo('photo-1517336714731-489689fd1ca8'), photo('photo-1496181133206-80ce9b88a853'), photo('photo-1498050108023-c5249f4df085')], badge: 'Nuevo',
    description: 'Todo lo que necesitas, en cualquier lugar. El chip M3 lleva la productividad y la creatividad a un nuevo nivel con un diseño silencioso y delgado.',
    highlights: ['Chip Apple M3', 'Hasta 18 h de batería', 'Diseño sin ventilador'],
    specs: { Procesador: 'Apple M3 · CPU 8 núcleos', Pantalla: '13.6” Liquid Retina', Memoria: '8 GB unificada', Almacenamiento: 'SSD 512 GB', Gráficos: 'GPU 10 núcleos', Cámara: '1080p FaceTime HD', Peso: '1.24 kg', Garantía: '12 meses' },
    variants: [{ color: 'Medianoche', ram: '8 GB', storage: '512 GB', priceDelta: 0, sku: 'KVH-APL-MBA13-MN' }, { color: 'Starlight', ram: '8 GB', storage: '512 GB', priceDelta: 0, sku: 'KVH-APL-MBA13-ST' }]
  },
  {
    id: 'kv-lap-03', slug: 'legion-slim-5-16', name: 'Legion Slim 5 16”', brand: 'Lenovo', category: 'Laptops',
    price: 5799, oldPrice: 6299, rating: 4.8, reviews: 74, stock: 4, sku: 'KVH-LNV-LS516',
    image: photo('photo-1593642632823-8f785ba67e45'), gallery: [photo('photo-1593642632823-8f785ba67e45'), photo('photo-1593642632559-0c6d3fc62b89'), photo('photo-1593642634367-d91a135587b5')], badge: 'Potencia gamer',
    description: 'Rendimiento de escritorio que puedes llevar contigo. Gráficos dedicados y refrigeración avanzada para jugar y crear sin límites.',
    highlights: ['GeForce RTX 4060', 'Pantalla 165 Hz', 'Teclado RGB por zonas'],
    specs: { Procesador: 'AMD Ryzen 7 7840HS', Pantalla: '16” WQXGA IPS · 165 Hz', Memoria: '16 GB DDR5', Almacenamiento: 'SSD NVMe 1 TB', Gráficos: 'NVIDIA GeForce RTX 4060 8 GB', Batería: '80 Wh', Peso: '2.4 kg', Garantía: '12 meses' },
    variants: [{ color: 'Storm grey', ram: '16 GB', storage: '1 TB', priceDelta: 0, sku: 'KVH-LNV-LS516-GR' }, { color: 'Storm grey', ram: '32 GB', storage: '1 TB', priceDelta: 500, sku: 'KVH-LNV-LS516-32' }]
  },
  {
    id: 'kv-phn-01', slug: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', brand: 'Samsung', category: 'Smartphones',
    price: 4699, oldPrice: 5199, rating: 4.9, reviews: 203, stock: 10, sku: 'KVH-SAM-S24U',
    image: photo('photo-1598327105666-5bc7f4a14356'), gallery: [photo('photo-1598327105666-5bc7f4a14356'), photo('photo-1511707171634-5f897ff02aa9'), photo('photo-1592899677977-9c10ca588bbd')], badge: 'Ahorra S/ 500',
    description: 'Una cámara extraordinaria, Galaxy AI y un S Pen integrado. Hecho para capturar, crear y resolver más desde la palma de tu mano.',
    highlights: ['Cámara principal de 200 MP', 'Galaxy AI integrado', 'S Pen incluido'],
    specs: { Procesador: 'Snapdragon 8 Gen 3 for Galaxy', Pantalla: '6.8” Dynamic AMOLED 2X · 120 Hz', Memoria: '12 GB RAM', Almacenamiento: '256 GB', Cámaras: '200 MP + 50 MP + 12 MP + 10 MP', Batería: '5,000 mAh · 45 W', Resistencia: 'IP68', Garantía: '12 meses' },
    variants: [{ color: 'Titanium Black', storage: '256 GB', ram: '12 GB', priceDelta: 0, sku: 'KVH-SAM-S24U-TB' }, { color: 'Titanium Violet', storage: '512 GB', ram: '12 GB', priceDelta: 400, sku: 'KVH-SAM-S24U-TV' }]
  },
  {
    id: 'kv-phn-02', slug: 'iphone-15-pro', name: 'iPhone 15 Pro', brand: 'Apple', category: 'Smartphones',
    price: 4899, oldPrice: 5399, rating: 4.8, reviews: 156, stock: 5, sku: 'KVH-APL-IP15P',
    image: photo('photo-1511707171634-5f897ff02aa9'), gallery: [photo('photo-1511707171634-5f897ff02aa9'), photo('photo-1592899677977-9c10ca588bbd'), photo('photo-1598327105666-5bc7f4a14356')],
    description: 'Titanio ligero, chip A17 Pro y una cámara que convierte cada momento en una historia. Rendimiento profesional, en un formato cómodo.',
    highlights: ['Diseño de titanio', 'Video 4K ProRes', 'Botón de acción personalizable'],
    specs: { Procesador: 'Apple A17 Pro', Pantalla: '6.1” Super Retina XDR OLED', Memoria: '8 GB', Almacenamiento: '256 GB', Cámaras: '48 MP principal + ultra gran angular + teleobjetivo 3x', Batería: 'USB-C · MagSafe', Resistencia: 'IP68', Garantía: '12 meses' },
    variants: [{ color: 'Titanio natural', storage: '256 GB', ram: '8 GB', priceDelta: 0, sku: 'KVH-APL-IP15P-NT' }, { color: 'Titanio azul', storage: '256 GB', ram: '8 GB', priceDelta: 100, sku: 'KVH-APL-IP15P-BL' }]
  },
  {
    id: 'kv-phn-03', slug: 'pixel-8a', name: 'Pixel 8a', brand: 'Google', category: 'Smartphones',
    price: 1899, oldPrice: 2099, rating: 4.7, reviews: 89, stock: 12, sku: 'KVH-GOO-PX8A',
    image: photo('photo-1592899677977-9c10ca588bbd'), gallery: [photo('photo-1592899677977-9c10ca588bbd'), photo('photo-1511707171634-5f897ff02aa9'), photo('photo-1598327105666-5bc7f4a14356')], badge: 'Gran valor',
    description: 'La magia de Google en un teléfono compacto. Fotografía computacional, funciones inteligentes y años de actualizaciones incluidos.',
    highlights: ['Google Tensor G3', 'Funciones de IA para fotos', '7 años de actualizaciones'],
    specs: { Procesador: 'Google Tensor G3', Pantalla: '6.1” OLED · 120 Hz', Memoria: '8 GB RAM', Almacenamiento: '128 GB', Cámaras: '64 MP principal + 13 MP ultra gran angular', Batería: '4,492 mAh · carga inalámbrica', Resistencia: 'IP67', Garantía: '12 meses' },
    variants: [{ color: 'Obsidiana', storage: '128 GB', ram: '8 GB', priceDelta: 0, sku: 'KVH-GOO-PX8A-OB' }, { color: 'Aloe', storage: '128 GB', ram: '8 GB', priceDelta: 0, sku: 'KVH-GOO-PX8A-AL' }]
  },
  {
    id: 'kv-aud-01', slug: 'sony-wh-1000xm5', name: 'WH-1000XM5', brand: 'Sony', category: 'Audio',
    price: 1399, oldPrice: 1599, rating: 4.9, reviews: 312, stock: 14, sku: 'KVH-SON-XM5',
    image: photo('photo-1505740420928-5e560c06d30e'), gallery: [photo('photo-1505740420928-5e560c06d30e'), photo('photo-1505740106531-9209c14a8426'), photo('photo-1484704849700-f032a568e944')], badge: 'Top audio',
    description: 'Silencio donde lo necesitas y sonido que te envuelve. La cancelación de ruido líder de Sony se adapta a cada momento.',
    highlights: ['Cancelación de ruido avanzada', 'Hasta 30 h de batería', 'Carga rápida USB-C'],
    specs: { Tipo: 'Over-ear inalámbrico', Cancelación: 'ANC con 8 micrófonos', Audio: 'LDAC · DSEE Extreme', Autonomía: 'Hasta 30 horas', Conectividad: 'Bluetooth 5.2 · multipunto', Peso: '250 g', Micrófono: 'Beamforming para llamadas', Garantía: '12 meses' },
    variants: [{ color: 'Negro', priceDelta: 0, sku: 'KVH-SON-XM5-BK' }, { color: 'Plata', priceDelta: 0, sku: 'KVH-SON-XM5-SL' }]
  },
  {
    id: 'kv-aud-02', slug: 'airpods-pro-2-usbc', name: 'AirPods Pro 2 USB-C', brand: 'Apple', category: 'Audio',
    price: 1099, oldPrice: 1199, rating: 4.8, reviews: 244, stock: 9, sku: 'KVH-APL-APP2',
    image: photo('photo-1606220945770-b5b6c2c55bf1'), gallery: [photo('photo-1606220945770-b5b6c2c55bf1'), photo('photo-1600294037681-c80b4cb5b434'), photo('photo-1484704849700-f032a568e944')],
    description: 'Audio adaptativo que fluye contigo. Cancelación activa, modo ambiente y audio espacial en unos audífonos hechos para todo el día.',
    highlights: ['Cancelación activa de ruido', 'Audio espacial personalizado', 'Estuche USB-C con MagSafe'],
    specs: { Chip: 'Apple H2', Audio: 'ANC · modo ambiente adaptativo', Autonomía: 'Hasta 6 h · 30 h con estuche', Conectividad: 'Bluetooth 5.3', Resistencia: 'IP54', Estuche: 'USB-C · MagSafe · parlante', Compatibilidad: 'iOS, iPadOS, macOS y Bluetooth', Garantía: '12 meses' },
    variants: [{ color: 'Blanco', priceDelta: 0, sku: 'KVH-APL-APP2-WH' }]
  },
  {
    id: 'kv-aud-03', slug: 'jbl-flip-6', name: 'Flip 6', brand: 'JBL', category: 'Audio',
    price: 499, oldPrice: 599, rating: 4.7, reviews: 118, stock: 20, sku: 'KVH-JBL-FLIP6',
    image: photo('photo-1608043152269-423dbba4e7e1'), gallery: [photo('photo-1608043152269-423dbba4e7e1'), photo('photo-1589003077984-894e133dabab'), photo('photo-1505740420928-5e560c06d30e')], badge: 'Resistente al agua',
    description: 'Tu banda sonora, en cualquier plan. Sonido JBL Pro, graves potentes y protección IP67 para llevarla sin preocupaciones.',
    highlights: ['Sonido JBL Pro', 'Resistencia IP67', '12 h de reproducción'],
    specs: { Potencia: '30 W RMS', Audio: 'Woofer + tweeter independientes', Autonomía: 'Hasta 12 horas', Conectividad: 'Bluetooth 5.1', Resistencia: 'IP67 al agua y polvo', Carga: 'USB-C · 2.5 h', Dimensiones: '178 × 68 × 72 mm', Garantía: '12 meses' },
    variants: [{ color: 'Negro', priceDelta: 0, sku: 'KVH-JBL-FLIP6-BK' }, { color: 'Azul', priceDelta: 0, sku: 'KVH-JBL-FLIP6-BL' }]
  },
  {
    id: 'kv-per-01', slug: 'mx-keys-mini', name: 'MX Keys Mini', brand: 'Logitech', category: 'Periféricos',
    price: 449, oldPrice: 499, rating: 4.8, reviews: 102, stock: 16, sku: 'KVH-LOG-MXKM',
    image: photo('photo-1511467687858-23d96c32e4ae'), gallery: [photo('photo-1511467687858-23d96c32e4ae'), photo('photo-1587829741301-dc798b83add3'), photo('photo-1527814050087-3793815479db')],
    description: 'Escribe con precisión en un teclado compacto que libera espacio en tu escritorio. Teclas retroiluminadas inteligentes y conexión con hasta tres equipos.',
    highlights: ['Teclas Perfect Stroke', 'Retroiluminación inteligente', 'Hasta 10 días de batería'],
    specs: { Diseño: 'Compacto 75% · español', Conexión: 'Bluetooth Low Energy · Logi Bolt', Dispositivos: 'Hasta 3 equipos', Batería: 'Hasta 10 días con retroiluminación', Carga: 'USB-C', Compatibilidad: 'Windows, macOS, Linux, iOS, Android', Funciones: 'Dictado · emoji · mute', Garantía: '12 meses' },
    variants: [{ color: 'Grafito', priceDelta: 0, sku: 'KVH-LOG-MXKM-GR' }, { color: 'Rosa', priceDelta: 0, sku: 'KVH-LOG-MXKM-RO' }]
  },
  {
    id: 'kv-per-02', slug: 'g-pro-x-superlight-2', name: 'G Pro X Superlight 2', brand: 'Logitech G', category: 'Periféricos',
    price: 599, oldPrice: 699, rating: 4.9, reviews: 87, stock: 7, sku: 'KVH-LOG-GPX2',
    image: photo('photo-1527814050087-3793815479db'), gallery: [photo('photo-1527814050087-3793815479db'), photo('photo-1615663245857-ac93bb7c39e7'), photo('photo-1511467687858-23d96c32e4ae')], badge: 'Pro choice',
    description: 'El mouse inalámbrico de competición, perfeccionado. Precisión HERO 2, respuesta LIGHTFORCE y menos de 60 gramos.',
    highlights: ['Menos de 60 g', 'Sensor HERO 2 de 32K DPI', 'LIGHTSPEED 2 kHz'],
    specs: { Sensor: 'HERO 2 · hasta 32,000 DPI', Switches: 'LIGHTFORCE híbridos', Conexión: 'LIGHTSPEED inalámbrica', Tasa: 'Hasta 2,000 Hz', Peso: '< 60 g', Batería: 'Hasta 95 h', Botones: '5 programables', Garantía: '12 meses' },
    variants: [{ color: 'Negro', priceDelta: 0, sku: 'KVH-LOG-GPX2-BK' }, { color: 'Blanco', priceDelta: 0, sku: 'KVH-LOG-GPX2-WH' }]
  },
  {
    id: 'kv-per-03', slug: 'monitor-lg-ultragear-27', name: 'UltraGear 27” QHD', brand: 'LG', category: 'Periféricos',
    price: 1499, oldPrice: 1699, rating: 4.8, reviews: 64, stock: 5, sku: 'KVH-LG-UG27',
    image: photo('photo-1527443224154-c4a3942d3acf'), gallery: [photo('photo-1527443224154-c4a3942d3acf'), photo('photo-1527443224154-c4a3942d3acf'), photo('photo-1498050108023-c5249f4df085')],
    description: 'Más detalle, más fluidez. Un monitor QHD de 27 pulgadas con 180 Hz para competir y trabajar con espacio de sobra.',
    highlights: ['QHD 2560 × 1440', '180 Hz y 1 ms', 'Compatible con G-SYNC'],
    specs: { Panel: '27” IPS QHD', Resolución: '2560 × 1440', Frecuencia: '180 Hz', Respuesta: '1 ms GtG', Sincronización: 'FreeSync Premium · G-SYNC Compatible', Puertos: '2× HDMI · DisplayPort · salida de audio', Soporte: 'Altura, inclinación y pivote', Garantía: '12 meses' },
    variants: [{ color: 'Negro', priceDelta: 0, sku: 'KVH-LG-UG27-BK' }]
  },
  {
    id: 'kv-smh-01', slug: 'echo-dot-5-generacion', name: 'Echo Dot (5.ª gen)', brand: 'Amazon', category: 'Smart Home',
    price: 229, oldPrice: 279, rating: 4.7, reviews: 164, stock: 22, sku: 'KVH-AMZ-ED5',
    image: photo('photo-1543512214-318c7553f230'), gallery: [photo('photo-1543512214-318c7553f230'), photo('photo-1608043152269-423dbba4e7e1'), photo('photo-1558089687-f282ffcbc126')], badge: 'Oferta flash',
    description: 'Controla tu música, rutinas y dispositivos compatibles con solo pedirlo. Sonido más claro y sensores de temperatura integrados.',
    highlights: ['Alexa integrada', 'Sensor de temperatura', 'Control de hogar inteligente'],
    specs: { Audio: 'Parlante frontal de 1.73”', Conectividad: 'Wi-Fi · Bluetooth · Matter', Sensores: 'Temperatura · ultrasonido', Asistente: 'Amazon Alexa', Controles: 'Botón de privacidad de micrófono', Dimensiones: '100 × 100 × 89 mm', Alimentación: 'Adaptador 15 W', Garantía: '12 meses' },
    variants: [{ color: 'Azul marino', priceDelta: 0, sku: 'KVH-AMZ-ED5-NV' }, { color: 'Blanco', priceDelta: 0, sku: 'KVH-AMZ-ED5-WH' }]
  },
  {
    id: 'kv-smh-02', slug: 'kit-luces-wiz-color', name: 'Kit de luces WiZ Color', brand: 'WiZ', category: 'Smart Home',
    price: 189, oldPrice: 239, rating: 4.6, reviews: 58, stock: 18, sku: 'KVH-WIZ-KIT3',
    image: photo('photo-1558089687-f282ffcbc126'), gallery: [photo('photo-1558089687-f282ffcbc126'), photo('photo-1507473885765-e6ed057f782c'), photo('photo-1543512214-318c7553f230')],
    description: 'Dale una nueva atmósfera a cualquier espacio. Ajusta tonos, intensidad y horarios desde tu celular, sin hub adicional.',
    highlights: ['16 millones de colores', 'Control Wi-Fi desde la app', 'Rutinas y temporizadores'],
    specs: { Contenido: '3 focos LED E27', Conexión: 'Wi-Fi 2.4 GHz · sin hub', Colores: 'RGB · 16 millones', Blancos: '2,700–6,500 K', Potencia: '8.5 W por foco · 806 lm', Compatibilidad: 'Google Home · Alexa · Siri Shortcuts', 'Vida útil': 'Hasta 25,000 h', Garantía: '12 meses' },
    variants: [{ color: 'RGB + blanco', priceDelta: 0, sku: 'KVH-WIZ-KIT3-RGB' }]
  },
  {
    id: 'kv-smh-03', slug: 'camara-tapo-c225', name: 'Cámara Tapo C225', brand: 'TP-Link', category: 'Smart Home',
    price: 299, oldPrice: 349, rating: 4.8, reviews: 91, stock: 13, sku: 'KVH-TPL-C225',
    image: photo('photo-1558002038-1055907df827'), gallery: [photo('photo-1558002038-1055907df827'), photo('photo-1558089687-f282ffcbc126'), photo('photo-1558618666-fcd25c85cd64')],
    description: 'Cuida lo que importa con video 2K, seguimiento inteligente y privacidad física. Recibe alertas claras en el momento justo.',
    highlights: ['Video 2K QHD', 'Detección de personas y mascotas', 'Modo privacidad física'],
    specs: { Resolución: '2K QHD 4 MP', Movimiento: 'Pan 360° · tilt 149°', 'Visión nocturna': 'Hasta 9 m · color', Almacenamiento: 'microSD hasta 512 GB · nube', Conectividad: 'Wi-Fi 2.4 GHz', Audio: 'Bidireccional · sirena', Compatibilidad: 'Alexa · Google Assistant', Garantía: '12 meses' },
    variants: [{ color: 'Blanco', priceDelta: 0, sku: 'KVH-TPL-C225-WH' }]
  },
  {
    id: 'kv-com-01', slug: 'rtx-4070-super', name: 'GeForce RTX 4070 SUPER', brand: 'Gigabyte', category: 'Componentes',
    price: 2899, oldPrice: 3199, rating: 4.9, reviews: 41, stock: 3, sku: 'KVH-GIG-4070S',
    image: photo('photo-1591488320449-011701bb6704'), gallery: [photo('photo-1591488320449-011701bb6704'), photo('photo-1587202372775-e229f172b9d7'), photo('photo-1593642632823-8f785ba67e45')], badge: 'Últimas unidades',
    description: 'Juega y crea con la arquitectura Ada Lovelace. DLSS 3 con generación de cuadros y trazado de rayos para una experiencia de nueva generación.',
    highlights: ['12 GB GDDR6X', 'DLSS 3 y Ray Tracing', 'Ideal para 1440p ultra'],
    specs: { GPU: 'NVIDIA GeForce RTX 4070 SUPER', Memoria: '12 GB GDDR6X', Núcleos: '7,168 CUDA', Interfaz: 'PCI Express 4.0 x16', Frecuencia: '2,475 MHz boost', 'Fuente recomendada': '750 W', Puertos: '3× DisplayPort 1.4a · 1× HDMI 2.1a', Garantía: '12 meses' },
    variants: [{ color: 'Windforce OC', priceDelta: 0, sku: 'KVH-GIG-4070S-WF' }]
  },
  {
    id: 'kv-com-02', slug: 'ssd-samsung-990-evo-1tb', name: 'SSD 990 EVO 1 TB', brand: 'Samsung', category: 'Componentes',
    price: 399, oldPrice: 469, rating: 4.8, reviews: 76, stock: 19, sku: 'KVH-SAM-990E1',
    image: photo('photo-1597872200969-2b65d56bd16b'), gallery: [photo('photo-1597872200969-2b65d56bd16b'), photo('photo-1587202372775-e229f172b9d7'), photo('photo-1518770660439-4636190af475')],
    description: 'Actualiza tu equipo con almacenamiento de nueva generación. Más velocidad para iniciar, cargar y trabajar con archivos grandes.',
    highlights: ['Lectura de hasta 5,000 MB/s', 'Formato compacto M.2 2280', 'Eficiencia térmica optimizada'],
    specs: { Capacidad: '1 TB', Interfaz: 'PCIe 4.0 ×4 / 5.0 ×2 NVMe', 'Lectura secuencial': 'Hasta 5,000 MB/s', 'Escritura secuencial': 'Hasta 4,200 MB/s', Formato: 'M.2 2280', Resistencia: '600 TBW', Dimensiones: '80 × 22 × 2.38 mm', Garantía: '5 años limitada' },
    variants: [{ color: 'M.2 2280', storage: '1 TB', priceDelta: 0, sku: 'KVH-SAM-990E1-1T' }, { color: 'M.2 2280', storage: '2 TB', priceDelta: 330, sku: 'KVH-SAM-990E2-2T' }]
  },
  {
    id: 'kv-com-03', slug: 'ram-corsair-vengeance-32gb', name: 'Vengeance DDR5 32 GB', brand: 'Corsair', category: 'Componentes',
    price: 449, oldPrice: 499, rating: 4.7, reviews: 52, stock: 11, sku: 'KVH-COR-V32',
    image: photo('photo-1562976540-1502c2145186'), gallery: [photo('photo-1562976540-1502c2145186'), photo('photo-1591488320449-011701bb6704'), photo('photo-1587202372775-e229f172b9d7')],
    description: 'Memoria DDR5 lista para multitarea exigente y gaming. Disipador de aluminio y perfiles Intel XMP 3.0 para una configuración sencilla.',
    highlights: ['Kit 2 × 16 GB', 'DDR5 6000 MT/s', 'Perfiles Intel XMP 3.0'],
    specs: { Capacidad: '32 GB (2 × 16 GB)', Tipo: 'DDR5 UDIMM', Velocidad: '6000 MT/s', Latencia: 'CL36', Voltaje: '1.35 V', Compatibilidad: 'Intel XMP 3.0 · AMD EXPO', Disipador: 'Aluminio de bajo perfil', Garantía: 'Limitada de por vida' },
    variants: [{ color: 'Negro', ram: '32 GB', priceDelta: 0, sku: 'KVH-COR-V32-BK' }, { color: 'Blanco', ram: '32 GB', priceDelta: 30, sku: 'KVH-COR-V32-WH' }]
  },
  {
    id: 'kv-lap-refurb-01', slug: 'macbook-air-m3-reacondicionado', name: 'MacBook Air 13” M3', brand: 'Apple', category: 'Laptops',
    price: 4249, oldPrice: 4899, rating: 4.8, reviews: 23, stock: 1, sku: 'KVH-APL-MBA13-RA',
    image: photo('photo-1517336714731-489689fd1ca8'), gallery: [photo('photo-1517336714731-489689fd1ca8'), photo('photo-1496181133206-80ce9b88a853'), photo('photo-1498050108023-c5249f4df085')], badge: 'Reacondicionado · Grade A', refurbished: true,
    description: 'Equipo reacondicionado KAVHO Certified, revisado punto por punto y listo para una segunda vida. Presenta marcas cosméticas leves; rendimiento y funciones verificados por nuestro equipo.',
    highlights: ['Revisión técnica completa', 'Batería y accesorios verificados', '6 meses de garantía local'],
    specs: { Procesador: 'Apple M3 · CPU 8 núcleos', Pantalla: '13.6” Liquid Retina', Memoria: '8 GB unificada', Almacenamiento: 'SSD 512 GB', Gráficos: 'GPU 10 núcleos', Condición: 'Reacondicionado · Grade A · marcas cosméticas leves', Revisión: 'Batería y funciones verificadas por KAVHO', Peso: '1.24 kg', Garantía: '6 meses KAVHO Certified' },
    variants: [{ color: 'Medianoche · Grade A', ram: '8 GB', storage: '512 GB', priceDelta: 0, sku: 'KVH-APL-MBA13-RA' }]
  }
];

export const categories: { name: Category; slug: string; subtitle: string; icon: string; image: string }[] = [
  { name: 'Laptops', slug: 'laptops', subtitle: 'Potencia para cada idea', icon: 'Laptop', image: photo('photo-1496181133206-80ce9b88a853', 700) },
  { name: 'Smartphones', slug: 'smartphones', subtitle: 'Todo empieza en tu mano', icon: 'Smartphone', image: photo('photo-1511707171634-5f897ff02aa9', 700) },
  { name: 'Audio', slug: 'audio', subtitle: 'Escucha más. Siente más.', icon: 'Headphones', image: photo('photo-1505740420928-5e560c06d30e', 700) },
  { name: 'Periféricos', slug: 'perifericos', subtitle: 'Tu espacio, a tu manera', icon: 'Keyboard', image: photo('photo-1511467687858-23d96c32e4ae', 700) },
  { name: 'Smart Home', slug: 'smart-home', subtitle: 'Una casa más inteligente', icon: 'HouseWifi', image: photo('photo-1558089687-f282ffcbc126', 700) },
  { name: 'Componentes', slug: 'componentes', subtitle: 'Arma algo extraordinario', icon: 'Cpu', image: photo('photo-1591488320449-011701bb6704', 700) }
];

export const findProduct = (slug: string) => products.find((product) => product.slug === slug);
export const saleProducts = products.filter((product) => product.oldPrice).sort((a, b) => ((b.oldPrice! - b.price) / b.oldPrice!) - ((a.oldPrice! - a.price) / a.oldPrice!));
