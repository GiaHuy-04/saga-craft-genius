import hanLap from "@/assets/han-lap.jpg";
import worldMap from "@/assets/world-map.jpg";

export type Character = {
  id: string;
  name: string;
  role: string;
  realm: string;
  avatar?: string;
  intro: string;
  appearsCh: number;
  skills: string[];
  artifacts: string[];
  ai: { survival: number; arc: string; threat: number; insight: string };
  timeline: { ch: number; title: string; note: string }[];
};

export type Relation = {
  from: string;
  to: string;
  kind: "master" | "ally" | "enemy" | "rival" | "lover" | "fellow";
  label: string;
};

export type Chapter = {
  no: number;
  title: string;
  summary: string;
  paragraphs: string[];
  appears: string[]; // character ids
  locations: string[];
};

export type Story = {
  slug: string;
  title: string;
  altTitle: string;
  author: string;
  cover: string;
  banner: string;
  genres: string[];
  tags: string[];
  status: "ongoing" | "completed";
  totalChapters: number;
  rating: number;
  description: string;
  progress: number; // chapters read
  characters: Character[];
  chapters: Chapter[];
  relations: Relation[];
};

const phamNhan: Story = {
  slug: "pham-nhan-tu-tien",
  title: "Phàm Nhân Tu Tiên",
  altTitle: "A Record of a Mortal's Journey to Immortality",
  author: "Vong Ngữ",
  cover: hanLap,
  banner: worldMap,
  genres: ["Tiên hiệp", "Huyền huyễn"],
  tags: ["Tu luyện", "Bình dị", "Mưu lược", "Trường thiên"],
  status: "completed",
  totalChapters: 2448,
  rating: 4.8,
  description:
    "Hàn Lập, một thiếu niên xuất thân nông gia, vô tình bước chân vào thế giới tu tiên. Không thiên phú trác tuyệt, không gia thế hiển hách — chỉ có sự cẩn trọng, kiên trì và trí tuệ phàm nhân. Đó là câu chuyện về một kẻ phàm nhân đi đến đỉnh cao trường sinh.",
  progress: 12,
  characters: [
    {
      id: "han-lap",
      name: "Hàn Lập",
      role: "Nhân vật chính",
      realm: "Trúc Cơ Trung Kỳ",
      avatar: hanLap,
      intro:
        "Thiếu niên nông gia, được nhận vào Thất Huyền Môn. Cẩn trọng, đa nghi, ít nói nhưng quyết đoán khi cần. Có Bình Thần Bí giúp tăng tốc tu luyện.",
      appearsCh: 1,
      skills: ["Thanh Nguyên Kiếm Quyết", "Đại Diễn Quyết", "Ngự Khí Thuật"],
      artifacts: ["Bình Thần Bí", "Thanh Trúc Phong Vân Kiếm", "Tị Trần Châu"],
      ai: {
        survival: 0.99,
        arc: "Bình phàm → Trường sinh",
        threat: 0.92,
        insight:
          "Mẫu hình 'phàm nhân vô địch' — sức mạnh đến từ tích lũy, không từ thiên phú. Mỗi quyết định đều tính toán xác suất sống sót trên hết.",
      },
      timeline: [
        { ch: 1, title: "Rời nhà", note: "Theo chú vào Thất Huyền Môn." },
        { ch: 7, title: "Gặp Mặc Đại Phu", note: "Nhận sư phụ y đạo, tiếp xúc tu tiên." },
        { ch: 25, title: "Có Bình Thần Bí", note: "Pháp bảo định mệnh." },
        { ch: 60, title: "Trúc Cơ", note: "Thành công đột phá Trúc Cơ Kỳ." },
      ],
    },
    {
      id: "mac-dai-phu",
      name: "Mặc Đại Phu",
      role: "Sư phụ",
      realm: "Trúc Cơ Hậu Kỳ",
      intro:
        "Y sư của Thất Huyền Môn, tu sĩ ẩn thân. Trao Hàn Lập cánh cửa đầu tiên vào tu tiên giới — và bí mật cuối cùng.",
      appearsCh: 7,
      skills: ["Y đạo", "Luyện đan sơ cấp"],
      artifacts: ["Ngọc giản tu luyện"],
      ai: {
        survival: 0.05,
        arc: "Người dẫn đường",
        threat: 0.4,
        insight:
          "Vai trò 'mentor hi sinh' điển hình — chết để mở khoá hành trình của nhân vật chính. Để lại di sản quyết định.",
      },
      timeline: [
        { ch: 7, title: "Thu nhận Hàn Lập", note: "" },
        { ch: 40, title: "Truyền pháp quyết", note: "" },
      ],
    },
    {
      id: "le-phi-vu",
      name: "Lệ Phi Vũ",
      role: "Đồng môn / Đối thủ",
      realm: "Luyện Khí Đỉnh Phong",
      intro: "Đồng môn cùng thế hệ, thiên phú cao nhưng kiêu ngạo, thường gây sự với Hàn Lập.",
      appearsCh: 8,
      skills: ["Liệt Hỏa Quyền"],
      artifacts: [],
      ai: {
        survival: 0.3,
        arc: "Đối thủ sớm",
        threat: 0.55,
        insight: "Kẻ làm nền — phục vụ cho việc tôi luyện tâm tính nhân vật chính.",
      },
      timeline: [{ ch: 8, title: "Đụng độ lần đầu", note: "" }],
    },
    {
      id: "nam-cung-uyen",
      name: "Nam Cung Uyển",
      role: "Đạo lữ tiềm năng",
      realm: "Kim Đan Kỳ (tương lai)",
      intro: "Tiểu thư Nam Cung gia, quan hệ phức tạp với Hàn Lập trong các arc sau.",
      appearsCh: 180,
      skills: ["Cửu Khúc Linh Nhân Trảm"],
      artifacts: ["Huyết Linh phù"],
      ai: {
        survival: 0.95,
        arc: "Đồng hành dài hạn",
        threat: 0.7,
        insight: "Quan hệ tăng dần qua nhiều arc — biến số tình cảm chính.",
      },
      timeline: [{ ch: 180, title: "Gặp gỡ", note: "" }],
    },
    {
      id: "bach-yen",
      name: "Bạch Yến",
      role: "Đồng đội",
      realm: "Trúc Cơ Sơ Kỳ",
      intro: "Đồng môn nữ tử, hỗ trợ Hàn Lập trong nhiệm vụ Hoàng Phong Cốc.",
      appearsCh: 52,
      skills: ["Băng Linh Quyết"],
      artifacts: [],
      ai: {
        survival: 0.6,
        arc: "Đồng hành arc 2",
        threat: 0.3,
        insight: "Nhân vật phụ giàu cảm xúc — khả năng làm bệ phóng cho bi kịch.",
      },
      timeline: [{ ch: 52, title: "Thái Nam tiểu hội", note: "" }],
    },
    {
      id: "thien-khuyet",
      name: "Thiên Khuyết Lão Tổ",
      role: "Phản diện",
      realm: "Nguyên Anh Hậu Kỳ",
      intro: "Ma đầu ẩn thân, mục tiêu là cướp đoạt cơ duyên của các tu sĩ trẻ.",
      appearsCh: 95,
      skills: ["Hấp Hồn Đại Pháp"],
      artifacts: ["Hắc Cốt Phiên"],
      ai: {
        survival: 0.2,
        arc: "Phản diện arc 1—2",
        threat: 0.95,
        insight: "Mối đe dọa toàn cục — buộc Hàn Lập đột phá để sống sót.",
      },
      timeline: [{ ch: 95, title: "Lộ diện", note: "" }],
    },
  ],
  relations: [
    { from: "han-lap", to: "mac-dai-phu", kind: "master", label: "Sư phụ" },
    { from: "han-lap", to: "le-phi-vu", kind: "rival", label: "Đối đầu" },
    { from: "han-lap", to: "bach-yen", kind: "ally", label: "Đồng đội" },
    { from: "han-lap", to: "nam-cung-uyen", kind: "lover", label: "Đạo lữ" },
    { from: "han-lap", to: "thien-khuyet", kind: "enemy", label: "Truy sát" },
    { from: "le-phi-vu", to: "mac-dai-phu", kind: "fellow", label: "Đồng môn" },
    { from: "bach-yen", to: "nam-cung-uyen", kind: "ally", label: "Bằng hữu" },
    { from: "thien-khuyet", to: "mac-dai-phu", kind: "enemy", label: "Cừu địch" },
  ],
  chapters: [
    {
      no: 1,
      title: "Núi xanh không đổi",
      summary:
        "Hàn Lập rời thôn theo chú đến Thất Huyền Môn — bước chân đầu tiên vào thế giới rộng lớn.",
      paragraphs: [
        "Hàn Lập đứng trên đỉnh đồi, ngoái lại nhìn căn nhà cũ kỹ của cha mẹ lần cuối. Gió thu lạnh thổi qua, đem theo mùi cỏ khô của cánh đồng quê.",
        "Chú Tam đi trước, gánh đồ nặng trĩu trên vai. \"Đi nhanh chút, A Lập. Còn ba ngày đường mới đến Thất Huyền Môn.\"",
        "Hắn nắm chặt nắm tay. Tu tiên — hai chữ ấy hắn chỉ nghe trong truyền thuyết. Nhưng giờ đây, chính hắn đang bước vào con đường đó.",
      ],
      appears: ["han-lap"],
      locations: ["that-huyen-mon"],
    },
    {
      no: 7,
      title: "Mặc Đại Phu",
      summary: "Hàn Lập gặp Mặc Đại Phu — y sư bí ẩn trở thành sư phụ đầu tiên.",
      paragraphs: [
        "Trong căn phòng chứa đầy mùi thảo dược, một lão nhân tóc bạc ngẩng đầu nhìn Hàn Lập. Đôi mắt lão sâu thẳm, như nhìn thấu mọi điều.",
        "\"Tư chất bình thường, nhưng tâm tính chắc chắn. Được, từ hôm nay ngươi theo ta học y đạo.\"",
        "Hàn Lập cúi đầu. Hắn không biết quyết định này sẽ thay đổi cả cuộc đời mình — và mở ra cánh cửa đến trường sinh.",
      ],
      appears: ["han-lap", "mac-dai-phu"],
      locations: ["that-huyen-mon", "than-thu-coc"],
    },
    {
      no: 8,
      title: "Lệ Phi Vũ gây sự",
      summary: "Lệ Phi Vũ thách đấu Hàn Lập tại Luyện Cốt Nhai.",
      paragraphs: [
        "\"Một tên nhãi nông dân cũng dám vào Thất Huyền Môn?\" Lệ Phi Vũ cười khinh miệt, nắm tay siết chặt.",
        "Hàn Lập im lặng. Hắn biết kẻ trước mặt là cháu của trưởng lão — đụng vào không có kết cục tốt.",
        "Nhưng có những lúc lùi cũng không được.",
      ],
      appears: ["han-lap", "le-phi-vu"],
      locations: ["luyen-cot-nhai"],
    },
    {
      no: 25,
      title: "Bình Thần Bí",
      summary: "Hàn Lập phát hiện vật báu thần bí — chiếc bình nhỏ có khả năng tăng tốc thảo dược.",
      paragraphs: [
        "Chiếc bình nhỏ trong tay phát ra ánh sáng xanh nhạt khi hắn nhỏ giọt máu vào. Bên trong, một không gian nhỏ hiện ra — đủ để trồng một vài cây thuốc.",
        "Hàn Lập nín thở. Đây là thứ pháp bảo gì? Hắn chưa từng nghe nói đến vật như vậy trong sách của Mặc Đại Phu.",
      ],
      appears: ["han-lap"],
      locations: ["that-huyen-mon"],
    },
    {
      no: 52,
      title: "Thái Nam tiểu hội",
      summary: "Hội tụ các tu sĩ trẻ từ nhiều môn phái — Hàn Lập gặp Bạch Yến.",
      paragraphs: [
        "Quảng trường Thái Nam đầy ắp tu sĩ trẻ tuổi áo gấm, tay cầm pháp khí lấp lánh. Hàn Lập đứng ở góc, cố gắng không thu hút sự chú ý.",
        "\"Đạo hữu, có vẻ ngươi cũng từ Thất Huyền Môn?\" Một thiếu nữ áo trắng tiến lại. \"Ta là Bạch Yến.\"",
      ],
      appears: ["han-lap", "bach-yen"],
      locations: ["thai-nam"],
    },
    {
      no: 60,
      title: "Trúc Cơ thành công",
      summary: "Hàn Lập đột phá Trúc Cơ Kỳ — bước ngoặt lớn đầu tiên.",
      paragraphs: [
        "Linh khí cuồn cuộn xoay quanh thân thể. Hàn Lập ngồi giữa đan phòng, từng đường kinh mạch bốc cháy như được tôi luyện trong lò.",
        "Đau đớn, nhưng cũng vui sướng. Hắn — một phàm nhân — sắp trở thành tu sĩ Trúc Cơ chân chính.",
      ],
      appears: ["han-lap"],
      locations: ["than-thu-coc"],
    },
    {
      no: 95,
      title: "Bóng đen Thiên Khuyết",
      summary: "Thiên Khuyết Lão Tổ lộ diện, Thất Huyền Môn lâm vào nguy cơ.",
      paragraphs: [
        "Một luồng hắc khí cuộn lên trời, nuốt chửng cả ngọn núi phía bắc. Tiếng kêu thảm thiết của các đệ tử vang vọng.",
        "Mặc Đại Phu nhìn về phía đó, sắc mặt trầm xuống. \"Là hắn... Thiên Khuyết Lão Tổ đã ra khỏi quan.\"",
      ],
      appears: ["mac-dai-phu", "thien-khuyet"],
      locations: ["that-huyen-mon"],
    },
  ],
};

export const stories: Story[] = [
  phamNhan,
  {
    ...phamNhan,
    slug: "dau-pha-thuong-khung",
    title: "Đấu Phá Thương Khung",
    altTitle: "Battle Through the Heavens",
    author: "Thiên Tằm Thổ Đậu",
    genres: ["Huyền huyễn", "Đấu khí"],
    progress: 0,
    rating: 4.6,
    description: "Tiêu Viêm — thiên tài rơi xuống vực, từng bước trèo lại đỉnh cao đấu khí đại lục.",
  },
  {
    ...phamNhan,
    slug: "tru-tien",
    title: "Tru Tiên",
    altTitle: "Jade Dynasty",
    author: "Tiêu Đỉnh",
    genres: ["Tiên hiệp", "Bi tình"],
    progress: 5,
    rating: 4.7,
    description: "Trương Tiểu Phàm — bi kịch chính tà, ranh giới giữa người và ma.",
  },
];

export const getStory = (slug: string) => stories.find((s) => s.slug === slug);
export const getCharacter = (slug: string, id: string) =>
  getStory(slug)?.characters.find((c) => c.id === id);
export const getChapter = (slug: string, no: number) =>
  getStory(slug)?.chapters.find((c) => c.no === no);
