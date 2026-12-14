export type MenuCategory = 'all' | 'signature' | 'fruit' | 'topping';

export interface IceCreamFlavor {
  id: string;
  name: string;
  englishName: string;
  category: Exclude<MenuCategory, 'all'>;
  categoryLabel: string;
  price: number;
  jumboPrice: number;
  shortDesc: string;
  description: string;
  ingredients: string[];
  cupColor: string;
  cupRimColor: string;
  scoopColor: string;
  scoopHighlight: string;
  drizzleColor: string;
  visualType: 'chocolate' | 'strawberry' | 'cookies' | 'thaitea' | 'matcha' | 'vanilla';
  isSignature?: boolean;
}

export interface CustomScoopFlavor {
  id: string;
  name: string;
  color: string;
  highlight: string;
  speckColor?: string;
}

export interface ToppingOption {
  id: string;
  name: string;
  price: number;
}

export interface CupSizeOption {
  id: 's' | 'm' | 'l';
  label: string;
  scoops: number;
  basePrice: number;
  cupColor: string;
}

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'signature', label: 'ซิกเนเจอร์แนะนำ' },
  { id: 'fruit', label: 'รสผลไม้สดชื่น' },
  { id: 'topping', label: 'ท็อปปิ้งจัดเต็ม' },
];

export const ICE_CREAM_MENU: IceCreamFlavor[] = [
  {
    id: 'rich-chocolate',
    name: 'ช็อกโกแลตเข้มข้น',
    englishName: 'Rich Chocolate Fudge',
    category: 'signature',
    categoryLabel: 'ซิกเนเจอร์ · พร้อมเสิร์ฟ',
    price: 49,
    jumboPrice: 69,
    shortDesc: 'ไอศกรีมดาร์กช็อกโกแลตเนื้อเนียน ท็อปบราวนี่หนึบ ซอสช็อกโกแลต และเวเฟอร์โรล',
    description:
      'สูตรซิกเนเจอร์ยอดนิยมของ Happy Scoop ใช้โกโก้แท้นำเข้าปั่นจนได้เนื้อสัมผัสเนียนนุ่ม เข้มข้นเต็มคำ เสิร์ฟพร้อมบราวนี่ช็อกโกแลตหั่นเต๋า ช็อกโกแลตฟัดจ์ราดฉ่ำ และเวเฟอร์โรลกรุบกรอบ',
    ingredients: ['ดาร์กโกโก้แท้ 70%', 'นมสดโคแท้', 'บราวนี่โฮมเมด', 'ซอสช็อกโกแลตฟัดจ์', 'เวเฟอร์โรล'],
    cupColor: '#8B4513',
    cupRimColor: '#A0522D',
    scoopColor: '#7C4222',
    scoopHighlight: '#A35D34',
    drizzleColor: '#3B180C',
    visualType: 'chocolate',
    isSignature: true,
  },
  {
    id: 'sweet-strawberry',
    name: 'สตรอว์เบอร์รี่หอมหวาน',
    englishName: 'Sweet Strawberry Bliss',
    category: 'fruit',
    categoryLabel: 'ผลไม้สด · พร้อมเสิร์ฟ',
    price: 49,
    jumboPrice: 69,
    shortDesc: 'ไอศกรีมสตรอว์เบอร์รี่นมสด ราดแยมสตรอว์เบอร์รี่ฉ่ำ พร้อมสตรอว์เบอร์รี่สดเต็มลูก',
    description:
      'ความสดชื่นที่ลงตัวจากเนื้อสตรอว์เบอร์รี่แท้ผสมนมสด รสเปรี้ยวอมหวานละมุนลิ้น เคียงด้วยสตรอว์เบอร์รี่สดคัดเกรด ซอสสตรอว์เบอร์รี่โฮมเมด และเวเฟอร์โรลกรอบอร่อย',
    ingredients: ['สตรอว์เบอร์รี่สดคัดเกรด', 'นมสดแท้', 'ซอสสตรอว์เบอร์รี่เคี่ยวสด', 'เวเฟอร์โรล'],
    cupColor: '#F472B6',
    cupRimColor: '#F9A8D4',
    scoopColor: '#FBCFE8',
    scoopHighlight: '#FDF2F8',
    drizzleColor: '#E11D48',
    visualType: 'strawberry',
    isSignature: true,
  },
  {
    id: 'cookies-and-cream',
    name: 'คุกกี้แอนด์ครีมสุดฟิน',
    englishName: 'Cookies & Cream Crunch',
    category: 'topping',
    categoryLabel: 'ท็อปปิ้งจัดเต็ม · พร้อมเสิร์ฟ',
    price: 49,
    jumboPrice: 69,
    shortDesc: 'ไอศกรีมนมสดวานิลลาผสมคุกกี้โอรีโอ้บดหยาบ ราดซอสช็อกโกแลตและคุกกี้เต็มชิ้น',
    description:
      'หอมมันกลมกล่อมด้วยเบสนมสดวานิลลาผสานคุกกี้ช็อกโกแลตครัมเบิลแน่นทุกคำ ท็อปด้วยคุกกี้แอนด์ครีมชิ้นโต ซอสช็อกโกแลตเข้มข้น และเวเฟอร์โรลคู่ใจ',
    ingredients: ['นมสดวานิลลา', 'คุกกี้โอรีโอ้ครัมเบิล', 'ซอสช็อกโกแลต', 'เวเฟอร์โรล'],
    cupColor: '#0284C7',
    cupRimColor: '#38BDF8',
    scoopColor: '#F5EFE6',
    scoopHighlight: '#FFFFFF',
    drizzleColor: '#291D18',
    visualType: 'cookies',
    isSignature: true,
  },
  {
    id: 'thai-milk-tea',
    name: 'ชาไทยนมสดสูตรเข้ม',
    englishName: 'Classic Thai Milk Tea',
    category: 'signature',
    categoryLabel: 'ซิกเนเจอร์ · พร้อมเสิร์ฟ',
    price: 45,
    jumboPrice: 65,
    shortDesc: 'ชาไทยชงสดกลิ่นหอมละมุน ปั่นกับนมสดแท้ ราดซอสคาราเมลและไข่มุกบุกบราวน์ชูการ์',
    description:
      'คัดใบชาไทยสูตรโบราณชงเข้มข้นจนได้สีส้มนวลและกลิ่นหอมเฉพาะตัว ผสมนมสดให้รสหวานมันพอดีคำ ท็อปด้วยเวเฟอร์โรลและครัมเบิลกรุบกรอบ',
    ingredients: ['ใบชาไทยคัดพิเศษ', 'นมสดแท้', 'ครัมเบิลเนยสด', 'เวเฟอร์โรล'],
    cupColor: '#D97706',
    cupRimColor: '#F59E0B',
    scoopColor: '#EA7C24',
    scoopHighlight: '#F79D4E',
    drizzleColor: '#78350F',
    visualType: 'thaitea',
  },
  {
    id: 'uji-matcha',
    name: 'มัทฉะนมสดเกรดพรีเมียม',
    englishName: 'Kyoto Matcha Cream',
    category: 'topping',
    categoryLabel: 'ท็อปปิ้งจัดเต็ม · พร้อมเสิร์ฟ',
    price: 55,
    jumboPrice: 75,
    shortDesc: 'มัทฉะแท้รสเข้มกลมกล่อม ไม่ขมฝาด เสิร์ฟคู่ถั่วแดงกวนหวานน้อยและครัมเบิล',
    description:
      'ผงมัทฉะแท้ตีสดผสมนมสดเนื้อเนียน ให้กลิ่นหอมใบชาเขียวชัดเจน ตัดรสด้วยท็อปปิ้งกรุบกรอบและซอสนมข้นหวานละมุน',
    ingredients: ['ผงมัทฉะแท้', 'นมสดฮอกไกโด', 'ถั่วแดงอะซึกิ', 'เวเฟอร์โรล'],
    cupColor: '#15803D',
    cupRimColor: '#22C55E',
    scoopColor: '#65A30D',
    scoopHighlight: '#84CC16',
    drizzleColor: '#14532D',
    visualType: 'matcha',
  },
  {
    id: 'mango-yogurt',
    name: 'มะม่วงโยเกิร์ตสดชื่น',
    englishName: 'Mango Yogurt Sorbet',
    category: 'fruit',
    categoryLabel: 'ผลไม้สด · พร้อมเสิร์ฟ',
    price: 45,
    jumboPrice: 65,
    shortDesc: 'มะม่วงน้ำดอกไม้สุกหอมปั่นคู่โยเกิร์ตธรรมชาติ รสเปรี้ยวหวานสดชื่นคลายร้อน',
    description:
      'คัดมะม่วงน้ำดอกไม้สุกหวานฉ่ำ ปั่นผสานโยเกิร์ตสดเนื้อเนียนเบา สดชื่นทันทีตั้งแต่คำแรก พร้อมเนื้อมะม่วงหั่นเต๋าและเวเฟอร์กรอบ',
    ingredients: ['มะม่วงน้ำดอกไม้สุก', 'โยเกิร์ตธรรมชาติ', 'ซอสมะม่วง', 'เวเฟอร์โรล'],
    cupColor: '#EAB308',
    cupRimColor: '#FACC15',
    scoopColor: '#FBBF24',
    scoopHighlight: '#FDE68A',
    drizzleColor: '#B45309',
    visualType: 'vanilla',
  },
];

export const CUSTOM_CUP_SIZES: CupSizeOption[] = [
  { id: 's', label: 'ถ้วย S · 1 สกู๊ป', scoops: 1, basePrice: 39, cupColor: '#F472B6' },
  { id: 'm', label: 'ถ้วย M · 2 สกู๊ป', scoops: 2, basePrice: 59, cupColor: '#0284C7' },
  { id: 'l', label: 'ถ้วย L · 3 สกู๊ป', scoops: 3, basePrice: 79, cupColor: '#8B4513' },
];

export const CUSTOM_SCOOP_FLAVORS: CustomScoopFlavor[] = [
  { id: 'chocolate', name: 'ช็อกโกแลตเข้มข้น', color: '#7C4222', highlight: '#A35D34' },
  { id: 'strawberry', name: 'สตรอว์เบอร์รี่หอมหวาน', color: '#F9A8D4', highlight: '#FCE7F3', speckColor: '#E11D48' },
  { id: 'cookies', name: 'คุกกี้แอนด์ครีม', color: '#F5EFE6', highlight: '#FFFFFF', speckColor: '#291D18' },
  { id: 'thaitea', name: 'ชาไทยนมสด', color: '#EA7C24', highlight: '#F79D4E' },
  { id: 'matcha', name: 'มัทฉะพรีเมียม', color: '#65A30D', highlight: '#84CC16' },
  { id: 'mango', name: 'มะม่วงโยเกิร์ต', color: '#FBBF24', highlight: '#FDE68A' },
];

export const CUSTOM_TOPPINGS: ToppingOption[] = [
  { id: 'wafer', name: 'เวเฟอร์โรลกรุบกรอบ', price: 10 },
  { id: 'brownie', name: 'บราวนี่ช็อกโกแลต', price: 15 },
  { id: 'strawberry-fresh', name: 'สตรอว์เบอร์รี่สด', price: 15 },
  { id: 'oreo', name: 'คุกกี้โอรีโอ้ครัมเบิล', price: 10 },
  { id: 'fudge', name: 'ซอสช็อกโกแลตฟัดจ์', price: 10 },
];

export const BRAND_HIGHLIGHTS = [
  {
    index: '01.',
    title: 'วัตถุดิบคุณภาพ',
    description: 'คัดสรรนมสดแท้ โกโก้พรีเมียม และผลไม้สดใหม่ทุกวัน เพื่อรสชาติที่เข้มข้นและปลอดภัยในทุกคำ',
  },
  {
    index: '02.',
    title: 'รสชาติหลากหลาย',
    description: 'ครบทั้งซิกเนเจอร์ช็อกโกแลต สตรอว์เบอร์รี่ คุกกี้แอนด์ครีม และรสพิเศษให้เลือกจับคู่ได้ไม่ซ้ำวัน',
  },
  {
    index: '03.',
    title: 'ราคาสบายกระเป๋า',
    description: 'เริ่มต้นเพียง 39 บาทต่อถ้วย อิ่มอร่อย สดชื่น คุณภาพเกินราคา เข้าถึงได้ง่ายสำหรับทุกคน',
  },
];
