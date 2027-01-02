# Dữ liệu và nâng cấp

**Không có bước chuyển đổi nào.** V2.0 đọc thẳng sổ của V1.0 và không viết lại khi chỉ mở xem. Các trường mới chỉ được thêm khi người dùng dùng tính năng mới.

## Nơi lưu
| Khóa | Nội dung |
|---|---|
| `sotc-may` | Sổ: `cfg` (ví, danh mục, hạn mức, định kỳ, nợ, chốt kỳ, cài đặt) và mỗi tháng một mục `tYYYY-MM` |
| `sotc-xem`, `sotc-luu`, `sotc-dau`, `sotc-nhanh` | Tùy chọn hiển thị, lần sao lưu cuối |
| `sotc-khoa` | Mã PIN đã băm, chỉ trên máy này, không vào bản sao lưu |
| `sotc-cho-…`, `sotc-goc-…`, `sotc-xd-…` | Hàng chờ đồng bộ, chỉ dùng khi chạy trong Claude |
| IndexedDB `so-thu-chi` | Bản sao thứ hai của sổ và 12 bản lưu tự động gần nhất |

Địa chỉ có `/test/` dùng cùng tên khóa nhưng thêm `test-` ở đầu, nên không đụng tới sổ chính.

## Trường thêm ở V2.0
| Trường | Ý nghĩa |
|---|---|
| ví: `lim`, `st`, `pd` | hạn mức, ngày sao kê, ngày đến hạn của thẻ |
| định kỳ: `sub` | là dịch vụ đăng ký |
| `cfg.close` | các lần chốt kỳ |
| giao dịch: `r` dạng `mã:ngày` | kỳ định kỳ đã ghi (từ V1.1) |
| giao dịch: `g` | lãi thuộc lần trả nợ nào (từ V1.1) |

## File sao lưu
- V2.0 đọc được file của V1.0 và V1.1. File vẫn có `app: "so-thu-chi"`.
- File hỏng, thiếu hoặc sai số lượng bị từ chối, sổ đang dùng không đổi.
- Trước khi khôi phục, app cho xem số giao dịch, hỏi lại, và tự giữ bản hiện tại ở "Bản lưu tự động".

## V2.1
Sổ không đổi cấu trúc. Thêm khóa `sotc-mk` (mã băm để bắt lỗi gõ sai mật khẩu sao lưu, không phải mật khẩu), `sotc-bk` (có dùng mật khẩu hay không), `sotc-nhac` (chu kỳ nhắc). File có mật khẩu chỉ mở được từ V2.1. Nếu quay lại V2.0, hãy tạo một file không mật khẩu trước.

## V2.15.2
Không có bước chuyển đổi, không có trường mới, SCHEMA vẫn là 2.

## V2.15.1
Không có bước chuyển đổi, không có trường mới, SCHEMA vẫn là 2.

## V2.15.0
Không có bước chuyển đổi, không có trường mới, SCHEMA vẫn là 2. "Dư Dả hôm nay" chỉ đọc sổ. Hạ bản không cần làm gì với dữ liệu.

## V2.14.7
Không có bước chuyển đổi, không sửa dữ liệu cũ, SCHEMA vẫn là 2.

- Trường mới `gw: 1` trên khoản lãi hoặc chênh lệch tỷ giá: người dùng đã chọn ví riêng. Không có trường này thì chỉ coi là ví riêng khi khác ví của lần trả.
- Hạ bản: 2.14.6 và 2.13 mở được sổ do 2.14.7 ghi, không đổi byte nào, và không dùng `gw`.

## V2.14.6
Không có bước chuyển đổi, không sửa dữ liệu cũ, SCHEMA vẫn là 2.

- Trường mới `gd: 1` trên khoản lãi hoặc chênh lệch tỷ giá: người dùng đã đặt ngày riêng. Không có trường này thì chỉ coi là ngày riêng khi khác ngày gốc.
- Hạ bản: 2.14.5 và 2.13 mở được sổ do 2.14.6 ghi, không đổi byte nào. 2.14.5 không dùng `gd`.

## V2.14.5
Không có bước chuyển đổi, không sửa dữ liệu cũ, SCHEMA vẫn là 2, không có trường mới.

- Trường `g` chỉ có nghĩa là lãi hoặc chênh lệch tỷ giá khi giao dịch là thu hay chi đúng loại. Giao dịch khác mang `g` được giữ nguyên và báo trong Kiểm tra dữ liệu.
- Khi xác nhận riêng một phần của hóa đơn tách, các phần còn lại được ghi `nr` (không phải kỳ này), trường đã có từ 2.14.1.
- Hạ bản: 2.14.4 và 2.13 mở được sổ do 2.14.5 ghi, không đổi byte nào.

## V2.14.4
Không có bước chuyển đổi, không sửa dữ liệu cũ, SCHEMA vẫn là 2, không có trường mới.

- Lần trả ngoại tệ đã bị lệch do đổi ngày ở bản trước được giữ nguyên. Nếu ngoại tệ đã trả hết, trang khoản nợ có nút tính lại.
- Khi ghi, sửa ngày hoặc xóa một lần vay, trả ngoại tệ, gốc của các lần trả từ ngày đó trở đi có thể được tính lại. Tiền thực trả không đổi. Hoàn tác được.
- Hạ bản: 2.14.3 và 2.13 mở được sổ do 2.14.4 ghi, không đổi byte nào.

## V2.14.3
Không có bước chuyển đổi, không sửa dữ liệu cũ, SCHEMA vẫn là 2, không có trường mới.

- Mỗi lần vay không vào ví nay luôn có giao dịch riêng (`k: x`, `w` trống). 2.14.2 đã dùng dạng này cho ngày tới, các bản cũ hơn đọc được.
- **Có thể thấy số dư thay đổi:** nếu trong sổ đã có sẵn giao dịch âm, lẻ hoặc quá lớn (từ lần khôi phục ở bản trước) thì chúng không còn được tính. Khoản đó vẫn nằm nguyên trong sổ, xem ở Kiểm tra dữ liệu.
- Phần nợ cũ không có giao dịch riêng vẫn tính từ ngày của khoản nợ. Trang khoản nợ nói rõ, bấm Sửa để đặt ngày đúng.
- Lần vay cũ nằm sau ngày hẹn được giữ nguyên, coi là chưa có hạn.
- Hạ bản: 2.14.2 và 2.13 mở được sổ do 2.14.3 ghi, không đổi byte nào. 2.13 không tính theo ngày nên số nợ của ngày tới được tính ngay, như trước đây.

## V2.14.2
Không có bước chuyển đổi, không sửa dữ liệu cũ, SCHEMA vẫn là 2.

- `nr` chứa được nhiều kỳ, cách nhau bằng dấu cách. Giá trị một kỳ của 2.14.1 vẫn đọc được. Bản 2.14.1 đọc giá trị nhiều kỳ thì chỉ hỏi trùng lại, số dư không đổi.
- Khoản vay cho ngày tới, không tính vào ví, nay có giao dịch riêng (`k: x`, `w` trống). Bản cũ đọc được dạng này.
- Khoản vay thêm cho ngày tới đã ghi bằng bản trước chỉ cộng vào tổng nợ, không lưu ngày. App không đoán ngày đó. Cần đúng thì sửa lại số nợ rồi ghi lại lần vay thêm.
- Giao dịch sai đã có sẵn trong máy được giữ nguyên và hiện ở "Kiểm tra dữ liệu". Bản lưu tự động của máy vẫn mở được kể cả khi có khoản sai. Chỉ file từ ngoài vào bị kiểm tra chặt.

## V2.14.1
Không có bước chuyển đổi. Giao dịch có thêm `nr` dạng `mã:ngày`: người dùng đã xác nhận khoản này không phải kỳ định kỳ đó. Chọn "Là một" thì ghi `r` như khi ghi từ khoản định kỳ. Bản cũ hơn bỏ qua `nr`.

Bản giữ lại trong IndexedDB có thêm `pref` (che số, giao diện sáng tối). `sotc-ver` chỉ được ghi sau khi bản giữ lại đã đọc lại và khớp.

## V2.14
**Không đổi cấu trúc sổ, không có bước chuyển đổi.** Mở app không ghi lại sổ. Các số khác đi so với 2.13 là do cách tính, không phải do dữ liệu bị sửa.

- Khóa mới `sotc-ver`: phiên bản đã mở sổ gần nhất. Khi khác phiên bản đang chạy, app chụp sổ vào "Bản lưu tự động" với tên "Trước khi dùng phiên bản mới". Khóa chỉ được ghi khi chụp xong.
- `sotc-xem` có thêm `eye`: `all` (che mọi số tiền) hoặc `net` (chỉ tổng tài sản).
- Bản 2.13 mở được sổ do 2.14 ghi, không mất khoản nào (test SAFE2).
- File sao lưu vẫn là `app: "so-thu-chi"`, SCHEMA 2. File cũ vẫn đọc được.

## V2.13
Chuyến đi có thêm `j` (hũ). Giao dịch không đổi. Bản cũ hơn bỏ qua `j` và trừ hũ theo danh mục.

## V2.12
Ví có thêm `ng` (được phép âm). Đổi ví cho nhiều khoản chỉ sửa `w` của các khoản được chọn. Bản cũ hơn bỏ qua `ng`.

## V2.11
Không tạo ví loại `saving` nữa. Ví loại này trong sổ cũ được hiển thị như `bank`, dữ liệu gốc không tự đổi, kể cả `goal` và `due`. Hũ có thêm `g` (số tiền cần), `e` (ngày muốn đủ), `o` (có sẵn từ trước).

## V2.10
Sổ có thêm `cfg.jars`: `l` (hũ), `v` (tỷ lệ theo ngày bắt đầu), `c` (danh mục thuộc hũ), `x` (loại thu nhập được chia), `m` (chuyển giữa hũ), `off`. Số tiền trong hũ luôn tính từ giao dịch, không lưu riêng. Giao dịch và ví không đổi. Bản cũ hơn bỏ qua phần này.

## V2.9
Sổ có thêm `cfg.trips`: `n` (tên, cũng là nhãn), `cu`, `from`, `to`, `b` (ngân sách), `off`. Giao dịch không đổi cấu trúc. File tỷ giá có thêm `days`, giữ 90 ngày. Bản cũ hơn bỏ qua các phần này, số dư không đổi.

## V2.8
Giao dịch có thêm `cu` (loại tiền), `ca` (số tiền gốc), `cr` (tỷ giá). `a` vẫn luôn là đồng. Khoản vay nợ có thêm `cu`, `ca`. Mở bằng bản 2.7: số dư ví và số nợ bằng đồng vẫn đúng, chỉ không hiện ngoại tệ.

## V2.7
Lần mua là giao dịch `k:'x', o:-1` có `v`, `q`, `u`, `j`. Tài sản mua từ ví có `y:1`, số lượng gốc là 0. Tài sản có thêm `h` là giá tự nhập của các tháng trước. File giá có thêm `hist`. Mở dữ liệu này bằng bản cũ hơn: số dư ví vẫn đúng, nhưng tài sản mua từ ví bị ẩn hoặc sai số lượng.

## V2.6
Lần bán là giao dịch `k:'x', o:1` có thêm `v` (tài sản), `q`, `u`, `e` (tiền đã mua của phần bán), `j` (giá app hiện lúc bán). Tài sản giữ số lượng gốc, app tự trừ phần đã bán. Mở dữ liệu này bằng bản cũ hơn: số dư ví vẫn đúng, nhưng tài sản hiện như chưa bán và lần bán hiện như một lần trả nợ.

## V2.5
Tài sản có thêm loại `fx`, `u` là mã tiền. Khóa mới `sotc-tg` giữ file tỷ giá gần nhất. Bản cũ hơn hiện ngoại tệ như tài sản loại Khác, theo tỷ giá lưu lúc nhập.

## V2.4
Tài sản có thêm `m` (loại vàng theo giá PNJ). Khóa mới `sotc-gv` giữ file giá gần nhất, là dữ liệu công khai. Bản cũ hơn bỏ qua `m` và dùng giá đã lưu lúc nhập.

## V2.3
Chỉ thêm, không đổi dữ liệu cũ: khoản có thêm `l` (nhãn) và `h` (mã hóa đơn đã tách), `cfg.assets` chứa tài sản khác. Sổ và file sao lưu cũ mở bình thường. V2.2 mở được sổ của V2.3.

## V2.2
Sổ không đổi cấu trúc, file sao lưu dùng chung với V2.1. Thêm khóa `sotc-sk`: cách đọc cột của 8 mẫu sao kê gần nhất, không chứa giao dịch.

## Chuyển sổ từ app trong Claude sang
1. App trong Claude chỉ xuất được Excel, không có nút sao lưu JSON. Nhờ Claude đọc sổ của app đó và tạo file sao lưu `.json`. File này chứa số liệu thật: không đưa lên GitHub.
2. Mở Dư Dả **bằng icon ngoài màn hình chính**.
3. Ở màn hình đầu tiên chọn file, hoặc Cài đặt, Khôi phục. Kiểm tra số giao dịch rồi xác nhận.
4. So số dư từng ví ở hai app trước khi ngừng dùng app cũ. Từ lúc đó hai sổ độc lập, không tự đồng bộ.

## Quay lại bản cũ
Sao lưu trước. Bản V1 bỏ qua các trường mới. Thẻ, dịch vụ và chốt kỳ không hiện ở V1.
