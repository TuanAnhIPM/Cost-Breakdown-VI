import type { Project } from './types'

// Giá thực tế nghiên cứu từ thị trường (tỷ giá ~25,000 VND/USD, Dec 2024)
// 4 pax | Day 5-10 | Đà Nẵng → Hội An → Bà Nà → Huế
export const melodyLancasterSeed: Project = {
  id: 'melody-lancaster-danang-hue-dec2024',
  name: 'Melody Lancaster & Family — Đà Nẵng → Huế (5 ngày)',
  client: 'Melody Lancaster',
  pax: 4,
  quotedPrice: 1100, // KV báo giá khách (chỉ activities, chưa có meals)
  createdAt: '2024-12-20T00:00:00.000Z',
  items: [
    // ─── TRANSPORTATION ────────────────────────────────────────────────────
    {
      id: 'tr-1',
      name: 'Heritage Train Đà Nẵng → Huế (4 vé)',
      category: 'Transportation',
      amount: 40,
      note: '250,000 VND/vé × 4 — tàu scenic qua đèo Hải Vân | KV báo $60',
    },
    {
      id: 'tr-2',
      name: 'Xe 7 chỗ riêng + tài xế (5 ngày)',
      category: 'Transportation',
      amount: 400,
      note: '~2,000,000 VND/ngày × 5 ngày — đủ cho 4 pax, tiết kiệm hơn 16 chỗ | KV ước $80',
    },

    // ─── BÀ NÀ HILLS ───────────────────────────────────────────────────────
    {
      id: 'bana-1',
      name: 'Bà Nà Hills — Vé cable car + vào cửa (4 pax)',
      category: 'Tickets & Entry',
      amount: 160,
      note: '1,000,000 VND/người × 4 — bao gồm cable car khứ hồi | KV báo trong $360',
    },
    {
      id: 'bana-2',
      name: 'Bà Nà Hills — Buffet Lunch (4 pax)',
      category: 'Meals',
      amount: 56,
      note: '350,000 VND/người × 4 — nhà hàng Four Seasons tại Bà Nà | ⚠️ KV BỎ SÓT',
    },
    {
      id: 'bana-3',
      name: 'HDV tiếng Anh — Bà Nà Hills (nửa ngày)',
      category: 'Guide',
      amount: 50,
      note: 'Rate thị trường $50 flat/nhóm — HDV chuyên Bà Nà | KV báo trong $360',
    },

    // ─── HỘI AN ────────────────────────────────────────────────────────────
    {
      id: 'hoian-1',
      name: 'Hội An Phố Cổ — Vé vào cửa (4 pax)',
      category: 'Tickets & Entry',
      amount: 20,
      note: '120,000 VND/người × 4 — combo 5 điểm tham quan | KV báo trong $220',
    },
    {
      id: 'hoian-2',
      name: 'Hội An — Thuyền thả đèn lồng (nhóm)',
      category: 'Tickets & Entry',
      amount: 9,
      note: '220,000 VND/nhóm 4-5 người — sông Hoài, 20 phút | KV báo trong $220',
    },
    {
      id: 'hoian-3',
      name: 'HDV tiếng Anh — Hội An (cả ngày)',
      category: 'Guide',
      amount: 70,
      note: 'Rate thị trường $60-80/ngày — HDV địa phương có bằng | KV báo trong $220',
    },

    // ─── HUẾ ───────────────────────────────────────────────────────────────
    {
      id: 'hue-1',
      name: 'Đại Nội Huế — Vé vào cửa (4 pax)',
      category: 'Tickets & Entry',
      amount: 32,
      note: '200,000 VND/người × 4 — bao gồm Tử Cấm Thành | KV báo trong $200',
    },
    {
      id: 'hue-2',
      name: 'Lăng Khải Định — Vé vào cửa (4 pax)',
      category: 'Tickets & Entry',
      amount: 24,
      note: '150,000 VND/người × 4 | KV báo trong $180',
    },
    {
      id: 'hue-3',
      name: 'Lăng Minh Mạng — Vé vào cửa (4 pax)',
      category: 'Tickets & Entry',
      amount: 24,
      note: '150,000 VND/người × 4 | KV báo trong $180',
    },
    {
      id: 'hue-4',
      name: 'Chùa Thiên Mụ — vào cửa',
      category: 'Tickets & Entry',
      amount: 0,
      note: 'Miễn phí — không tính tiền vé | KV báo trong $180',
    },
    {
      id: 'hue-5',
      name: 'Thuyền rồng sông Hương (riêng)',
      category: 'Tickets & Entry',
      amount: 52,
      note: '1,300,000 VND/thuyền (tối đa 8 khách) — thuê thuyền riêng cho nhóm | KV báo trong $180',
    },
    {
      id: 'hue-6',
      name: 'HDV tiếng Anh — Huế (cả ngày)',
      category: 'Guide',
      amount: 75,
      note: '$70-80/ngày — bao Đại Nội + Lăng tẩm + Thiên Mụ trong 1 ngày | KV báo trong $200+$180',
    },

    // ─── MEALS ─────────────────────────────────────────────────────────────
    {
      id: 'meal-1',
      name: 'Bữa sáng (5 ngày × 4 người)',
      category: 'Meals',
      amount: 60,
      note: '~$3/người/ngày — local café / bánh mì / phở | KV KHÔNG BAO',
    },
    {
      id: 'meal-2',
      name: 'Bữa trưa thông thường (4 ngày × 4 người)',
      category: 'Meals',
      amount: 112,
      note: '~$7/người/bữa — nhà hàng địa phương (trừ ngày Bà Nà có buffet) | KV KHÔNG BAO',
    },
    {
      id: 'meal-3',
      name: 'Christmas Eve Dinner 24/12 (4 pax)',
      category: 'Meals',
      amount: 120,
      note: '~$30/người — nhà hàng tốt tại Đà Nẵng | Agency báo $32/pax=$128 | KV KHÔNG BAO',
    },
    {
      id: 'meal-4',
      name: 'Hue Royal Cuisine Dinner 27/12 (4 pax)',
      category: 'Meals',
      amount: 108,
      note: '~$27/người — nhà hàng cung đình Huế | Agency báo $27/pax=$108 | KV KHÔNG BAO',
    },
    {
      id: 'meal-5',
      name: 'Bữa tối thông thường — Hội An 25/12 + Huế 26/12 (2 tối × 4 pax)',
      category: 'Meals',
      amount: 80,
      note: '~$10/người/tối × 2 tối × 4 pax | KV KHÔNG BAO',
    },
  ],
}
