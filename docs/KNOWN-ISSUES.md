# Giới hạn đã biết

| # | Vấn đề | Cách xử lý |
|---|---|---|
| 1 | Chưa chạy trên iPhone và Safari thật. Mọi test dùng Chromium giả lập iPhone. | Làm theo UAT trước khi phát hành |
| 2 | Đồng bộ mới thử với máy chủ giả lập, chưa thử với cơ sở dữ liệu Claude thật. App trong Claude hiện tại chưa bị thay đổi. | Thử trên một bản sao trước khi cập nhật |
| 3 | PIN chỉ khóa màn hình, **không mã hóa** sổ. Người mở được máy và có công cụ vẫn đọc được. Quên PIN thì phải xóa sổ trên máy rồi khôi phục từ file. | Dùng khóa máy, giữ file sao lưu |
| 4 | File sao lưu có mật khẩu được mã hóa, quên mật khẩu là không mở lại được. File không mật khẩu và Excel thì ai cũng đọc được. | Lưu mật khẩu trong ứng dụng quản lý mật khẩu |
| 5 | iOS có thể xóa dữ liệu trang web lâu không dùng. Xóa icon là mất sổ. | Dùng bằng icon màn hình chính, sao lưu đều |
| 6 | Trên iPhone, Safari và icon màn hình chính là hai sổ riêng. | Chỉ dùng một nơi |
| 7 | Các trang khác cùng tài khoản github.io đọc được bộ nhớ của nhau. | Không đăng trang lạ lên cùng tài khoản, hoặc dùng tên miền riêng |
| 8 | Bộ nhớ khoảng 5 MB. 10.000 giao dịch chiếm khoảng 0,8 MB. | Mục Cài đặt cảnh báo khi gần đầy |
| 9 | App không có thông báo đẩy. File lịch không tự đổi khi sửa khoản trong app, và nhập lại có thể tạo lời nhắc trùng tùy ứng dụng lịch. | Xóa lời nhắc cũ trước khi nhập file mới |
| 10 | Giao dịch ghi ngày tương lai được tính ngay vào số dư ví, như V1.0. Dự báo thì xếp đúng ngày. | Mục Kiểm tra dữ liệu có liệt kê |
| 11 | Dự báo chưa gồm chi tiêu hằng ngày. Khoản định kỳ trả bằng thẻ được trừ vào ngày gia hạn, không phải ngày trả thẻ. | Có ghi chú trong app |
| 12 | Ngày nghỉ, phí và lãi thẻ tín dụng không được tính. | Đối chiếu với sao kê ngân hàng |
| 13 | Hai thiết bị gửi cùng một khoản trong cùng tích tắc có thể không được nhận ra là xung đột. | Hiếm, chỉ khi đồng bộ |
| 14 | Google Lịch trên Android có thể không mở được file `.ics`. | Nhập trên máy tính tại calendar.google.com |
| 15 | Ghi nhanh chỉ nhận số viết bằng chữ số (35k, 35.000, 1tr2), không nhận "ba mươi lăm nghìn". | Xem lại số lớn trên màn hình trước khi Lưu |
