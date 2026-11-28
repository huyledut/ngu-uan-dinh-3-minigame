/* Ngân hàng câu hỏi — chép nguyên văn từ docs/giai-doan-1-noi-dung-kich-ban.md (mục 2.4, 2.4b).
 * answer = chỉ số đáp án đúng (0=A, 1=B, 2=C, 3=D).
 * source 'TCNCPH' = Tạp chí Nghiên cứu Phật học, "Đố vui Phật học: Bộ câu hỏi về Ngũ uẩn" (11/04/2025).
 * Câu chính 5 cổng = 5 câu của Tạp chí (đi từ nghĩa chữ đến vô thường, vô ngã);
 * câu thứ 6 của Tạp chí là câu phụ cổng 1; câu phụ cổng 2–5 là các câu tình huống. */
(function (root) {
  'use strict';

  var QUESTION_BANK = {
    version: 2,

    warmup: {
      id: 'warmup',
      text: 'Trong năm uẩn, uẩn nào thuộc phần vật chất?',
      options: ['Thức', 'Sắc', 'Hành', 'Thọ'],
      answer: 1,
      explain: 'Sắc là phần vật chất (thân); bốn uẩn còn lại — thọ, tưởng, hành, thức — là phần tâm (danh).'
    },

    gates: [
      {
        id: 'sac', name: 'Cổng Hình Hài',
        main: {
          id: 'sac-main', source: 'TCNCPH',
          text: 'Giải nghĩa theo mặt chữ, "Ngũ uẩn" được hiểu là gì?',
          options: ['5 uẩn khúc', '5 phước báu', '5 điều quán tưởng', '5 yếu tố tích tụ'],
          answer: 3,
          explain: 'Pāli pañcakkhandha (Sanskrit pañcaskandha): pañca là năm, khandha là nhóm, khối, sự tích tụ.'
        },
        side: {
          id: 'sac-side', source: 'TCNCPH',
          text: 'Ngũ uẩn nói tới điều gì?',
          options: [
            'Năm yếu tố hay năm nhóm kết hợp lại tạo thành con người',
            'Năm yếu tố hay năm nhóm kết hợp lại tạo ra thế giới Ta-bà',
            'Năm yếu tố hay năm nhóm kết hợp lại tạo ra cõi A-di-đà',
            'Năm yếu tố hay năm nhóm kết hợp lại tạo thành một vị Giác Ngộ'
          ],
          answer: 0,
          explain: 'Năm uẩn là năm nhóm yếu tố mà ta gọi là "con người". Chúng nương vào nhau và đổi thay liên tục — không phải những bộ phận cố định lắp ráp lại.'
        }
      },
      {
        id: 'tho', name: 'Suối Cảm Thọ',
        main: {
          id: 'tho-main', source: 'TCNCPH',
          text: '"Ngũ uẩn" còn được gọi bằng tên nào khác?',
          options: ['Ngũ ấn', 'Ngũ ấm', 'Ngũ ấp', 'Ngũ trược'],
          answer: 1,
          explain: '"Ngũ ấm" là cách dịch của Ngài Cưu-ma-la-thập; "ấm" nghĩa là che lấp. Ngài Huyền Trang dịch là "uẩn", nay dùng phổ biến hơn. "Ngũ trược" là năm thứ vẩn đục của thời đại (kiếp, kiến, phiền não, chúng sinh, mạng), không phải năm uẩn.'
        },
        side: {
          id: 'tho-side',
          text: 'Nhận định nào về Thọ uẩn là chính xác?',
          options: [
            'Thọ là các cảm xúc như giận, ghen, thương nhớ',
            'Thọ chỉ có hai loại: vui và buồn',
            'Thọ là cảm nhận dễ chịu, khó chịu hoặc trung tính, phát sinh khi căn – trần – thức tiếp xúc',
            '"Xả thọ" nghĩa là lúc đó không có cảm thọ nào'
          ],
          answer: 2,
          explain: 'Thọ có ba loại: lạc, khổ, xả. Giận, ghen là các tâm hành (thuộc Hành uẩn). Xả thọ vẫn là một cảm thọ — cảm thọ trung tính.'
        }
      },
      {
        id: 'tuong', name: 'Rừng Danh Tướng',
        main: {
          id: 'tuong-main', source: 'TCNCPH',
          text: '"Ngũ uẩn" gồm năm yếu tố nào dưới đây?',
          options: [
            'Tham – sân – si – mạn – nghi',
            'Đất – nước – lửa – gió – thức',
            'Sắc – thọ – tưởng – hành – thức',
            'Nhãn – nhĩ – tỷ – thiệt – thân'
          ],
          answer: 2,
          explain: 'Năm uẩn là sắc, thọ, tưởng, hành, thức. A là các phiền não, B là tứ đại cộng thêm thức, D là năm căn (thuộc về sắc).'
        },
        side: {
          id: 'tuong-side',
          text: 'Đi trong bóng tối, bạn thấy một sợi dây thừng và giật mình tưởng là con rắn. Sự nhận nhầm này chủ yếu liên quan đến uẩn nào?',
          options: ['Sắc uẩn', 'Thọ uẩn', 'Tưởng uẩn', 'Thức uẩn'],
          answer: 2,
          explain: 'Tưởng nhận diện dựa trên dấu hiệu và kinh nghiệm cũ, nên có thể dán nhãn sai. Sợi dây (sắc) vẫn vậy; cái nhãn "rắn" là do tưởng.'
        }
      },
      {
        id: 'hanh', name: 'Đèo Tạo Tác',
        main: {
          id: 'hanh-main', source: 'TCNCPH',
          text: 'Ngũ uẩn là sự kết hợp đại diện cho hai phần của con người. Đó là hai phần nào?',
          options: ['Thân và tâm', 'Vui và buồn', 'Sinh và diệt', 'Sinh tử và Niết-bàn'],
          answer: 0,
          explain: 'Sắc là phần thân (vật chất); thọ, tưởng, hành, thức là phần tâm (danh). Hai phần nương nhau mà có — danh-sắc (nāma-rūpa).'
        },
        side: {
          id: 'hanh-side',
          text: 'Hai người cùng bị chê trước đám đông. Cả hai đều nghe rõ và đều hiểu đó là lời chê. Một người đáp trả gay gắt; người kia hít thở và chọn lời ôn hòa. Sự khác biệt trong lựa chọn phản ứng chủ yếu thuộc uẩn nào?',
          options: [
            'Hành uẩn — tác ý và các tâm hành tạo tác',
            'Sắc uẩn — vì tai của họ khác nhau',
            'Tưởng uẩn — vì họ nhận ra lời chê khác nhau',
            'Thức uẩn — vì một người có thức, người kia không'
          ],
          answer: 0,
          explain: 'Ý muốn, sự lựa chọn và các tâm hành như sân hay nhẫn thuộc Hành uẩn, cốt lõi là tác ý (cetanā). Đức Phật dạy tác ý chính là nghiệp.'
        }
      },
      {
        id: 'thuc', name: 'Cầu Sáu Cửa',
        main: {
          id: 'thuc-main', source: 'TCNCPH',
          text: 'Đức Phật dạy các tỳ-kheo rằng năm uẩn có đặc tính gì?',
          options: ['Thường hằng', 'Luân hồi', 'Vô thường, vô ngã', 'Có tính sở hữu'],
          answer: 2,
          explain: 'Trong Kinh Vô Ngã Tướng (SN 22.59), Đức Phật hỏi lần lượt từng uẩn là thường hay vô thường, rồi chỉ ra: cái gì vô thường, khổ, biến hoại thì không hợp lý khi xem là "của tôi, là tôi, là tự ngã của tôi".'
        },
        side: {
          id: 'thuc-side',
          text: 'Nhận định nào phù hợp với lời Phật dạy về Thức uẩn?',
          options: [
            'Thức là linh hồn bất biến, đi từ đời này sang đời khác',
            'Chỉ có một thức duy nhất là ý thức',
            'Thức là "chủ nhân" điều khiển bốn uẩn còn lại',
            'Thức sinh khởi do duyên: có mắt và cảnh sắc thì nhãn thức sinh; có tai và âm thanh thì nhĩ thức sinh'
          ],
          answer: 3,
          explain: 'Thức là pháp duyên sinh, gồm sáu loại theo sáu căn. Đức Phật bác bỏ quan điểm cho rằng thức là một thực thể không đổi trôi lăn qua các đời (MN 38).'
        }
      }
    ],

    reserve: [
      {
        id: 'dp1',
        text: 'Bạn ngồi thiền trong mưa, thấy lạnh và nghe tiếng mưa rơi trên mái. Yếu tố nào thuộc Sắc uẩn?',
        options: [
          'Cảm giác khó chịu vì lạnh',
          'Thân thể, đôi tai, những hạt mưa và âm thanh — phần vật chất',
          'Sự nhận ra "đây là tiếng mưa"',
          'Ý muốn đứng dậy tìm chỗ trú'
        ],
        answer: 1,
        explain: 'Sắc gồm tứ đại và những gì do tứ đại tạo — cả các căn (mắt, tai…) lẫn cảnh (hình, tiếng…). A là Thọ, C là Tưởng, D là Hành.'
      },
      {
        id: 'dp2', text: 'Ngồi chờ xe buýt, không thấy dễ chịu cũng không khó chịu — đó là thọ nào?',
        options: ['Lạc thọ', 'Khổ thọ', 'Xả thọ', 'Không có thọ nào'], answer: 2,
        explain: 'Xả thọ vẫn là một cảm thọ — cảm thọ trung tính.'
      },
      {
        id: 'dp3', text: 'Nghe vài nốt nhạc, nhận ngay "bài mẹ hay hát" — sự nhận ra thuộc uẩn nào?',
        options: ['Thọ uẩn', 'Tưởng uẩn', 'Hành uẩn', 'Sắc uẩn'], answer: 1,
        explain: 'Nhận ra, ghi nhận dấu hiệu là chức năng của Tưởng.'
      },
      {
        id: 'dp4', text: 'Chữ "Hành" trong Hành uẩn chủ yếu chỉ gì?',
        options: ['Hành động đi lại của thân thể', 'Các tâm hành tạo tác, nổi bật là tác ý', 'Việc tu hành', 'Hành trình luân hồi'], answer: 1,
        explain: 'Hành uẩn là hoạt động tâm có tính tạo tác, không phải hành động của thân.'
      },
      {
        id: 'dp5', text: 'Khi tai tiếp xúc âm thanh, thức nào sinh khởi?',
        options: ['Nhãn thức', 'Nhĩ thức', 'Tỷ thức', 'Thiệt thức'], answer: 1,
        explain: 'Do tai và âm thanh làm duyên, nhĩ thức sinh khởi.'
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = QUESTION_BANK;
  else root.QUESTION_BANK = QUESTION_BANK;
})(this);
