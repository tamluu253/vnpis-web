---
canonical: 'https://vnpis.com/blog/scan-3d-nguoc-lam-do-ga-tu-mau-that'
schema_type: TechnicalArticle
publisher_mst: 0318266611
title: 'Không Có File 3D (STEP/STL)? Quy Trình Scan 3D Ngược Từ Mẫu Thật Để Làm Đồ Gá Trong 48h'
description: >-
  Hướng dẫn quy trình đo kiểm và Scan 3D ngược (Reverse Engineering) từ sản phẩm mẫu thực tế để thiết kế & in 3D đồ gá (Jig) cho máy in Pad, in Lụa khi xưởng không có sẵn file CAD 3D (STEP/IGES/STL).
date: '2027-01-05T09:00:00.000Z'
category: In 3D Đồ Gá (Jig)
code: 3D-JIG-07
author: VNPIS Engineering Team
image: /images/services/3d-printing-screen-jig.jpg
tags:
  - thiết kế đồ gá in 3D theo yêu cầu
  - làm đồ gá không có bản vẽ 3D
  - scan 3D ngược làm jig
  - đo kiểm mẫu làm khuôn gá
  - in 3D đồ gá TPHCM
---

> **Tóm tắt nhanh (TL;DR):** Hơn 70% xưởng gia công in Pad và in Lụa tại Việt Nam chỉ nhận được **sản phẩm mẫu thực tế** từ khách hàng mà không có file thiết kế 3D (`STEP`/`IGES`/`STL`). Tại VNPIS, bạn chỉ cần gửi 2–3 mẫu thật về xưởng: kỹ sư sẽ thực hiện **đo kiểm chính xác hoặc Scan 3D ngược (Reverse Engineering)**, thiết kế lòng khuôn âm bản ôm khít và in hoàn chỉnh bộ đồ gá Jig trong **48–72 giờ**.

Một rào cản tâm lý rất lớn khiến nhiều chủ xưởng in ngại tiếp cận công nghệ in 3D đồ gá là câu hỏi: *"Khách hàng chỉ đưa cho xưởng tôi vài cái nắp chai / vỏ nhựa mẫu thật, họ không chịu gửi file thiết kế 3D vì lý do bảo mật, vậy làm sao in 3D đồ gá được?"*

Câu trả lời là **hoàn toàn làm được — thậm chí còn chuẩn xác hơn cả file thiết kế gốc** vì nhiều sản phẩm nhựa ép phun thực tế có độ co ngót (shrinkage) sai lệch 0.1–0.3 mm so với bản vẽ 3D ban đầu.

---

## 1. Tại Sao Đo Kiểm / Scan 3D Từ Mẫu Thật Đôi Khi Còn Chuẩn Hơn File CAD Gốc?

| Yếu tố thực tế | Dùng file CAD 3D gốc từ hãng | Đo kiểm / Scan 3D ngược từ mẫu thật tại VNPIS |
| :--- | :--- | :--- |
| **Độ co ngót nhựa ép phun (Shrinkage)** | Bản vẽ lý thuyết chưa tính co ngót thực tế | **Khớp 100% với kích thước thực tế của lô hàng đang in** |
| **Gờ khuôn (Parting line) & vết cổng phun** | Thường không thể hiện trên file CAD | **Được trừ khe hở (clearance) chủ động, không bị kênh phôi** |
| **Tính bảo mật của khách hàng** | Khách hàng ngại gửi file thiết kế gốc | **Không cần xin file gốc, xử lý ngay từ mẫu phôi thực tế** |

---

## 2. Quy Trình 4 Bước Từ Mẫu Thật Đến Bộ Đồ Gá In 3D Hoàn Chỉnh Tại VNPIS

### Bước 1: Tiếp Nhận Mẫu Thực Tế & Khảo Sát Yêu Cầu In (Giờ 0 – 4)
- Bạn gửi 2–3 sản phẩm mẫu thật (nên gửi ít nhất 2 cái để kỹ sư kiểm tra dung sai giữa các phôi cùng lô) về địa chỉ xưởng VNPIS TP.HCM.
- Cung cấp nhanh 3 thông tin: **vị trí cần in logo/chữ**, **loại máy in Pad hay máy in Lụa đang dùng**, và **kích thước lỗ bắt bàn máy** (nếu muốn bắt thẳng không qua kẹp).

### Bước 2: Đo Kiểm Cơ Khí & Scan 3D Ngược (Giờ 4 – 12)
- Với các sản phẩm hình học đối xứng (trụ, hộp, côn, mặt vát): Kỹ sư dùng thước cặp điện tử, đồng hồ so và dưỡng đo bán kính để dựng trực tiếp biên dạng chuẩn xác đến **±0.05 mm**.
- Với các sản phẩm cong hữu cơ phức tạp (chuột máy tính, nắp mỹ phẩm bo tròn đa chiều, tay cầm, linh kiện ô tô): Sử dụng công nghệ **Scan 3D ánh sáng cấu trúc độ phân giải cao** thu thập đám mây điểm (point cloud), sau đó dựng lại bề mặt CAD mịn (Reverse Engineering).

### Bước 3: Thiết Kế Lòng Khuôn Ôm Khít & Tối Ưu Thao Tác (Giờ 12 – 20)
- Dựng lòng khuôn âm bản (Conformal Nest) với **khe hở lắp ghép tối ưu (+0.1 đến +0.2 mm tùy vật liệu phôi)** giúp sản phẩm thả vào êm ái nhưng không hề có độ rơ lắc.
- Xoay góc sản phẩm để bề mặt in nằm ngang tuyệt đối với đầu silicone / khung lụa.
- Thêm các chi tiết thực chiến xưởng in: rãnh vát ngón tay (finger relief), lỗ thoát khí, vị trí cấy ren đồng, rãnh T-slot và phần lót đệm TPU nếu cần.

### Bước 4: In 3D Công Nghiệp, Test Lắp Thử Mẫu Thật & Giao Hàng (Giờ 20 – 48/72)
- In 3D bằng vật liệu kỹ thuật đã chốt (`PETG`, `PA-CF`, `TPU`, `SLA` hoặc `SLS PA12`).
- **Điểm khác biệt tại VNPIS:** Trước khi đóng gói gửi trả, kỹ sư sẽ **đặt trực tiếp chính sản phẩm mẫu thật của bạn vào bộ Jig vừa in** để kiểm tra độ ôm khít, độ rơ khi ấn lực và tốc độ nhấc thả. Nếu cần tinh chỉnh dù chỉ 0.1 mm, VNPIS chỉnh ngay lập tức tại xưởng.

---

## 3. Cần Chuẩn Bị Gì Trước Khi Gửi Mẫu Cho VNPIS?

Để quy trình diễn ra thần tốc nhất (chỉ 48 giờ), bạn chỉ cần chuẩn bị:
- **2–3 sản phẩm mẫu sạch** (đúng lô hàng sắp chạy sản xuất).
- **1 mẫu đã vẽ đánh dấu vị trí in** (hoặc gửi ảnh chụp đánh dấu vùng cần in logo/chữ qua Zalo).
- **Ảnh chụp bàn gá máy in** hiện tại kèm khoảng cách lỗ bắt vít (nếu muốn VNPIS tạo sẵn lỗ bắt khớp bàn máy).

---

## 4. Câu Hỏi Thường Gặp (FAQ)

### Chi phí Scan 3D ngược và thiết kế đồ gá có đắt không?
Rất hợp lý. Mức phí thiết kế / dựng lại biên dạng tại VNPIS chỉ bằng một phần nhỏ so với chi phí phay CNC, và đặc biệt **được miễn giảm sâu khi bạn đặt làm từ 4 bộ Jig trở lên** (bộ mâm xoay) hoặc đang là khách hàng mua máy/vật tư tại VNPIS.

### Mẫu sản phẩm màu đen bóng hoặc trong suốt (thủy tinh, nhựa PET trong) có Scan 3D được không?
Hoàn toàn được. Kỹ sư VNPIS sử dụng bình xịt phủ mờ chuyên dụng tự bay hơi (3D Scanning Spray) hoàn toàn không làm hỏng hay để lại dấu vết trên bề mặt sản phẩm mẫu sau khi quét.

### VNPIS có trả lại sản phẩm mẫu sau khi hoàn thiện đồ gá không?
Có. Toàn bộ sản phẩm mẫu thực tế sẽ được đóng gói cẩn thận và gửi trả lại đầy đủ kèm theo bộ đồ gá in 3D hoàn thiện.

---

### 📦 Gửi Mẫu Thật — Nhận Bộ Đồ Gá Chuẩn Khớp Trong 48 Giờ

- 👉 **Xem chi tiết quy trình & đặt lịch:** [**Dịch Vụ In 3D Đồ Gá (Jig) Cho In Pad & In Lụa VNPIS**](/services/3d-printing-jig)
- 👉 **Xem bảng giá tham khảo:** [Báo Giá Dịch Vụ In 3D Đồ Gá (Jig) Mới Nhất 2027](/blog/bao-gia-in-3d-do-ga-jig-tphcm)
- 📞 **Hotline / Zalo Kỹ Sư 24/7:** `0987 453 866` — Nhắn Zalo để nhận địa chỉ gửi mẫu tại TP.HCM và tư vấn miễn phí!
