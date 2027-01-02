# Các phiên bản

## 2.15.2 (bản TEST, chờ duyệt)
- Dư Dả hôm nay xét cả khoản chi ghi trước trong 62 ngày tới. Cách tính hiện khoản đó.
- Tiền thu nợ ghi trước đi qua nhiều ví ẩn vẫn chưa được tính.
- Lỗ tỷ giá của khoản đã thu được trừ đúng.
- Hoàn tiền vào thẻ chỉ tính từ sau ngày hẹn.
- Khoản mua hôm nay chỉ trừ một lần, kể cả khi trả qua thẻ khác.

## 2.15.1 (bản TEST, chờ duyệt)
- Dư Dả hôm nay không tính tiền người khác hẹn trả, kể cả lãi và khi thu vào thẻ.
- Ghi trước lần trả đủ nợ hoặc thẻ không còn làm mất cảnh báo thiếu tiền.
- Mua bằng thẻ rồi trả thẻ không làm giảm mức chi hai lần.
- Chỉ có dư nợ thẻ thì vẫn hiện cảnh báo.
- Khi thiếu tiền, Cách tính nói rõ thiếu bao nhiêu và ngày nào. Hũ Tiết kiệm được giải thích rõ.

## 2.15.0 (bản TEST, chờ duyệt)
- Tổng quan có khu vực "Dư Dả hôm nay": gợi ý chi hôm nay, tiền khả dụng, khoản phải trả trước khi có tiền vào, số dự kiến cuối tháng.
- Báo trước ngày và số tiền thiếu nếu không đủ trả khoản đến hạn.
- Nút "Xem cách tính" cho xem từng bước.

## 2.14.7 (bản TEST, đã nghiệm thu)
- Đổi ví của lần trả hoặc thu nợ: khoản lãi đổi ví theo.
- Khoản lãi hay chênh lệch tỷ giá đã chọn ví riêng thì đứng yên, kể cả khi hai ví từng trùng nhau. Form có nút "Ghi cùng ví lần trả" để đi theo trở lại.

## 2.14.6 (bản TEST, đã qua đánh giá độc lập vòng 7)
- Thẻ có hạn trả trùng ngày sao kê kỳ sau: nhắc đúng ngày, có nút Ghi, dự báo trừ đúng ngày. Hay gặp ở cuối tháng 2 và khi đặt hai ngày bằng nhau.
- Khoản lãi đã đặt ngày riêng đứng yên khi đổi ngày trả, kể cả khi hai ngày từng trùng nhau. Form có nút để khoản lãi đi theo trở lại. Áp dụng cả cho chênh lệch tỷ giá.

## 2.14.5 (bản TEST, chờ đánh giá độc lập vòng 6 và duyệt)
**Vay nợ**
- Đổi ngày trả hoặc thu nợ tiền Việt: khoản lãi đi kèm đổi ngày theo, số tiền giữ nguyên. Hoàn tác cùng nhau.
- Khoản chênh lệch tỷ giá và lãi do app tạo không đổi loại được. Form có nút ghi chuyển ví riêng.
- Kiểm tra dữ liệu báo giao dịch còn liên kết sai với một lần trả nợ. App không tự sửa.

**Dự báo**
- Thẻ trả thẻ rồi ngân hàng trả thẻ nguồn: chỉ trừ một lần, dù qua mấy thẻ.
- Một hóa đơn trả cho nhiều dịch vụ định kỳ: xác nhận được từng dịch vụ.

## 2.14.4 (bản TEST, chờ đánh giá độc lập vòng 5 và duyệt)
**Vay nợ**
- Đổi ngày một lần trả ngoại tệ: gốc và chênh lệch tỷ giá được tính lại theo ngày mới, giống hệt ghi thẳng vào ngày đó. Các lần trả sau cũng được tính lại. Hoàn tác được tất cả.
- Sổ cũ đã lệch vì lỗi này: trang khoản nợ báo và có nút tính lại. App không tự sửa.
- Đồng ý "Đổi hạn cả khoản" chỉ có giá trị cho đúng người, khoản nợ và ngày đã hỏi.

**Thẻ**
- Mỗi kỳ báo riêng số đã ghi trước và số còn thiếu. Kỳ chưa ghi trước vẫn có nút Ghi.

**Dự báo**
- Khoản định kỳ tách nhiều danh mục không còn bị tính thêm vào chi hằng ngày. Xóa phần mang liên kết thì phần còn lại vẫn giữ kỳ đó.
- Nhận ra khoản định kỳ ghi tay theo tên và số tiền, không theo thứ tự nhập.
- Trả thẻ này bằng thẻ khác sau ngày hạn chỉ bị trừ một lần.

## 2.14.3 (bản TEST, chờ đánh giá độc lập vòng 4 và duyệt)
**Vay nợ**
- Mọi lần vay, cho vay đều được lưu ngày và số tiền, kể cả khi không vào ví. Ghi trước hay ghi sau thì số nợ từng ngày vẫn như nhau.
- Không ghi, sửa được lần trả vào ngày chưa vay hoặc nhiều hơn số đã vay tính đến ngày đó. Dời, giảm, xóa, chuyển người một lần vay cũng được kiểm tra như vậy.
- Vay thêm sau hạn cũ, hoặc đặt hạn khác hạn cũ: app hỏi đổi hạn cả khoản hay ghi thành khoản riêng. Hạn cũ không tự đổi.
- Sổ cũ có phần nợ không lưu ngày, hoặc vay sau hạn: app nói rõ trong trang khoản nợ. Người dùng tự sửa được ngày, app không đoán.
- "Vay thêm" ở khoản nào thì cộng vào đúng khoản đó khi có nhiều khoản cùng tên.

**Thẻ**
- Nút Ghi ở từng kỳ điền đúng số của kỳ đó. "Trả thẻ" trong trang thẻ vẫn là tổng. Form nói rõ thẻ được trừ vào kỳ cũ nhất trước.

**Dự báo**
- Chi hằng ngày: khoản định kỳ tạm dừng hoặc ở ví khác không còn làm mất các khoản chi thường ngày. Mỗi kỳ định kỳ chỉ bỏ ra nhiều nhất một khoản.

**An toàn dữ liệu**
- Bản lưu tự động có giao dịch không hợp lệ: báo số khoản, ngày, lý do, và chỉ thay sổ khi người dùng bật "Vẫn khôi phục để cứu dữ liệu".
- Giao dịch có số tiền âm, bằng 0, lẻ hoặc quá lớn không được tính ở bất kỳ đâu. Mở, sửa, xóa được ở Kiểm tra dữ liệu, hoàn tác được.
- Gõ số bằng bàn phím rời ngay khi bảng nhập vừa mở không còn mất số đầu.

## 2.14.2 (bản TEST, chờ đánh giá lại và duyệt)
**An toàn dữ liệu**
- Khôi phục hoặc nhập CSV trong khi cửa sổ khác đang ghi: app dừng, báo, không ghi đè. Hai cửa sổ cùng khôi phục thì chỉ một cửa sổ được thực hiện.
- File sao lưu có số tiền giao dịch âm, bằng 0, lẻ, quá lớn hoặc không phải số bị từ chối, kèm số khoản lỗi và ngày của khoản đầu tiên.
- Sổ cũ rỗng không còn bị khóa ghi khi mở bản mới.

**Số liệu**
- Vay thêm hoặc cho vay thêm ghi cho ngày tới, không tính vào ví, chỉ vào tài sản ròng khi đến ngày.
- Chưa đến ngày vay thì chưa ghi trả được ở ngày hôm nay.
- Dự báo tính cả khoản vay tương lai không vào ví, theo ngày hẹn.
- Chi hằng ngày tính cả khoản đã trả lời "Khác nhau".
- Nút trả thẻ điền số còn lại sau các lần trả và tiền hoàn đã ghi trước. Đã ghi đủ thì để trống và nhắc.
- Thẻ quá hạn nhiều kỳ: mỗi kỳ giữ đúng hạn và số tiền riêng.
- Đổi loại giao dịch thì bỏ liên kết định kỳ và mở lại kỳ đó. Hoàn tác được.
- Câu hỏi trùng nhớ mọi lần trả lời, không hỏi qua lại giữa hai khoản định kỳ giống nhau.

## 2.14.1 (bản TEST, chờ đánh giá lại và duyệt)
**Dự báo**
- Khoản tự ghi chỉ được coi là khoản định kỳ khi có liên kết với đúng kỳ đó. Khoản chỉ giống ngày, ví, danh mục và số tiền thì tính cả hai và hỏi: là một hay khác nhau.
- Thẻ tín dụng tính theo đúng thứ tự ngày. Tiền hoàn hay lần trả sau ngày đến hạn không còn xóa khoản phải trả trước đó.
- Nợ tính từ số còn nợ hôm nay. Lần trả ghi cho ngày tới không được coi là đã trả.
- Lần trả ghi sau hạn được báo trễ mấy ngày, tiền chỉ trừ một lần.
- "Sắp đến hạn" ở Tổng quan, trang Vay nợ và file lịch dùng cùng cách tính.

**An toàn dữ liệu**
- Bản giữ lại trước khi cập nhật có cả sổ chưa có giao dịch, kèm cách hiển thị. App đọc lại để kiểm tra rồi mới ghi nhận phiên bản mới.
- Chưa giữ xong thì chưa ghi gì vào sổ. Không giữ được thì báo ở Tổng quan và lần sau thử lại.

## 2.14.0 (bản TEST, chờ duyệt)
**Số liệu**
- Khoản ghi trước cho ngày mai trở đi không còn tính vào số dư, tài sản ròng, báo cáo, hạn mức và hũ của hôm nay. Đến ngày thì tự tính. Tổng quan có mục "Ghi trước" cho biết tiền khả dụng dự kiến từng ngày.
- Thẻ trả thừa giữ nguyên số dư dương khi sửa tên, hạn mức, ngày sao kê. Số dư ví chỉ đổi khi chính ô số dư được sửa.
- Thẻ quá hạn giữ đúng hạn gốc khi sang kỳ mới, tách riêng phần quá hạn, phần đến hạn và phần chờ sao kê. Ghi rõ đây là ước tính từ sổ.
- Dự báo không còn cộng khoản định kỳ của ví ẩn, không tính mua bằng thẻ hai lần, và có phần nêu rõ các giả định.

**Ổn định và riêng tư**
- Chuyển tiền chỉ mở khi có ít nhất hai ví đang dùng, và luôn chọn sẵn hai ví khác nhau.
- Con mắt ở Tổng quan che mọi số tiền trong app. Muốn như trước thì vào Cài đặt, chọn "Chỉ tổng tài sản".
- Lần đầu mở phiên bản mới, app tự giữ một bản sổ trước khi ghi gì vào đó.
- File khôi phục có số vô lý bị từ chối, sổ đang có giữ nguyên.
- Bản TEST có nhãn TEST và số phiên bản cạnh tên app.

## 2.13.0 (1/1/2027)
- Chuyến đi chọn được một hũ để trừ. Mọi khoản chi của chuyến, kể cả khoản đã ghi, trừ vào hũ đó thay vì theo danh mục.

## 2.12.0 (1/1/2027)
- Ví bị âm được báo ở Tổng quan, kèm ba cách sửa: ghi bù lần rút tiền, đổi ví cho nhiều khoản một lúc, nhập số tiền đang có thật. App không tự sửa.
- Báo ngay khi một khoản vừa ghi làm ví xuống âm. Tài khoản có thấu chi thì tắt nhắc được.
- Sửa lỗi: ví đang âm, mở Sửa ví rồi nhập số tiền thật thì số đó vẫn bị lưu thành số âm.

## 2.11.1 (1/1/2027)
- Bỏ nút 000 cạnh các ô nhập tiền vì dễ đọc nhầm thành một phần của số tiền.

## 2.11.0 (bản TEST)
- Bỏ tab Để dành. Hũ thay phần này: mỗi hũ đặt được số tiền cần có, ngày muốn đủ và tiền có sẵn từ trước.
- Ví để dành đã tạo ở bản cũ hiện như ví thường, số dư và giao dịch giữ nguyên, được tính vào tiền khả dụng.

## 2.10.0 (bản TEST)
- Chia hũ: tự đặt số hũ (tối đa 12) và tỷ lệ. Khoản thu tự chia vào các hũ, khoản chi tự trừ hũ của danh mục đó. Số dư ví không đổi.
- Đổi tỷ lệ từ hôm nay hoặc từ đầu tháng, gộp hũ, chuyển giữa các hũ, chọn loại thu nhập được chia, ngừng và bật lại.
- Mục "Vay / cho vay" trong Kế hoạch đổi tên thành "Vay nợ" cho đủ chỗ.

## 2.9.0 (1/1/2027)
- Chuyến đi: trong những ngày đi, khoản mới tự chọn sẵn ngoại tệ và nhãn. Có ngân sách, tổng chi theo từng loại tiền và danh mục.
- Khoản ghi bù dùng tỷ giá Vietcombank của ngày đó, tính từ ngày app bắt đầu lưu tỷ giá theo ngày.
- Gõ nhanh số ngoại tệ, ví dụ "cà phê 80". Khoản hay ghi cũng hiện khi đang chọn ngoại tệ.

## 2.8.2 (1/1/2027)
- Sửa lỗi trên Safari: đơn vị tiền đè lên số tiền khi đang nhập.

## 2.8.1 (chỉ có trên TEST, gộp vào 2.8.2)
- Bàn phím số chỉ hiện khi chạm vào số tiền. Chạm chỗ khác thì bàn phím ẩn, nút Lưu nằm cuối màn hình.

## 2.8.0 (1/1/2027)
- Ghi thu, chi, vay, cho vay bằng ngoại tệ. Quy ra đồng theo giá Vietcombank bán ra, sửa được tỷ giá hoặc số tiền Việt thực trả.
- Nợ bằng ngoại tệ được theo dõi bằng chính loại tiền đó. Chênh lệch tỷ giá khi trả được ghi thành một khoản riêng.
- Excel có thêm cột Tiền gốc và Tỷ giá khi sổ có ngoại tệ.

## 2.7.0 (1/1/2027)
- Mua tài sản bằng tiền trong ví, mua mới hoặc mua thêm. Tiền trừ khỏi ví, không tính là khoản chi, giá vốn cộng dồn.
- Biểu đồ tài sản ròng theo tháng, ở bảng Tài sản ròng và trang Báo cáo. Tính lại từ sổ, không lưu riêng số nào.
- File giá vàng, tỷ giá giữ thêm giá cuối mỗi tháng. Giá tự nhập của tháng trước được nhớ khi nhập giá mới.

## 2.6.2 (1/1/2027)
- Sửa tiếp khoảng trống dưới thanh điều hướng trên iPhone: bản 2.6.1 chưa nhận ra lỗi vì máy báo chiều cao đúng nhưng dàn trang thiếu. Giờ app đo khung đã dàn.
- Nút con mắt giờ chỉ che tổng tài sản ròng. Số dư ví, thu, chi và các số khác vẫn hiện.
- Cuối trang Cài đặt trên iPhone có dòng số đo khung, để tìm lỗi khi cần.

## 2.6.1 (1/1/2027)
- Sửa khoảng trống lớn dưới thanh điều hướng khi mở app từ màn hình chính iPhone. Bảng nhập và thông báo cũng theo khung mới.
- Trang Tổng quan gọn lại để thấy được nhiều hơn trên một màn hình.

## 2.6.0 (1/1/2027)
- Bán tài sản khác: bán hết hoặc một phần, nhập giá bán thực tế, tiền vào ví đã chọn. App so với giá tham khảo và tính lãi, lỗ nếu có tiền đã mua.
- Tiền bán không tính là khoản thu. Sửa hoặc xóa lần bán thì tài sản và số dư ví tự đúng lại.

## 2.5.0 (gộp vào 2.6.0)
- Tài sản khác có thêm Ngoại tệ: USD, EUR, JPY và 17 loại khác, tự cập nhật theo giá bán ra của Vietcombank.
- Tỷ giá lấy như giá vàng: một file công khai cạnh app, app không gửi số tiền đang có, không tự ghi vào sổ.

## 2.4.0 (1/1/2027)
- Giá vàng tự cập nhật theo bảng giá mua vào của PNJ: nhẫn trơn 9999, miếng SJC, nữ trang 24K, 22K, 18K, 14K; đơn vị chỉ, lượng, phân, gram.
- Giá nằm trong một file công khai cạnh app, do GitHub Actions lấy trong ngày. App không gửi số vàng hay thông tin nào trong sổ. Giá không tự ghi vào sổ.
- Vàng đã nhập tay trước đây giữ nguyên giá, muốn tự cập nhật thì mở ra chọn "Giá theo".

## 2.3.1 (gộp vào 2.4.0)
- Vay, cho vay: nút sửa dễ thấy hơn. Đổi được chiều cho vay thành đi vay, chuyển riêng một lần vay hay trả sang người khác.
- Sửa: đổi tên người thì tên trong khoản tiền lãi đi kèm đổi theo.

## 2.3.0 (gộp vào 2.4.0)
**Mới**
- Gắn nhãn cho khoản thu, chi: gom các khoản của một chuyến đi hay một dịp, xem tổng và chi vào đâu, lọc mọi tháng, đổi tên, gộp.
- Tách một hóa đơn vào nhiều danh mục. Nhập sao kê nhận ra hóa đơn đã tách là một dòng.
- Tài sản khác (vàng, cổ phiếu, quỹ, nhà, xe) cộng vào tài sản ròng. Giá tự nhập, có nhắc khi giá cũ.
- Excel có thêm cột Nhãn và trang Tài sản khác. CSV nhận thêm cột Nhãn.

## 2.2.0 (1/1/2027)
**Mới**
- Nhập sao kê ngân hàng từ file .xlsx, CSV hoặc bảng HTML: tự nhận cột, chọn lại được bằng tay, gom khoản giống nhau và đoán danh mục, nhận ra khoản đã có trong sổ, kiểm tra số dư nối tiếp và so với số dư ví.
- Rút tiền ATM và chuyển giữa các ví của mình được ghi là chuyển ví, không tính là chi.
- Dự báo dòng tiền tính thêm chi hằng ngày trung bình, tắt được.

## 2.1.0 (1/1/2027)
**Mới**
- Ghi nhanh: gõ "cà phê 35k hôm qua" ở ô ghi chú, app tự điền số tiền, danh mục, ngày. Ưu tiên danh mục người dùng từng chọn cho cùng ghi chú.
- Khoản hay ghi được xếp theo giờ trong ngày.
- File sao lưu có mật khẩu (AES-256-GCM). Vẫn chọn được file không mật khẩu.
- Chọn chu kỳ nhắc sao lưu. Chỉ nhắc khi có khoản mới.
- Tạo file lịch để điện thoại nhắc khoản định kỳ, hạn trả thẻ, hẹn nợ.

**Đổi**
- Bấm số ngay sau khi app tự điền thì thay số cũ.

## 2.0.0 (31/12/2026)
**Mới**
- Tên và giao diện Dư Dả, icon mới, chọn giao diện sáng, tối hoặc theo máy.
- Tổng quan: tài sản ròng, tổng số dư, tiền khả dụng, tỷ lệ giữ lại, nhận xét từ dữ liệu, sắp đến hạn.
- Thẻ tín dụng: hạn mức, dư nợ, ngày sao kê, ngày đến hạn, nhắc trong app, trả thẻ bằng chuyển ví.
- Dịch vụ đăng ký trong Định kỳ, ước tính tháng và năm.
- Dự báo dòng tiền 30, 60, 90 ngày.
- Chốt kỳ, đối chiếu số thực tế, cảnh báo khi sổ thay đổi sau khi chốt.
- Nhập CSV có xem trước, báo lỗi từng dòng, nhận ra khoản nghi trùng.
- So sánh nguồn thu theo tháng. Thêm mục "Freelance, dịch thuật".

**Đổi**
- Mục "Làm thêm" hiển thị là "Thu nhập phụ" (nếu chưa tự đổi tên). Giao dịch cũ giữ nguyên.
- File xuất tên `du-da-…`.

## 1.1.0
**Sửa**
- Thao tác gồm nhiều phần (chuyển tháng, trả nợ có lãi, khoản định kỳ) được lưu trọn vẹn hoặc không lưu gì. Lưu lỗi thì báo lỗi, không báo thành công.
- Sổ hỏng không còn bị coi là sổ trống. App đề nghị mở lại từ bản sao.
- Thay đổi bị máy chủ từ chối được giữ lại trong hàng chờ.
- Bản sao lưu gồm cả thay đổi chưa đồng bộ.
- Một kỳ định kỳ không ghi được hai lần. Xóa lần trả nợ thì phần lãi đi theo.
- Hai cửa sổ hoặc hai thiết bị không âm thầm ghi đè nhau.

**Mới**
- Khóa PIN, Kiểm tra dữ liệu, Bản lưu tự động trước khi khôi phục, thông báo có phiên bản mới.

## 1.0.0
- Sổ thu chi, bản gốc tách khỏi Claude thành app chạy độc lập.
