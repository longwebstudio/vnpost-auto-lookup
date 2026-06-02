// File: content.js (Phiên bản chờ 1 giây cố định sau khi nhấn nút)

(function() {
    'use strict';

    // =========================================================================
    // PHẦN 1: LOGIC LẤY VÀ GỬI DỮ LIỆU (Giữ nguyên)
    // =========================================================================

    const LARAVEL_API_URL = '';
    const API_KEY = '';

    /**
     * Hàm lấy toàn bộ dữ liệu từ form trên trang VNPost.
     * @returns {object|null} Một đối tượng chứa dữ liệu hoặc null nếu thất bại.
     */
    function getAllVnpostData() {
        try {
            console.log('Bắt đầu lấy dữ liệu từ form...');
            const data = {};
            const inputs = document.querySelectorAll('div.form input[name]');

            inputs.forEach(input => {
                data[input.name] = input.value.trim();
            });

            // Xử lý trường hợp đặc biệt: Giới tính (lấy text thay vì số)
            const gioiTinhInput = document.querySelector('input[name="gioiTinh"]');
            if (gioiTinhInput) {
                const visibleInput = gioiTinhInput.closest('.dx-field-item-content').querySelector('input.dx-texteditor-input');
                if (visibleInput) {
                    data['gioiTinhHienThi'] = visibleInput.value.trim();
                }
            }

            // Xử lý trường hợp đặc biệt: Hạn thẻ (có 2 ô ngày)
            const hanTheLabel = Array.from(document.querySelectorAll('span.dx-field-item-label-text')).find(el => el.innerText.trim() === 'Hạn thẻ');
            if (hanTheLabel) {
                const container = hanTheLabel.closest('.dx-field-item');
                const dateInputs = container.querySelectorAll('dx-date-box input[type="hidden"]');
                if (dateInputs.length >= 2) {
                    data['hanThe'] = {
                        tuNgay: dateInputs[0].value,
                        denNgay: dateInputs[1].value
                    };
                }
            }

            // Đổi tên các key cho dễ hiểu hơn, ví dụ: tenTinhKCB
            data['tenTinhKCB'] = data['tenTinhKCB'] || null;
            data['coSoKCB'] = data['coSoKCB'] || null;
            
            console.log('Lấy dữ liệu thành công:', data);
            return data;
        } catch (error) {
            console.error('Lỗi khi lấy dữ liệu từ form:', error);
            return null;
        }
    }

    async function sendDataToApi(scrapedData) {
        console.log('VNPost Auto-Lookup: Đang chuẩn bị gửi dữ liệu đến server Hotham...');
        try {
            const response = await fetch(LARAVEL_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
                body: JSON.stringify({ data: scrapedData })
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(`Server Hotham phản hồi lỗi ${response.status}: ${result.message || 'Lỗi không xác định'}`);
            }
            console.log('VNPost Auto-Lookup: Server Hotham phản hồi:', result);
            alert(`✅ Gửi dữ liệu thành công!\n\nThông điệp: ${result.message}`);

        } catch (error) {
            console.error('VNPost Auto-Lookup: Lỗi khi gọi API Hotham:', error);
            alert(`❌ Gửi dữ liệu thất bại!\n\nChi tiết: ${error.message}`);
        }
        window.close();
    }
    
    function scrapeAndSendData() {
        const data = getAllVnpostData();
        if (data && data.maSoBhxh) {
            sendDataToApi(data);
        } else {
            alert('⚠️ VNPost Auto-Lookup: Không thể lấy dữ liệu từ form kết quả. Có thể do thời gian chờ 1 giây không đủ.');
        }
    }

    // =========================================================================
    // PHẦN 2: LOGIC TỰ ĐỘNG HÓA TRANG (Đã cập nhật)
    // =========================================================================

    /**
     * Hàm chính để thực thi các hành động trên trang.
     */
    function runAutomation() {
        const urlParams = new URLSearchParams(window.location.search);
        const maSoBHXH = urlParams.get('maSoBHXH');
        const hoTen = urlParams.get('hoTen');
        const ngaySinhDt = urlParams.get('ngaySinhDt');

if (maSoBHXH || hoTen || ngaySinhDt) {
        // Find the input fields
        const maSoBHXHInput = document.querySelector('input[name="maSoBHXH"]');
        const hoTenInput = document.querySelector('input[name="hoTen"]');
         // FIX: Corrected selector for ngaySinhInput using class and label relationship
            let ngaySinhInput = null;
            const ngaySinhLabel = Array.from(document.querySelectorAll('label .dx-field-item-label-text')).find(
                label => label.textContent.trim() === 'Ngày sinh'
            );

            if (ngaySinhLabel) {
                // Navigate up to the dx-field-item and then down to the actual input
                const fieldItem = ngaySinhLabel.closest('.dx-field-item');
                if (fieldItem) {
                    ngaySinhInput = fieldItem.querySelector('.dx-texteditor-input');
                }
            }
        

        if (maSoBHXH && maSoBHXHInput) {
            maSoBHXHInput.value = maSoBHXH;
            // Trigger input event to ensure frameworks like Angular detect the change
            maSoBHXHInput.dispatchEvent(new Event('input', { bubbles: true }));
            maSoBHXHInput.dispatchEvent(new Event('change', { bubbles: true })); // DevExtreme often needs this
        }
        if (hoTen && hoTenInput) {
            hoTenInput.value = hoTen;
            hoTenInput.dispatchEvent(new Event('input', { bubbles: true }));
            hoTenInput.dispatchEvent(new Event('change', { bubbles: true })); // DevExtreme often needs this
        }
        if (ngaySinhDt && ngaySinhInput) {
                const formattedDate = ngaySinhDt.replaceAll('-','').replace(/(\d{4})(\d{2})(\d{2})/, '$3/$2/$1'); // YYYYMMDD to DD/MM/YYYY
                console.log(`VNPost Auto-Lookup: Đang điền Ngày sinh: "${formattedDate}"`);
                ngaySinhInput.value = formattedDate;
                ngaySinhInput.dispatchEvent(new Event('input', { bubbles: true }));
                ngaySinhInput.dispatchEvent(new Event('change', { bubbles: true })); // DevExtreme often needs this
                ngaySinhInput.blur(); // Simulates losing focus
            } else if (ngaySinhDt) {
                 console.error("VNPost Auto-Lookup: Không tìm thấy ô nhập liệu 'Ngày sinh'.");
            }

        console.log(`VNPost Auto-Lookup: Đã điền Mã số BHXH: "${maSoBHXH}"`);
// Chờ một chút để framework xử lý việc điền input
        setTimeout(() => {
            let searchButton = null;
            document.querySelectorAll('dx-button').forEach(button => {
                const buttonText = button.textContent.trim();
                const hasSearchIcon = button.querySelector('i.dx-icon-search');
                if (buttonText === 'Tra cứu' && hasSearchIcon) {
                    searchButton = button;
                }
            });

            if (searchButton && (maSoBHXH || hoTen || ngaySinhDt)) {
                searchButton.click();
                console.log("VNPost Auto-Lookup: Đã nhấn nút 'Tra cứu'.");

                // <-- THAY ĐỔI CHÍNH Ở ĐÂY -->
                // Thay vì dùng MutationObserver, chúng ta dùng một setTimeout cố định.
                console.log("VNPost Auto-Lookup: Sẽ lưu kết quả sau 4 giây nữa...");
                setTimeout(scrapeAndSendData, 4000); // Chờ 1 giây rồi lưu kết quả

            } else {
                console.error("VNPost Auto-Lookup: Không tìm thấy nút 'Tra cứu' sau khi điền form.");
            }
        }, 300);
        
    }
    else   {
        console.error("VNPost Auto-Lookup: Không tìm thấy ô nhập liệu 'Mã số BHXH' sau khi chờ.");
    }


        
    }

    // --- LOGIC KHỞI ĐỘNG CHÍNH (Giữ nguyên) ---
    const currentUrl = new URL(window.location.href);
    if (currentUrl.pathname === '/qldv/tra-cuu/tra-cuu-thong-tin-the' && currentUrl.searchParams.has('maSoBHXH')) {
        console.log("VNPost Auto-Lookup: Đã phát hiện trang đích. Sẽ bắt đầu tự động hóa sau 1 giây...");
        setTimeout(runAutomation, 1000); // Chờ 1 giây rồi mới chạy automation
    }

})();