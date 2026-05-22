import type { Project } from './types'

// ─── Giá tham khảo ─────────────────────────────────────────────────────────
// Tỷ giá: 1 USD ≈ 25,000 VND (Dec 2024)
// amount       = giá cost thực tế KV phải trả (nghiên cứu thị trường / nhà cung cấp)
// retailPrice  = giá khách tự book lẻ (Klook / GetYourGuide / walk-up / taxi app)
// agencyPrice  = Agency Đà Nẵng báo $425/pax × 4 pax = $1,700 toàn gói 5 ngày (incl. meals)
// quotedPrice  = KV đang báo cho khách (chỉ activities, chưa gồm meals)
// ───────────────────────────────────────────────────────────────────────────

export const melodyLancasterSeed: Project = {
  id: 'melody-lancaster-danang-hue-dec2024',
  name: 'Melody Lancaster & Family — Đà Nẵng → Huế (5 ngày)',
  client: 'Melody Lancaster',
  pax: 4,
  quotedPrice: 1100,  // KV báo khách (activities only)
  agencyPrice: 1700,  // Agency báo $425/pax × 4 pax (incl. meals toàn gói)
  createdAt: '2024-12-20T00:00:00.000Z',
  items: [

    // ══════════════════════════════════════════════════════════════════
    // TRANSPORTATION
    // ══════════════════════════════════════════════════════════════════
    {
      id: 'tr-1',
      name: 'Heritage Train Đà Nẵng → Huế (4 vé)',
      category: 'Transportation',
      amount: 40,         // 250,000 VND/vé × 4 — giá mua trực tiếp
      retailPrice: 48,    // Qua 12go.asia / booking sites — thêm phí đặt chỗ
      note: '250,000 VND/vé × 4 — tàu scenic HD2/HD4 qua đèo Hải Vân | Retail: 12go.asia ~$12/vé',
    },
    {
      id: 'tr-2',
      name: 'Xe 7 chỗ riêng + tài xế (5 ngày)',
      category: 'Transportation',
      amount: 400,        // ~2,000,000 VND/ngày × 5 — rate agency/direct
      retailPrice: 525,   // Tourist tự thuê xe riêng qua Klook/booking: ~2,625,000 VND/ngày
      note: '~$80/ngày × 5 ngày — rate agency | Retail tự thuê: ~$105/ngày (Klook/Viator private car)',
    },

    // ══════════════════════════════════════════════════════════════════
    // BÀ NÀ HILLS
    // ══════════════════════════════════════════════════════════════════
    {
      id: 'bana-1',
      name: 'Bà Nà Hills — Vé cable car + vào cửa (4 người)',
      category: 'Tickets & Entry',
      amount: 160,        // 1,000,000 VND/người × 4 — giá niêm yết Sun World
      retailPrice: 160,   // Giống nhau — giá vé do Sun World quy định, không discount
      note: '1,000,000 VND/người × 4 | Giá cổng = Klook = $40/người — không có chênh lệch',
    },
    {
      id: 'bana-2',
      name: 'Bà Nà Hills — Buffet Lunch (4 người)',
      category: 'Meals',
      amount: 56,         // 350,000 VND/người × 4
      retailPrice: 56,    // Giá nhà hàng fixed, không discount
      note: '350,000 VND/người × 4 — Four Seasons Restaurant | ⚠️ KV BỎ SÓT khỏi offer | Agency ĐÃ bao',
    },
    {
      id: 'bana-3',
      name: 'HDV tiếng Anh — Bà Nà Hills (nửa ngày)',
      category: 'Guide',
      amount: 50,         // Rate trực tiếp / qua agency local
      retailPrice: 75,    // Klook "Ba Na Hills + Guide" tour: ~$48/pax bao gồm transport+guide → guide portion ~$75/nhóm
      note: 'Agency/direct rate: $50 | Retail qua Klook tour $48/người (incl. transport+guide) → phần guide ~$75/nhóm',
    },

    // ══════════════════════════════════════════════════════════════════
    // HỘI AN
    // ══════════════════════════════════════════════════════════════════
    {
      id: 'hoian-1',
      name: 'Hội An Phố Cổ — Vé vào cửa (4 người)',
      category: 'Tickets & Entry',
      amount: 20,         // 120,000 VND/người × 4
      retailPrice: 20,    // Giá do thị xã quy định — không thể mặc cả
      note: '120,000 VND/người × 4 — combo 5 điểm | Giá cổng = Klook = $5/người',
    },
    {
      id: 'hoian-2',
      name: 'Hội An — Thuyền thả đèn lồng (nhóm 4)',
      category: 'Tickets & Entry',
      amount: 9,          // 220,000 VND/nhóm 4-5 người
      retailPrice: 12,    // Khách nước ngoài thường bị ask cao hơn ~240,000-250,000 VND
      note: '220,000 VND/nhóm — bến sông Hoài | Retail tourist: ~250,000 VND nếu không có agent dẫn',
    },
    {
      id: 'hoian-3',
      name: 'HDV tiếng Anh — Hội An (cả ngày)',
      category: 'Guide',
      amount: 70,         // Rate agency / direct
      retailPrice: 95,    // GoWithGuide / Klook private day tour: $95-120/nhóm
      note: 'Agency/direct: $70/ngày | Retail GoWithGuide/Klook private: $95-120/nhóm',
    },

    // ══════════════════════════════════════════════════════════════════
    // HUẾ
    // ══════════════════════════════════════════════════════════════════
    {
      id: 'hue-1',
      name: 'Đại Nội Huế — Vé vào cửa (4 người)',
      category: 'Tickets & Entry',
      amount: 32,         // 200,000 VND/người × 4
      retailPrice: 32,    // Giá niêm yết Trung tâm Bảo tồn Di tích Cố đô Huế
      note: '200,000 VND/người × 4 — bao gồm Tử Cấm Thành | hueworldheritage.org.vn',
    },
    {
      id: 'hue-2',
      name: 'Lăng Khải Định — Vé vào cửa (4 người)',
      category: 'Tickets & Entry',
      amount: 24,         // 150,000 VND/người × 4
      retailPrice: 24,    // Giá niêm yết
      note: '150,000 VND/người × 4 | Combo 3 điểm (Đại Nội + Khải Định + Minh Mạng) = 420,000 VND/người tiết kiệm hơn',
    },
    {
      id: 'hue-3',
      name: 'Lăng Minh Mạng — Vé vào cửa (4 người)',
      category: 'Tickets & Entry',
      amount: 24,         // 150,000 VND/người × 4
      retailPrice: 24,
      note: '150,000 VND/người × 4 | Mua combo tiết kiệm 30,000 VND/người so với mua lẻ',
    },
    {
      id: 'hue-4',
      name: 'Chùa Thiên Mụ — vào cửa',
      category: 'Tickets & Entry',
      amount: 0,
      retailPrice: 0,
      note: 'MIỄN PHÍ — không tính tiền vé',
    },
    {
      id: 'hue-5',
      name: 'Thuyền rồng sông Hương (riêng nhóm)',
      category: 'Tickets & Entry',
      amount: 52,         // 1,300,000 VND/thuyền — rate địa phương
      retailPrice: 68,    // Tourist rate: 1,600,000-1,700,000 VND/thuyền hoặc qua booking site
      note: '1,300,000 VND/thuyền (tối đa 8 khách) — rate local | Retail tourist: ~1,700,000 VND ($68)',
    },
    {
      id: 'hue-6',
      name: 'HDV tiếng Anh — Huế cả ngày (Đại Nội + Lăng tẩm + Thiên Mụ)',
      category: 'Guide',
      amount: 75,         // Rate agency / direct licensed guide
      retailPrice: 110,   // GetYourGuide "Hue Private Full Day Tour": $45-55/người × 4 → guide portion ~$110/nhóm
      note: 'Agency/direct licensed: $75/ngày | Retail GetYourGuide private tour: $45-55/người ($180-220/nhóm), phần guide ~$110',
    },

    // ══════════════════════════════════════════════════════════════════
    // MEALS — Khách tự trả, giá như nhau dù book qua ai
    // ══════════════════════════════════════════════════════════════════
    {
      id: 'meal-1',
      name: 'Bữa sáng (5 ngày × 4 người)',
      category: 'Meals',
      amount: 60,
      retailPrice: 60,    // Giống nhau — ăn tự do
      note: '~$3/người/ngày × 5 ngày × 4 pax — local café/bánh mì | ⚠️ KV KHÔNG BAO | Agency ĐÃ BAO',
    },
    {
      id: 'meal-2',
      name: 'Bữa trưa thông thường (4 ngày × 4 người)',
      category: 'Meals',
      amount: 112,
      retailPrice: 112,
      note: '~$7/người/bữa × 4 ngày × 4 pax — nhà hàng địa phương (trừ ngày Bà Nà đã có buffet) | ⚠️ KV KHÔNG BAO',
    },
    {
      id: 'meal-3',
      name: 'Christmas Eve Dinner 24/12 (4 người)',
      category: 'Meals',
      amount: 120,
      retailPrice: 128,   // Agency báo $32/pax = $128 — giá thị trường ~$30/pax = $120
      note: '~$30/người × 4 — nhà hàng tốt Đà Nẵng | Agency báo $32/pax ($128) | ⚠️ KV KHÔNG BAO',
    },
    {
      id: 'meal-4',
      name: 'Hue Royal Cuisine Dinner 27/12 (4 người)',
      category: 'Meals',
      amount: 108,
      retailPrice: 108,   // Agency báo $27/pax — đúng thị trường
      note: '~$27/người × 4 — nhà hàng cung đình Huế | Agency báo $27/pax ($108) | ⚠️ KV KHÔNG BAO',
    },
    {
      id: 'meal-5',
      name: 'Bữa tối thông thường — Hội An 25/12 + Huế 26/12',
      category: 'Meals',
      amount: 80,
      retailPrice: 80,
      note: '~$10/người/tối × 2 tối × 4 pax | ⚠️ KV KHÔNG BAO | Agency ĐÃ BAO',
    },
  ],
}
