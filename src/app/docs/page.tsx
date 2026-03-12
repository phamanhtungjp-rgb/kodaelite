"use client";
import { useState } from "react";
import Link from "next/link";

const guides = [
  { id: "getting-started", icon: "🚀", title: "Bắt Đầu Nhanh", desc: "Tạo tài khoản, cài đặt bot đầu tiên trong 5 phút", content: `## Bắt Đầu Với KodaElite\n\n### Bước 1: Đăng Ký Tài Khoản\n- Truy cập [kodaelite.com/register](/register)\n- Điền email và mật khẩu\n- Xác nhận email\n\n### Bước 2: Onboarding\n- Đặt tên cho bot AI của bạn\n- Chọn ngành nghề (F&B, Bán lẻ, Dịch vụ...)\n- Thiết lập tính cách bot\n\n### Bước 3: Kết Nối Kênh\n- Telegram: Nhập Bot Token từ @BotFather\n- Zalo OA: Nhập Access Token\n- Webchat: Copy snippet vào website\n\n### Bước 4: Thêm Kiến Thức\n- Vào Dashboard > Knowledge\n- Thêm FAQ, quy trình, thông tin sản phẩm\n- Bot sẽ tự học và trả lời dựa trên kiến thức này` },
  { id: "ceo-guide", icon: "👔", title: "Hướng Dẫn Cho CEO", desc: "Cách sử dụng KodaElite để quản lý doanh nghiệp hiệu quả", content: `## CEO Dashboard\n\n### Báo Cáo Tự Động\nBot gửi báo cáo hàng ngày/tuần qua Telegram:\n- Doanh thu, chi phí, lợi nhuận\n- Số lượng khách hàng mới\n- Hiệu suất nhân viên\n\n### Ra Lệnh Bằng Ngôn Ngữ Tự Nhiên\nChỉ cần nhắn:\n- "Báo cáo doanh thu tuần này"\n- "So sánh tháng này với tháng trước"\n- "Top 5 sản phẩm bán chạy"\n\n### Phê Duyệt Nhanh\nBot gửi yêu cầu phê duyệt, CEO chỉ cần reply "OK" hoặc "Từ chối"` },
  { id: "cto-guide", icon: "💻", title: "Hướng Dẫn Cho CTO", desc: "Tích hợp API, webhook, và quản lý hệ thống kỹ thuật", content: `## CTO & Developer Guide\n\n### API Integration\nBase URL: \`https://kodaelite.com/api\`\n\n### Webhook Events\nBot gửi webhook events khi:\n- Tin nhắn mới từ khách hàng\n- Conversation được tạo/đóng\n- Escalation (chuyển cho người thật)\n\n### Bot Configuration API\n\`\`\`\nGET /api/bot — List all bots\nPUT /api/bot — Update bot settings\nGET /api/conversations — List conversations\n\`\`\`\n\n### Knowledge Management\nThêm kiến thức qua API hoặc Dashboard` },
  { id: "accountant-guide", icon: "📊", title: "Hướng Dẫn Cho Kế Toán", desc: "Tự động hóa báo cáo tài chính và theo dõi chi phí", content: `## Kế Toán & Tài Chính\n\n### Báo Cáo Chi Phí\nBot tổng hợp chi phí theo:\n- Phòng ban\n- Dự án\n- Thời gian\n\n### Tự Động Nhắc Nhở\n- Hạn nộp thuế\n- Hóa đơn chưa thanh toán\n- Công nợ quá hạn\n\n### Export Báo Cáo\nXuất Excel/PDF tự động gửi qua email hoặc Telegram` },
  { id: "pricing-faq", icon: "💰", title: "Bảng Giá & FAQ", desc: "Các gói dịch vụ, cách thanh toán, và câu hỏi thường gặp", content: `## Bảng Giá\n\n| Gói | Giá | Tin Nhắn | Bot |\n|-----|-----|----------|-----|\n| Essential | 799K/tháng | 500 | 1 |\n| Executive | 1.999K/tháng | 5.000 | 1 |\n| Enterprise | 4.999K/tháng | Unlimited | 1 |\n\n### FAQ\n**Q: Dùng thử miễn phí bao lâu?**\nA: 7 ngày, đầy đủ tính năng gói Essential.\n\n**Q: Thanh toán như nào?**\nA: Chuyển khoản ngân hàng (VPBank). Quét QR trên trang thanh toán.\n\n**Q: Hủy gói có mất phí không?**\nA: Không. Hủy bất kỳ lúc nào, không mất thêm phí.` },
  { id: "channels", icon: "📱", title: "Kết Nối Kênh", desc: "Hướng dẫn kết nối Telegram, Zalo OA, Webchat", content: `## Kết Nối Kênh\n\n### Telegram\n1. Mở @BotFather trên Telegram\n2. Gửi /newbot\n3. Đặt tên và username cho bot\n4. Copy Token → Dán vào Dashboard > Config > Telegram\n\n### Zalo OA\n1. Đăng nhập Zalo Admin\n2. Tạo ứng dụng OA\n3. Lấy Access Token\n4. Dán vào Dashboard > Config > Zalo\n\n### Webchat\n1. Vào Dashboard > Config > Webchat\n2. Copy đoạn script\n3. Dán vào website của bạn trước thẻ </body>` }
];

export default function DocsPage() {
  const [active, setActive] = useState("getting-started");
  const current = guides.find(g => g.id === active)!;
  return (
    <div style={{minHeight:"100vh",background:"#0a0a0a",color:"#e5e5e5"}}>
      <header style={{position:"fixed",top:0,width:"100%",zIndex:50,background:"rgba(10,10,10,0.88)",backdropFilter:"blur(16px)",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
        <div className="container" style={{height:"72px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <Link href="/" style={{display:"flex",alignItems:"center",gap:"10px",fontSize:"1.4rem",fontWeight:800}}>
            <img src="/logo.png" alt="KodaElite" width="38" height="38" style={{borderRadius:"8px"}} />
            <span><span className="gradient-text">KODA</span><span style={{color:"#ccc"}}>ELITE</span></span>
          </Link>
          <nav style={{display:"flex",gap:"2rem",alignItems:"center"}}>
            <Link href="/" style={{color:"#888",fontSize:".9rem"}}>Trang chủ</Link>
            <Link href="/docs" style={{color:"#c0392b",fontSize:".9rem",fontWeight:600}}>Tài liệu</Link>
            <Link href="/login" style={{color:"#888",fontSize:".9rem"}}>Đăng nhập</Link>
          </nav>
        </div>
      </header>
      <div style={{paddingTop:"72px",display:"flex",maxWidth:"1200px",margin:"0 auto"}}>
        <aside style={{width:"280px",borderRight:"1px solid rgba(255,255,255,0.06)",padding:"2rem 1rem",position:"sticky",top:"72px",height:"calc(100vh - 72px)",overflowY:"auto"}}>
          <h3 style={{fontSize:".75rem",fontWeight:700,textTransform:"uppercase",color:"#666",marginBottom:"1rem",letterSpacing:"1px"}}>📖 Hướng Dẫn Sử Dụng</h3>
          {guides.map(g => (
            <button key={g.id} onClick={() => setActive(g.id)} style={{display:"flex",alignItems:"center",gap:".6rem",width:"100%",padding:".7rem .8rem",fontSize:".88rem",borderRadius:"8px",border:"none",cursor:"pointer",marginBottom:".3rem",textAlign:"left",background:active===g.id?"rgba(192,57,43,0.12)":"transparent",color:active===g.id?"#e74c3c":"#aaa",fontWeight:active===g.id?600:400,transition:"all .2s"}}>
              <span>{g.icon}</span>{g.title}
            </button>
          ))}
        </aside>
        <main style={{flex:1,padding:"2.5rem 3rem"}}>
          <div style={{display:"inline-block",padding:".3rem .8rem",borderRadius:"20px",background:"rgba(192,57,43,0.1)",color:"#c0392b",fontSize:".75rem",fontWeight:600,marginBottom:"1rem"}}>{current.icon} {current.title}</div>
          <h1 style={{fontSize:"2rem",fontWeight:800,marginBottom:".5rem"}}>{current.title}</h1>
          <p style={{color:"#888",marginBottom:"2rem"}}>{current.desc}</p>
          <div className="docs-content" style={{lineHeight:1.8,fontSize:".95rem"}} dangerouslySetInnerHTML={{__html: current.content.replace(/\n/g,"<br>").replace(/##\s(.*?)(<br>)/g,"<h2 style='font-size:1.4rem;font-weight:700;margin:2rem 0 1rem;color:#fff'>$1</h2>").replace(/###\s(.*?)(<br>)/g,"<h3 style='font-size:1.1rem;font-weight:600;margin:1.5rem 0 .5rem;color:#ddd'>$1</h3>").replace(/- (.*?)(<br>)/g,"<li style='margin-left:1.5rem;margin-bottom:.3rem'>$1</li>").replace(/\*\*(.*?)\*\*/g,"<strong style='color:#fff'>$1</strong>").replace(/`(.*?)`/g,"<code style='background:rgba(192,57,43,0.15);padding:.15rem .4rem;border-radius:4px;font-size:.85rem;color:#e74c3c'>$1</code>")}} />
        </main>
      </div>
    </div>
  );
}
