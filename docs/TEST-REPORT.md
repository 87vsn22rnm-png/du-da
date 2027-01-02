# Báo cáo kiểm thử

## 2.15.2
75/75 test tính toán cũ, 93/93 test Dư Dả hôm nay, 258/258 test trên app. Script độc lập vòng 3 đến 9 đạt hết. Chi tiết: [V2.15.2-REPORT.md](V2.15.2-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.15.1
75/75 test tính toán cũ, 62/62 test Dư Dả hôm nay, 252/252 test trên app. Script độc lập vòng 3 đến 8 đạt hết. Chi tiết: [V2.15.1-REPORT.md](V2.15.1-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.15.0
75/75 test tính toán cũ, 36/36 test Dư Dả hôm nay, 246/246 test trên app. Script độc lập vòng 3 đến 7 đạt hết. Chi tiết: [V2.15.0-REPORT.md](V2.15.0-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.7
75/75 test tính toán, 231/231 test trên app (218 cũ, 13 mới). Ngẫu nhiên: 2 lượt, mỗi lượt 3.000 sổ vay nợ với hai ví. Script độc lập vòng 7 có `--wallet`: 12/12, vòng 6: 18/18 và 2 INFO, vòng 5: 13/13, vòng 4: 10/10, vòng 3: 13/13. Chi tiết: [V2.14.7-REPORT.md](V2.14.7-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.6
75/75 test tính toán (71 cũ, 4 mới), 218/218 test trên app (207 cũ, 11 mới). Ngẫu nhiên: 2 lượt, mỗi lượt 3.000 sổ vay nợ. Script độc lập vòng 6: 18/18 và 2 INFO, vòng 5: 13/13, vòng 4: 10/10, vòng 3: 13/13. Bảng Expected, Actual: [V2.14.6-REPORT.md](V2.14.6-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.5
71/71 test tính toán (68 cũ, 3 mới), 207/207 test trên app (194 cũ, 13 mới). Ngẫu nhiên: 2 lượt, mỗi lượt 3.000 sổ vay nợ; 1.200 sổ ba thẻ trả lẫn nhau. Script độc lập vòng 5: 13/13, vòng 4: 10/10, vòng 3: 13/13. Bảng Expected, Actual: [V2.14.5-REPORT.md](V2.14.5-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.4
68/68 test tính toán (63 cũ, 5 mới), 194/194 test trên app (176 cũ, 18 mới). Ngẫu nhiên: 2 lượt, mỗi lượt 3.000 sổ vay nợ, chuẩn ngoại tệ tính độc lập với app. Script độc lập vòng 4: 10/10, vòng 3: 13/13. Bảng Expected, Actual: [V2.14.4-REPORT.md](V2.14.4-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.3
63/63 test tính toán (57 cũ, 6 mới), 176/176 test trên app (152 cũ, 24 mới). Ngẫu nhiên: 2 lượt, mỗi lượt 3.000 sổ vay nợ ghi qua chính app (`node tests/fuzz.js 3000`), 3.000 thẻ. Script độc lập vòng 3: 13/13. Bảng Expected, Actual: [V2.14.3-REPORT.md](V2.14.3-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.2
57/57 test tính toán (52 cũ, 5 mới), 151/151 test trên app (135 cũ, 16 mới). Bảng Expected, Actual: [V2.14.2-REPORT.md](V2.14.2-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.1
52/52 test tính toán, 135/135 test trên app. Bảng Expected, Actual: [V2.14.1-REPORT.md](V2.14.1-REPORT.md).

iPhone thật, Safari, Android thật, Claude DB với máy chủ thật: NOT TESTED.

## 2.14.0
47/47 test tính toán, 117/117 test trên app (95 cũ, 22 mới). Chromium, dữ liệu giả. Bảng đầy đủ: [V2.14-REPORT.md](V2.14-REPORT.md).

16 test DD-214-01, 02, 04, 05, 06, 07 (trừ DD07b) được chạy thêm trên mã 2.13: cả 16 FAIL.

| Mục | Kết quả |
|---|---|
| iPhone thật, Safari, Android thật | NOT TESTED |
| Đồng bộ Claude DB với máy chủ thật (chỉ chạy bản giả lập) | NOT TESTED |

## 2.13.0
39/39 test tính toán, 95/95 test trên app.

| Mục mới | Kết quả |
|---|---|
| Chuyến đi trừ vào một hũ: khoản cũ, khoản mới, đổi tên, gộp hũ, xóa chuyến, hoàn tác | PASS |
| Chưa lập hũ thì chuyến đi như trước | PASS |
| Điện thoại thật | NOT TESTED |

## 2.12.0
38/38 test tính toán, 93/93 test trên app.

| Mục mới | Kết quả |
|---|---|
| Báo ví âm, ghi bù lần rút, nhập số tiền thật, hoàn tác | PASS |
| Đổi ví cho nhiều khoản, hóa đơn tách mục đi cùng nhau, khoản lãi vay không bị đổi | PASS |
| Sửa ví đang âm thành số dương; tài khoản được phép âm | PASS |
| Điện thoại thật | NOT TESTED |

## 2.11.1
Bỏ nút 000 cạnh ô nhập tiền: PASS. Chạy lại đủ 37/37 và 90/90.

## 2.11.0
37/37 test tính toán, 90/90 test trên app.

| Mục mới | Kết quả |
|---|---|
| Hũ có số tiền cần, hạn, tiền có sẵn; sửa tỷ lệ không làm mất | PASS |
| Ví để dành của sổ cũ: đủ tiền, dùng và sửa được, sổ gốc không tự đổi | PASS |
| Điện thoại thật | NOT TESTED |

## 2.10.0
37/37 test tính toán, 89/89 test trên app.

| Mục mới | Kết quả |
|---|---|
| Lập hũ, tự chia, tự trừ, sửa và xóa khoản, tỷ lệ lẻ, không mất đồng nào khi làm tròn | PASS |
| Đổi tỷ lệ, gộp hũ, chuyển giữa hũ, đổi danh mục, hoàn tác, ngừng, sao lưu | PASS |
| Điện thoại thật | NOT TESTED |

## 2.9.0
36/36 test tính toán, 86/86 test trên app.

| Mục mới | Kết quả |
|---|---|
| Chuyến đi: tự chọn ngoại tệ và nhãn, gõ nhanh, kết thúc, sửa tên, xóa, hoàn tác, sao lưu | PASS |
| Tỷ giá theo ngày, đổi ngày, tỷ giá tự nhập được giữ | PASS |
| GitHub ghi tỷ giá qua nhiều ngày liên tiếp | NOT TESTED |
| Điện thoại thật | NOT TESTED |

## 2.8.2
33/33 test tính toán, 83/83 test trên app. Lỗi đơn vị tiền đè lên số chỉ thấy trên Safari, không tái hiện được bằng Chromium: bản sửa trên Safari thật là NOT TESTED.

## 2.8.1
33/33 test tính toán, 83/83 test trên app.

| Mục mới | Kết quả |
|---|---|
| Bàn phím số chỉ hiện khi chạm số tiền, chạm chỗ khác thì ẩn, lưu thiếu số thì tự mở | PASS |
| Khung màn hình trên iPhone thật, người dùng xác nhận ở bản 2.8.0 | PASS |
| Bàn phím số trên điện thoại thật | NOT TESTED |

## 2.8.0
33/33 test tính toán, 82/82 test trên app.

| Mục mới | Kết quả |
|---|---|
| Chi bằng ngoại tệ, số lẻ, sửa tỷ giá, đổi lại VND, tách mục, Excel | PASS |
| Cho vay, đi vay ngoại tệ; trả từng phần; chênh lệch tỷ giá; sửa, xóa, hoàn tác | PASS |
| Chưa có mạng và chưa có tỷ giá thì nhập tay | PASS |
| Mở sổ bằng bản 2.7.0, số dư ví vẫn đúng | PASS |
| Điện thoại thật | NOT TESTED |

## 2.7.0
33/33 test tính toán, 79/79 test trên app.

| Mục mới | Kết quả |
|---|---|
| Mua mới, mua thêm, trả bằng thẻ; sửa, xóa, hoàn tác; không vào khoản chi | PASS |
| Không xóa được lần mua khi phần đó đã bán | PASS |
| Biểu đồ khớp sổ và giá từng tháng, khớp số hiện tại, ẩn khi che số | PASS |
| Giá cuối tháng do GitHub ghi khi sang tháng mới, trên máy chủ thật | NOT TESTED |
| Điện thoại thật | NOT TESTED |

## 2.6.2
30/30 test tính toán, 76/76 test trên app.

| Mục mới | Kết quả |
|---|---|
| Nút con mắt chỉ che tổng tài sản ròng | PASS |
| Giả lập chiều cao báo đúng nhưng dàn trang thiếu 62 điểm | PASS |
| iPhone thật | NOT TESTED |

## 2.6.1
Trên iPhone thật: FAIL, khoảng trống vẫn còn.

30/30 test tính toán, 75/75 test trên app.

| Mục mới | Kết quả |
|---|---|
| Giả lập iPhone báo thiếu chiều cao: thanh điều hướng, bảng nhập chạm đáy | PASS |
| Máy báo đúng chiều cao, mở bằng trình duyệt: khung không đổi | PASS |
| iPhone thật | NOT TESTED |

## 2.6.0
30/30 test tính toán, 74/74 test trên app.

| Mục mới | Kết quả |
|---|---|
| Bán một phần, bán hết, giá khác giá web, tiền thực nhận khác giá nhân số lượng | PASS |
| Sửa, xóa, hoàn tác lần bán; sửa tài sản đã bán một phần | PASS |
| Không vào khoản thu; báo cáo, bộ lọc, Excel, sao lưu và khôi phục | PASS |
| Điện thoại thật | NOT TESTED |

## 2.5.0
28/28 test tính toán, 71/71 test trên app.

| Mục mới | Kết quả |
|---|---|
| GitHub lấy tỷ giá thật từ Vietcombank và ghi file | PASS |
| USD, EUR, JPY có số lẻ; tỷ giá mới, sổ không đổi; mất mạng | PASS |
| Tỷ giá vô lý, file lỗi, loại tiền không có giá | PASS |
| Lịch chạy tự động trong nhiều ngày | NOT TESTED |

## 2.4.0
27/27 test tính toán, 70/70 test trên app.

| Mục mới | Kết quả |
|---|---|
| GitHub lấy giá thật từ PNJ và ghi file | PASS |
| Tính theo chỉ, lượng, loại vàng; giá mới thì giá trị đổi, sổ không đổi | PASS |
| Mất mạng, file lỗi, giá vô lý, giá cũ | PASS |
| Vàng nhập tay ở bản trước giữ nguyên | PASS |
| Lịch chạy tự động của GitHub trong nhiều ngày | NOT TESTED |

## 2.3.1
26/26 test tính toán, 67/67 test trên app.

| Mục mới | Kết quả |
|---|---|
| Sửa tên người vay, tên trong tiền lãi đổi theo, hoàn tác | PASS |
| Đổi cho vay thành đi vay, số dư ví tính lại, hoàn tác | PASS |
| Chuyển một lần vay hay trả sang người khác; chặn khi đã trả nhiều hơn số vay | PASS |

## 2.3.0
26/26 test tính toán, 63/63 test trên app. Các mục của bản trước chạy lại đều PASS.

| Mục mới | Kết quả |
|---|---|
| Nhãn: gắn, lọc mọi tháng, tổng, đổi tên, gỡ, hoàn tác | PASS |
| Tách hóa đơn mới, đã ghi, định kỳ; hoàn tác | PASS |
| Nhập sao kê nhận hóa đơn đã tách | PASS |
| Tài sản khác: thêm, sửa, xóa, tạm lãi, giá cũ | PASS |
| Excel, sao lưu, khôi phục có nhãn và tài sản | PASS |
| V2.2 mở, sửa sổ của V2.3, nhãn và tài sản còn nguyên | PASS |
| Nâng cấp từ V1.0, V2.0, V2.1, V2.2 đã cài | PASS |
| iPhone, Android thật | NOT TESTED |

## 2.2.0
24/24 test tính toán, 56/56 test trên app. Các mục của bản trước chạy lại đều PASS.

| Mục mới | Kết quả |
|---|---|
| Đọc .xlsx (tạo bằng openpyxl), CSV, UTF-16, bảng HTML | PASS |
| Nhận cột, chọn cột bằng tay, số tiền không có dấu, tháng trước ngày sau | PASS |
| Nhận khoản đã có, nhập lại cùng file không trùng, hoàn tác cả lần nhập | PASS |
| Lỗi bộ nhớ khi nhập: sổ không đổi | PASS |
| So số dư, không tự sửa | PASS |
| File 3.000 dòng | PASS |
| Dự báo có chi hằng ngày | PASS |
| Nâng cấp từ V1.0, V2.0, V2.1 đã cài | PASS |
| File sao kê thật của từng ngân hàng | NOT TESTED |
| Chọn file trên iPhone, Android thật | NOT TESTED |

## 2.1.0
19/19 test tính toán, 49/49 test trên app, cùng môi trường như bên dưới. Toàn bộ 28 mục của 2.0.0 chạy lại đều PASS.

| Mục mới | Kết quả |
|---|---|
| Ghi nhanh: số tiền, danh mục, ngày, ví, không ghi đè lựa chọn của người dùng | PASS |
| Khoản hay ghi theo giờ | PASS |
| Sao lưu có mật khẩu: mã hóa, sai mật khẩu, file bị sửa, khôi phục đủ | PASS |
| Nhắc sao lưu theo chu kỳ | PASS |
| File lịch: quy tắc lặp đọc bằng thư viện độc lập, ngày 31 | PASS |
| Nâng cấp từ V1.0 và V2.0 đã cài, sổ còn nguyên | PASS |
| Thêm file vào Lịch trên iPhone, Android | NOT TESTED |
| Bảng Chia sẻ và thời gian mã hóa trên điện thoại thật | NOT TESTED |

## 2.0.0

Môi trường: Chromium qua Playwright, giả lập iPhone 13, máy chủ cục bộ. Kết quả: 15/15 test tính toán, 42/42 test trên app.

PASS nghĩa là test tự động đã chạy và đạt trong môi trường trên, **không** phải trên điện thoại thật.

| # | Mục | Kết quả | Ghi chú |
|---|---|---|---|
| 1 | Thêm, sửa, xóa khoản thu | PASS | |
| 2 | Thêm, sửa, xóa khoản chi | PASS | |
| 3 | Chuyển tiền giữa ví | PASS | không vào thu, chi |
| 4 | Hoàn tác | PASS | |
| 5 | Chuyển giao dịch qua tháng khác | PASS | |
| 6 | Cho vay, đi vay | PASS | |
| 7 | Trả nợ một phần | PASS | |
| 8 | Trả vượt gốc, tách lãi | PASS | |
| 9 | Giao dịch định kỳ | PASS | |
| 10 | Chống ghi trùng một kỳ | PASS | hai cửa sổ cùng ghi |
| 11 | Hạn mức | PASS | |
| 12 | Mục tiêu tiết kiệm | PASS | |
| 13 | Số dư ví | PASS | 60 giao dịch ngẫu nhiên, so với tính độc lập |
| 14 | Sao lưu JSON | PASS | |
| 15 | Nhập bản sao lưu cũ | PASS | file dạng V1 |
| 16 | Khôi phục | PASS | file lỗi, giữ bản cũ, đủ dữ liệu V2 |
| 17 | Lỗi bộ nhớ | PASS | đầy bộ nhớ, sổ hỏng, sổ biến mất, hai cửa sổ |
| 18 | Mất mạng | PASS | đồng bộ với máy chủ **giả lập** |
| 19 | Nhập CSV | PASS | chưa thử file lưu từ Excel thật |
| 20 | Thẻ tín dụng | PASS | |
| 21 | Dịch vụ đăng ký | PASS | |
| 22 | Dự báo dòng tiền | PASS | |
| 23 | Chốt kỳ | PASS | |
| 24 | PIN | PASS | |
| 25 | Xuất Excel | PASS | đọc bằng openpyxl |
| 26 | Cài PWA | PASS | Chromium báo đủ điều kiện cài |
| 27 | Offline | PASS | |
| 28 | Nâng cấp không mất dữ liệu | PASS | từ service worker V1.0 thật |

Thêm: giao diện tối, không tràn ngang từ 320 đến 820 px ở cỡ chữ lớn nhất, không có yêu cầu nào ra ngoài, TEST và PROD tách sổ, sổ 10.000 giao dịch: đều PASS.

## Trên địa chỉ TEST thật
https://87vsn22rnm-png.github.io/du-da/test/, kiểm tra ngày 31/12/2026 bằng Chromium: mở app, ghi khoản chi, sao lưu, đủ điều kiện cài, mở lại khi mất mạng, không có yêu cầu nào ra ngoài. Mọi file đăng lên giống hệt mã nguồn. Đều PASS.

## NOT TESTED
| Mục | Lý do |
|---|---|
| Safari, iPhone thật, thêm vào màn hình chính, safe area, bảng Chia sẻ khi sao lưu | không có thiết bị, không có WebKit |
| Android thật | không có thiết bị |
| Cơ sở dữ liệu Claude thật | không đụng vào sổ đang dùng |
| Mở file xuất bằng Microsoft Excel | không có Excel |
