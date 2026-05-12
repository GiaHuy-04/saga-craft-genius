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
  affiliations: string[]; // sect ids
  aliases: string[];
  status: "active" | "dead" | "unknown";
  mentions: number;
  importance: number; // 0-10
  ai: { survival: number; arc: string; threat: number; insight: string };
  timeline: { age?: string; ch: number; title: string; note: string }[];
  // ─── optional rich profile ───
  spiritualRoot?: string;       // Linh căn
  destinedArtifact?: string;    // Bản mệnh pháp bảo
  mainTechnique?: string;       // Công pháp chính
  finalRealm?: string;          // Cảnh giới cuối
  gender?: "Nam" | "Nữ" | "Khác";
  birthplace?: string;          // Xuất thân
  age?: string;                 // Tuổi xuất hiện đầu / hiện tại
  weapon?: string;              // Vũ khí chủ lực
  personality?: string[];       // Tính cách (3-5 từ khoá)
  motivation?: string;          // Động cơ
  weakness?: string;            // Điểm yếu
  quotes?: string[];            // Câu thoại tiêu biểu
  mentionsByArc?: { arc: string; value: number }[]; // mật độ xuất hiện
};


export type Relation = {
  from: string;
  to: string;
  kind: "master" | "ally" | "enemy" | "rival" | "lover" | "fellow";
  label: string;
  strength: number; // -1 to 1 (negative = hostile)
};

export type Sect = {
  id: string;
  name: string;
  type: "Tông môn" | "Gia tộc" | "Tổ chức" | "Ma đạo";
  alignment: "Chính" | "Tà" | "Trung";
  region: string;
  founded: string;
  power: number; // 0-10
  description: string;
  members: string[]; // character ids
  hq: string; // location label
  banner?: string;
};

export type Chapter = {
  no: number;
  title: string;
  summary: string;
  paragraphs: string[];
  appears: string[];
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
  progress: number;
  characters: Character[];
  chapters: Chapter[];
  relations: Relation[];
  sects: Sect[];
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
    "Hàn Lập, một thiếu niên xuất thân nông gia, vô tình bước chân vào thế giới tu tiên. Không thiên phú trác tuyệt, không gia thế hiển hách — chỉ có sự cẩn trọng, kiên trì và trí tuệ phàm nhân.",
  progress: 12,
  sects: [
    {
      id: "that-huyen-mon",
      name: "Thất Huyền Môn",
      type: "Tông môn",
      alignment: "Chính",
      region: "Ngoại vực Việt Quốc",
      founded: "Hơn 800 năm",
      power: 6,
      hq: "Thần Thủ Cốc",
      description:
        "Một trong những đại môn phái thế tục của Việt Quốc. Bề mặt là môn phái võ lâm, thực chất che giấu một bộ phận tu sĩ Trúc Cơ Kỳ. Là khởi điểm của Hàn Lập.",
      members: ["han-lap", "mac-dai-phu", "le-phi-vu"],
    },
    {
      id: "hoang-phong-coc",
      name: "Hoàng Phong Cốc",
      type: "Tông môn",
      alignment: "Chính",
      region: "Bắc vực",
      founded: "Hơn 2000 năm",
      power: 8,
      hq: "Hoàng Phong Sơn",
      description:
        "Đại tông môn tu tiên chính phái, nơi Hàn Lập gia nhập sau khi đột phá Trúc Cơ. Có thực lực mạnh, nhiều cao thủ Kim Đan.",
      members: ["han-lap", "bach-yen"],
    },
    {
      id: "nam-cung-gia",
      name: "Nam Cung gia tộc",
      type: "Gia tộc",
      alignment: "Trung",
      region: "Trung vực",
      founded: "1500 năm",
      power: 7,
      hq: "Nam Cung phủ",
      description:
        "Đại gia tộc tu tiên, có nền tảng tu luyện Huyết Linh thuộc tộc. Nam Cung Uyển là tiểu thư trẻ tuổi xuất sắc nhất hai trăm năm gần đây.",
      members: ["nam-cung-uyen"],
    },
    {
      id: "thien-khuyet-mon",
      name: "Thiên Khuyết Ma Tông",
      type: "Ma đạo",
      alignment: "Tà",
      region: "Bắc Hoang",
      founded: "Không rõ",
      power: 9,
      hq: "Hắc Vực",
      description:
        "Tà phái tu luyện công pháp huyết tế, đối đầu với liên minh chính đạo. Thiên Khuyết Lão Tổ là tổ sư hiện tại.",
      members: ["thien-khuyet"],
    },
  ],
  characters: [
    {
      id: "han-lap",
      name: "Hàn Lập",
      role: "Nhân vật chính",
      realm: "Trúc Cơ Trung Kỳ",
      avatar: hanLap,
      intro:
        "Phàm nhân tu tiên, tâm tính cẩn trọng, sát phạt quyết đoán. Sức mạnh đến từ tích lũy & tính toán xác suất sống sót, không từ thiên phú.",
      appearsCh: 1,
      affiliations: ["that-huyen-mon", "hoang-phong-coc"],
      aliases: ["Hàn lão ma", "Lệ Phi Vũ", "Thanh Nguyên Tử"],
      status: "active",
      mentions: 12450,
      importance: 10,
      skills: ["Thanh Nguyên Kiếm Quyết", "Đại Diễn Quyết", "Ngự Khí Thuật"],
      artifacts: ["Bình Thần Bí", "Thanh Trúc Phong Vân Kiếm", "Tị Trần Châu"],
      ai: {
        survival: 0.99,
        arc: "Bình phàm → Trường sinh",
        threat: 0.92,
        insight:
          "Mẫu hình 'phàm nhân vô địch' — sức mạnh đến từ tích lũy, mỗi quyết định đều tính toán xác suất sống sót. Vai trò trục chính của toàn bộ truyện.",
      },
      timeline: [
        { age: "10 tuổi", ch: 1, title: "Gia nhập Thất Huyền Môn", note: "Trở thành kỳ đệ nhập môn của Mặc Đại Phu." },
        { age: "14 tuổi", ch: 25, title: "Nhận được Bình Thần Bí", note: "Cơ duyên lớn nhất đời, thúc đẩy linh thảo mọc nhanh." },
        { age: "18 tuổi", ch: 60, title: "Đột phá Trúc Cơ Kỳ", note: "Phản sát sư huynh, chính thức thoát khỏi khống chế." },
        { age: "21 tuổi", ch: 180, title: "Gia nhập Hoàng Phong Cốc", note: "Chính thức bước chân vào Tu Tiên giới." },
      ],
      spiritualRoot: "Tứ linh căn (Nguỵ linh căn)",
      destinedArtifact: "Chưởng Thiên Bình",
      mainTechnique: "Thanh Nguyên Kiếm Quyết",
      finalRealm: "Đại Thừa Kỳ → Độ Kiếp",
      gender: "Nam",
      birthplace: "Thôn quê Việt Quốc, gia đình nông dân nghèo",
      age: "10 → 1000+ tuổi",
      weapon: "Thanh Trúc Phong Vân Kiếm",
      personality: ["Cẩn trọng", "Đa nghi", "Quyết đoán", "Kiên nhẫn", "Thực dụng"],
      motivation: "Trường sinh, vượt thoát kiếp phàm nhân vô danh.",
      weakness: "Linh căn kém, không thiên phú — phải bù bằng cơ duyên & tính toán.",
      quotes: [
        "Ta không phải thiên tài, ta chỉ là phàm nhân biết tính toán.",
        "Người chết thì không cần đạo lý.",
      ],
      mentionsByArc: [
        { arc: "Thất Huyền Môn", value: 62 },
        { arc: "Hoàng Phong Cốc", value: 88 },
        { arc: "Loạn Tinh Hải", value: 95 },
        { arc: "Linh giới", value: 78 },
        { arc: "Tiên giới", value: 70 },
      ],
    },

    {
      id: "mac-dai-phu",
      name: "Mặc Đại Phu",
      role: "Sư phụ",
      realm: "Trúc Cơ Hậu Kỳ",
      intro: "Y sư bí ẩn của Thất Huyền Môn, người đầu tiên đưa Hàn Lập tiếp xúc tu tiên giới.",
      appearsCh: 7,
      affiliations: ["that-huyen-mon"],
      aliases: ["Mặc lão"],
      status: "dead",
      mentions: 480,
      importance: 7,
      skills: ["Y đạo", "Luyện đan sơ cấp"],
      artifacts: ["Ngọc giản tu luyện"],
      ai: {
        survival: 0.05,
        arc: "Người dẫn đường",
        threat: 0.4,
        insight: "Vai 'mentor hi sinh' — chết để mở khoá hành trình của nhân vật chính.",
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
      affiliations: ["that-huyen-mon"],
      aliases: [],
      status: "active",
      mentions: 220,
      importance: 5,
      skills: ["Liệt Hỏa Quyền"],
      artifacts: [],
      ai: { survival: 0.3, arc: "Đối thủ sớm", threat: 0.55, insight: "Kẻ làm nền — tôi luyện tâm tính nhân vật chính." },
      timeline: [{ ch: 8, title: "Đụng độ lần đầu", note: "" }],
    },
    {
      id: "nam-cung-uyen",
      name: "Nam Cung Uyển",
      role: "Đạo lữ tiềm năng",
      realm: "Kim Đan Kỳ",
      intro: "Tiểu thư Nam Cung gia, quan hệ phức tạp với Hàn Lập trong các arc sau.",
      appearsCh: 180,
      affiliations: ["nam-cung-gia"],
      aliases: ["Nam Cung tiểu thư"],
      status: "active",
      mentions: 890,
      importance: 8,
      skills: ["Cửu Khúc Linh Nhân Trảm"],
      artifacts: ["Huyết Linh phù"],
      ai: { survival: 0.95, arc: "Đồng hành dài hạn", threat: 0.7, insight: "Biến số tình cảm chính, ảnh hưởng lớn đến hành trình Hàn Lập." },
      timeline: [{ ch: 180, title: "Gặp gỡ", note: "" }],
    },
    {
      id: "bach-yen",
      name: "Bạch Yến",
      role: "Đồng đội",
      realm: "Trúc Cơ Sơ Kỳ",
      intro: "Đồng môn nữ tử, hỗ trợ Hàn Lập trong nhiệm vụ Hoàng Phong Cốc.",
      appearsCh: 52,
      affiliations: ["hoang-phong-coc"],
      aliases: [],
      status: "active",
      mentions: 310,
      importance: 6,
      skills: ["Băng Linh Quyết"],
      artifacts: [],
      ai: { survival: 0.6, arc: "Đồng hành arc 2", threat: 0.3, insight: "Nhân vật phụ giàu cảm xúc — bệ phóng cho bi kịch." },
      timeline: [{ ch: 52, title: "Thái Nam tiểu hội", note: "" }],
    },
    {
      id: "thien-khuyet",
      name: "Thiên Khuyết Lão Tổ",
      role: "Phản diện",
      realm: "Nguyên Anh Hậu Kỳ",
      intro: "Ma đầu ẩn thân, mục tiêu cướp đoạt cơ duyên của các tu sĩ trẻ.",
      appearsCh: 95,
      affiliations: ["thien-khuyet-mon"],
      aliases: ["Hắc Cốt lão tổ"],
      status: "active",
      mentions: 540,
      importance: 9,
      skills: ["Hấp Hồn Đại Pháp"],
      artifacts: ["Hắc Cốt Phiên"],
      ai: { survival: 0.2, arc: "Phản diện arc 1—2", threat: 0.95, insight: "Mối đe dọa toàn cục — buộc Hàn Lập đột phá để sống sót." },
      timeline: [{ ch: 95, title: "Lộ diện", note: "" }],
    },
  ],
  relations: [
    { from: "han-lap", to: "mac-dai-phu", kind: "master", label: "Sư phụ", strength: 0.85 },
    { from: "han-lap", to: "le-phi-vu", kind: "rival", label: "Đối đầu", strength: -0.6 },
    { from: "han-lap", to: "bach-yen", kind: "ally", label: "Đồng đội", strength: 0.7 },
    { from: "han-lap", to: "nam-cung-uyen", kind: "lover", label: "Đạo lữ", strength: 0.9 },
    { from: "han-lap", to: "thien-khuyet", kind: "enemy", label: "Truy sát", strength: -0.95 },
    { from: "le-phi-vu", to: "mac-dai-phu", kind: "fellow", label: "Đồng môn", strength: 0.4 },
    { from: "bach-yen", to: "nam-cung-uyen", kind: "ally", label: "Bằng hữu", strength: 0.5 },
    { from: "thien-khuyet", to: "mac-dai-phu", kind: "enemy", label: "Cừu địch", strength: -0.8 },
  ],
  chapters: [
    {
      no: 1,
      title: "Núi xanh không đổi",
      summary: "Hàn Lập rời thôn theo chú đến Thất Huyền Môn — bước chân đầu tiên vào thế giới rộng lớn.",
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
        "\"Một tên nhãi nông dân cũng dám vào Thất Huyền Môn?\" Lệ Phi Vũ cười khinh miệt.",
        "Hàn Lập im lặng. Hắn biết kẻ trước mặt là cháu của trưởng lão — đụng vào không có kết cục tốt. Nhưng có những lúc lùi cũng không được.",
      ],
      appears: ["han-lap", "le-phi-vu"],
      locations: ["luyen-cot-nhai"],
    },
    {
      no: 25,
      title: "Bình Thần Bí",
      summary: "Hàn Lập phát hiện vật báu thần bí.",
      paragraphs: [
        "Chiếc bình nhỏ trong tay phát ra ánh sáng xanh nhạt khi hắn nhỏ giọt máu vào. Bên trong, một không gian nhỏ hiện ra — đủ để trồng vài cây thuốc.",
        "Hàn Lập nín thở. Đây là thứ pháp bảo gì? Hắn chưa từng nghe nói đến vật như vậy trong sách của Mặc Đại Phu.",
      ],
      appears: ["han-lap"],
      locations: ["that-huyen-mon"],
    },
    {
      no: 52,
      title: "Thái Nam tiểu hội",
      summary: "Hội tụ các tu sĩ trẻ — Hàn Lập gặp Bạch Yến.",
      paragraphs: [
        "Quảng trường Thái Nam đầy ắp tu sĩ trẻ tuổi áo gấm. Hàn Lập đứng ở góc, cố gắng không thu hút sự chú ý.",
        "\"Đạo hữu, có vẻ ngươi cũng từ Thất Huyền Môn?\" Một thiếu nữ áo trắng tiến lại. \"Ta là Bạch Yến.\"",
      ],
      appears: ["han-lap", "bach-yen"],
      locations: ["thai-nam"],
    },
    {
      no: 60,
      title: "Trúc Cơ thành công",
      summary: "Hàn Lập đột phá Trúc Cơ Kỳ.",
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
      summary: "Thiên Khuyết Lão Tổ lộ diện.",
      paragraphs: [
        "Một luồng hắc khí cuộn lên trời, nuốt chửng cả ngọn núi phía bắc.",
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
export const getSect = (slug: string, id: string) =>
  getStory(slug)?.sects.find((s) => s.id === id);
