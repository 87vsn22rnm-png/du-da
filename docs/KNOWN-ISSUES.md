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
| 11 | Chi hằng ngày trong dự báo là mức trung bình, cần ghi sổ đủ 4 tuần. Mua bằng thẻ được trừ ngay, sớm hơn ngày trả thẻ thật. Khoản định kỳ trả bằng thẻ được trừ vào ngày gia hạn, không phải ngày trả thẻ. | Có ghi chú trong app |
| 12 | Ngày nghỉ, phí và lãi thẻ tín dụng không được tính. | Đối chiếu với sao kê ngân hàng |
| 13 | Hai thiết bị gửi cùng một khoản trong cùng tích tắc có thể không được nhận ra là xung đột. | Hiếm, chỉ khi đồng bộ |
| 14 | Google Lịch trên Android có thể không mở được file `.ics`. | Nhập trên máy tính tại calendar.google.com |
| 15 | Ghi nhanh chỉ nhận số viết bằng chữ số (35k, 35.000, 1tr2), không nhận "ba mươi lăm nghìn". | Xem lại số lớn trên màn hình trước khi Lưu |
| 16 | Nhập sao kê mới thử với file mẫu tự tạo, chưa thử với file thật của ngân hàng nào. | Xem dòng "Số dư trong file" và phần so số dư trước khi nhập |
| 17 | Chưa đọc được PDF, file .xls kiểu cũ và file có mật khẩu. | Tải dạng .xlsx hoặc CSV, hoặc mở bằng Excel rồi lưu lại |
| 18 | Khoản đã ghi tay lệch quá 3 ngày so với sao kê, hoặc đã ghi vào ví khác, không được nhận ra là trùng. | Xem lại sau khi nhập, có thể hoàn tác cả lần nhập |
| 19 | Vay nợ trong sao kê không tự gắn với người vay. | Chọn "Không nhập" cho khoản đó rồi ghi ở mục Vay nợ |
| 20 | Đọc .xlsx cần iOS 16.4 hoặc Chrome 103 trở lên. | Dùng CSV trên máy cũ |
| 21 | Mỗi khoản có một nhãn. Chuyển ví và vay nợ không gắn nhãn. | Ghi thêm vào ghi chú |
| 22 | Các phần của hóa đơn đã tách sửa và xóa riêng từng phần. | Ngay sau khi tách thì Hoàn tác được cả hóa đơn |
| 23 | Mua tài sản bằng tiền trong ví phải ghi thêm một khoản chi, nên tháng đó chi sẽ cao. Giá tài sản không tự cập nhật. | Gắn nhãn cho khoản mua để dễ lọc |
| 24 | V2.2 trở về trước mở được sổ mới và giữ nguyên nhãn, tài sản, nhưng không hiện chúng, và tài sản ròng ở đó không gồm tài sản khác. Đổi ngày sang tháng khác bằng bản cũ sẽ mất nhãn. | Cập nhật app trên mọi máy |
| 25 | Giá vàng không theo thời gian thực: GitHub lấy mỗi 30 phút từ 8:17 đến 18:47 và có thể trễ. Là giá PNJ mua vào, tiệm khác có thể trả khác. | Xem giờ kiểm tra ngay dưới danh sách tài sản |
| 26 | Nguồn giá PNJ không phải API có cam kết, có thể đổi hoặc ngừng. GitHub cũng tắt lịch chạy nếu kho mã không có hoạt động 60 ngày. | App giữ giá gần nhất, báo "đã cũ" sau 3 ngày. Bật lại ở trang Actions, hoặc chọn "Tự nhập giá" |
| 27 | Ngoại tệ tính theo giá bán ra của Vietcombank. Số tiền Việt nhận được khi đổi cho ngân hàng thường ít hơn, vì ngân hàng trả theo giá mua vào. | Có ghi chú trong app; muốn giá khác thì chọn "Tự nhập giá" |
| 28 | Tự nhập tỷ giá chỉ nhận số nguyên, nên kém chính xác với tiền có giá nhỏ như KRW. | Dùng tỷ giá Vietcombank |
| 29 | Bán một phần thì tiền đã mua được chia theo tỷ lệ số lượng, không theo từng lần mua. | Muốn tách riêng thì nhập mỗi lần mua thành một tài sản |
| 30 | Biểu đồ tài sản ròng dùng giá gần nhất cho tháng chưa có giá. Giá vàng, tỷ giá từng tháng chỉ có từ 1/2027. | Từ 1/2027 trở đi sẽ đúng dần |
| 31 | Tài sản "Đã có từ trước" được tính từ lúc bắt đầu sổ, kể cả khi mua sau đó mà không trả từ ví. | Ghi lần mua trả từ ví |
| 32 | Khoản mua tài sản đã ghi thành khoản chi ở bản trước không tự đổi. | Xóa khoản chi đó rồi ghi lại bằng Mua |
| 33 | Tỷ giá theo ngày chỉ có từ ngày phát hành 2.9 và giữ 90 ngày. Ngày cũ hơn dùng giá cuối tháng đó, hoặc giá gần nhất. | Bấm vào dòng tỷ giá để sửa |
| 34 | Nợ ngoại tệ tính vào tài sản ròng theo tỷ giá lúc vay, chênh lệch chỉ ghi khi trả. | Trang khoản nợ có hiện số theo giá hôm nay |
| 35 | Ví vẫn chỉ tính bằng đồng. Chuyển ví và khoản định kỳ chưa nhập được ngoại tệ. | Tiền mặt ngoại tệ ghi ở Tài sản khác |
| 36 | Chỉ một chuyến đi được bật cùng lúc. Hai chuyến trùng ngày thì chuyến đi sau được dùng. | Kết thúc chuyến kia |
| 37 | Hũ là cách phân bổ, không phải ví. Tổng các hũ có thể khác tổng số dư ví, vì hũ chỉ tính thu chi từ ngày bắt đầu. | Chọn ngày bắt đầu trùng ngày nhận lương |
| 38 | Một danh mục chỉ thuộc một hũ, trừ khi chuyến đi chọn hũ riêng. | Chuyển giữa các hũ khi cần |
| 39 | Đổi ví cho nhiều khoản chỉ áp dụng cho thu và chi, không gồm vay nợ, chuyển ví, mua bán tài sản. | Mở từng khoản để sửa |
| 40 | Kỳ sao kê, số quá hạn của thẻ là ước tính từ các khoản đã ghi, chưa có phí, lãi và ngày ngân hàng ghi sổ. | Khi trả, theo số trên sao kê thật |
| 41 | Nếu ở bản 2.13 trở về trước đã sửa số dư ví trong lúc có khoản ghi trước, số dư hôm nay ở 2.14 sẽ lệch đúng bằng khoản ghi trước đó. | Mở Sửa ví, nhập lại số dư thật |
| 42 | Thẻ trả thừa đã bị bản cũ đổi thành nợ thì app không tự sửa lại, vì không biết số nào đúng. | Sửa ví, bật "Thẻ đang dư tiền", nhập số đúng |
| 43 | Khi che số tiền, ô đang nhập và file xuất ra vẫn là số thật. Ghi chú do người dùng tự gõ có số tiền cũng không được che. | Đóng form khi có người nhìn |
| 44 | TEST và bản chính tách sổ, cache và IndexedDB, nhưng cùng tên miền nên dùng chung dung lượng trình duyệt. | Tách hẳn cần tên miền khác |
| 45 | Dự báo dùng mức chi hằng ngày trung bình, trừ dần mỗi ngày kể cả khi người dùng chi bằng thẻ. | Tắt "Tính chi hằng ngày" |
| 46 | Dự báo coi nợ và thẻ được trả đúng ngày đến hạn, kể cả khi lần trả được ghi cho ngày sau đó. | Có cảnh báo trễ hạn. Sửa ngày trả nếu đã đổi kế hoạch |
| 47 | Trả thẻ từ ví đang ẩn sau ngày đến hạn: dự báo vẫn trừ tiền khả dụng vào ngày đến hạn. | Ghi lần trả trước hạn, hoặc hiện lại ví |
| 48 | Khi trình duyệt không cho giữ bản cũ, app báo nhưng vẫn cho ghi tiếp, vì bản này không đổi cấu trúc sổ. | Sao lưu ra file |
| 49 | Khoản vay không vào ví ghi bằng bản trước 2.14.3 có thể không lưu ngày. Từ 2.14.3 mọi lần vay đều lưu ngày. Với sổ cũ, app báo phần không có ngày và cho đặt lại, nhưng nếu phần đó gồm nhiều lần vay khác ngày thì chỉ đặt được một ngày chung. | Mở khoản nợ, bấm Sửa, đặt ngày vay. Nhiều lần khác ngày thì ghi lại từng lần |
| 50 | Từ 2.14.3 không tạo được lần vay sau hạn mà không chọn cách xử lý. Sổ cũ đã có thì phần vay sau hạn được coi là chưa có hạn: không báo quá hạn, không nằm trong dự báo, trang khoản nợ nói rõ. | Đặt ngày hẹn mới |
| 51 | Hai cửa sổ ghi cách nhau vài mili giây: trình duyệt không cho khóa tuyệt đối `localStorage`. Khôi phục và nhập file có chờ và so lại, khoản ghi tay thì chỉ so lại. | Không ghi ở hai cửa sổ cùng một lúc |
| 52 | Trình duyệt không có Web Locks (Safari trước 15.4): hai lần khôi phục cùng lúc chỉ được chặn bằng so lại. | Khôi phục ở một cửa sổ |
| 53 | Sổ được cứu từ bản lưu có khoản lỗi: file sao lưu xuất ra khi chưa sửa các khoản đó sẽ bị từ chối lúc nhập lại. | Sửa hoặc xóa ở Kiểm tra dữ liệu trước khi sao lưu |
| 54 | Trả thẻ luôn trừ vào kỳ cũ nhất trước. Bấm Ghi ở kỳ mới khi kỳ cũ chưa trả thì tiền vẫn tính cho kỳ cũ, form có nhắc. Ngân hàng có thể phân bổ khác. | Trả kỳ cũ trước, đối chiếu sao kê |
| 55 | Chi hằng ngày nhận ra khoản định kỳ ghi tay theo tên (trong khoảng nửa kỳ) hoặc đúng số tiền (lệch tối đa 3 ngày). Khoản thường ngày trùng đúng số tiền, ví, danh mục và gần ngày đó có thể bị bỏ ra, nhiều nhất một khoản mỗi kỳ. | Ghi khoản định kỳ bằng nút Ghi |
| 56 | Sổ cũ có lần trả trước ngày vay được giữ nguyên, app chỉ báo ở Kiểm tra dữ liệu. | Sửa ngày lần trả |
| 57 | Lần trả ngoại tệ bị lệch do đổi ngày ở bản trước 2.14.4: app chỉ nhận ra khi ngoại tệ đã trả hết. | Mở lần trả đó, đổi sang ngày khác rồi đổi lại |
| 58 | Đã sửa ở 2.14.5: đổi ngày trả nợ tiền Việt thì khoản lãi đi kèm đổi ngày theo. | |
| 59 | Trả thẻ muộn bằng thẻ khác: dự báo trừ tiền vào ngày hạn của thẻ được trả, không phải hạn của thẻ nguồn. Tổng không đổi. | Sửa ngày trả về trước hạn |
| 61 | Khoản lãi tiền Việt đã lệch ngày từ bản trước 2.14.5 không tự sửa. | Mở khoản lãi, đặt cùng ngày với lần trả |
| 62 | Khoản chuyển ví đã bị bản 2.14.4 biến thành chênh lệch tỷ giá: app báo trong Kiểm tra dữ liệu nhưng không khôi phục được ngày và ghi chú cũ. | Mở khoản đó, chọn lại Chuyển ví, sửa ngày và ghi chú |
| 63 | Khoản đi kèm đã có ngày riêng nhưng bị dời trùng ngày gốc trước 2.14.6, hoặc ví riêng trùng ví gốc trước 2.14.7: app không nhận ra, coi là đi theo. | Sau khi sửa lần trả, mở khoản đi kèm và đặt lại ngày hoặc ví. Từ đó app giữ riêng |
| 65 | Chênh lệch tỷ giá về 0 thì bị xóa. Nếu có lại, nó theo ngày của lần trả. | Mở khoản chênh lệch, đặt lại ngày |
| 66 | Đổi ví của lần trả tiền Việt trước 2.14.7: lãi vẫn ở ví cũ. App không đoán nên coi đó là ví riêng. | Mở khoản lãi, bấm "Ghi cùng ví lần trả" |
| 67 | Dư Dả hôm nay tính gộp mọi ví đang dùng. Một ví có thể thiếu dù tổng đủ. | Chuyển tiền giữa các ví trước ngày trả |
| 68 | Dư Dả hôm nay không trừ khoản vay chưa hẹn ngày và thẻ chưa đặt ngày sao kê. | Đặt ngày cho khoản vay và thẻ |
| 69 | Tiền trong hũ Tiết kiệm vẫn là tiền khả dụng và vẫn tính vào mức chi gợi ý. | Tự giữ lại phần của hũ khi xem gợi ý |
| 70 | Khoản phải trả sau ngày thứ 62, và khoản định kỳ chưa ghi nằm ngoài kỳ tính, chưa được trừ khi gợi ý. | Xem trang Dự báo 60 hoặc 90 ngày |
| 71 | Ghi trước lần trả nợ ngoại tệ có lời tỷ giá: gợi ý giữ đủ tiền gốc, nên có thể báo thiếu đúng bằng phần lời. | Ghi khi đã trả thật |
| 72 | Ghi trước thu nợ vào ví rồi chuyển số đó sang ví ẩn: gợi ý chỉ trừ lần chuyển, nên thấp hơn thực tế. | Ghi trước thu nợ thẳng vào ví ẩn |
