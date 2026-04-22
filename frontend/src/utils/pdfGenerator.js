import html2pdf from 'html2pdf.js';

export const generateBookingPDF = (booking, type = 'food') => {
    const element = document.createElement('div');
    element.style.padding = '20px';
    element.style.fontFamily = 'Arial, sans-serif';
    element.style.backgroundColor = '#f5f5f5';

    const date = new Date(booking.createdAt || new Date()).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const time = new Date(booking.createdAt || new Date()).toLocaleTimeString('en-US');

    let htmlContent = `
        <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px;">
            <h1 style="text-align: center; color: #333; margin-bottom: 5px;">SLIIT Nex</h1>
            <p style="text-align: center; color: #999; margin: 0 0 20px 0;">Booking Receipt</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            
            <table style="width: 100%; margin-bottom: 20px; font-size: 13px;">
                <tr>
                    <td style="padding: 8px 0;"><strong>Booking ID:</strong></td>
                    <td style="text-align: right;">${booking.bookingId}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Date:</strong></td>
                    <td style="text-align: right;">${date}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Time:</strong></td>
                    <td style="text-align: right;">${time}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Type:</strong></td>
                    <td style="text-align: right; text-transform: capitalize;">${type}</td>
                </tr>
            </table>

            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">

            <h3 style="color: #333; margin: 15px 0 10px 0;">Item Details</h3>
            ${booking.isCartOrder ? `
                <table style="width: 100%; font-size: 12px; margin-bottom: 20px; border-collapse: collapse;">
                    <tr style="background: #f9f9f9; border-bottom: 1px solid #eee;">
                        <th style="padding: 8px; text-align: left; font-weight: bold;">Item Name</th>
                        <th style="padding: 8px; text-align: center; font-weight: bold;">Qty</th>
                        <th style="padding: 8px; text-align: right; font-weight: bold;">Unit Price</th>
                        <th style="padding: 8px; text-align: right; font-weight: bold;">Total</th>
                    </tr>
                    ${booking.items.map(item => `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding: 8px;">${item.itemName}</td>
                            <td style="padding: 8px; text-align: center;">${item.quantity}</td>
                            <td style="padding: 8px; text-align: right;">Rs. ${(item.price).toFixed(2)}</td>
                            <td style="padding: 8px; text-align: right;">Rs. ${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </table>
            ` : `
                <table style="width: 100%; font-size: 13px; margin-bottom: 20px;">
                    <tr>
                        <td style="padding: 8px 0;"><strong>Item Name:</strong></td>
                        <td style="text-align: right;">${booking.itemName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0;"><strong>Quantity:</strong></td>
                        <td style="text-align: right;">${booking.quantity} unit(s)</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0;"><strong>Unit Price:</strong></td>
                        <td style="text-align: right;">Rs. ${booking.unitPrice || (booking.totalPrice / booking.quantity).toFixed(2)}</td>
                    </tr>
                </table>
            `}

            <hr style="border: none; border-top: 2px solid #333; margin: 20px 0;">

            <table style="width: 100%; font-size: 14px; font-weight: bold;">
                <tr>
                    <td style="padding: 10px 0;">Total Price</td>
                    <td style="text-align: right; color: #007bff; font-size: 18px;">Rs. ${booking.totalPrice}</td>
                </tr>
            </table>

            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">

            <div style="background: #f9f9f9; padding: 15px; border-radius: 4px; font-size: 12px; color: #666;">
                <p style="margin: 0;"><strong>Expiry Time:</strong></p>
                <p style="margin: 5px 0 0 0;">${new Date(booking.expiresAt).toLocaleString()}</p>
            </div>

            <div style="margin-top: 30px; text-align: center; font-size: 11px; color: #999;">
                <p style="margin: 0;">Generated on ${new Date().toLocaleString()}</p>
                <p style="margin: 5px 0 0 0;">Thank you for your booking!</p>
            </div>
        </div>
    `;

    element.innerHTML = htmlContent;

    const opt = {
        margin: 10,
        filename: `${booking.bookingId}-${type}-booking.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };

    html2pdf().set(opt).from(element).save();
};

export const generatePrintPDF = (printRequest) => {
    const element = document.createElement('div');
    element.style.padding = '20px';
    element.style.fontFamily = 'Arial, sans-serif';
    element.style.backgroundColor = '#f5f5f5';

    const date = new Date(printRequest.createdAt || new Date()).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const time = new Date(printRequest.createdAt || new Date()).toLocaleTimeString('en-US');

    const htmlContent = `
        <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px;">
            <h1 style="text-align: center; color: #333; margin-bottom: 5px;">SLIIT Nex</h1>
            <p style="text-align: center; color: #999; margin: 0 0 20px 0;">Print Request Receipt</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            
            <table style="width: 100%; margin-bottom: 20px; font-size: 13px;">
                <tr>
                    <td style="padding: 8px 0;"><strong>Print ID:</strong></td>
                    <td style="text-align: right;">${printRequest.printId}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Date:</strong></td>
                    <td style="text-align: right;">${date}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Time:</strong></td>
                    <td style="text-align: right;">${time}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Status:</strong></td>
                    <td style="text-align: right; text-transform: capitalize;">${printRequest.status}</td>
                </tr>
            </table>

            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">

            <h3 style="color: #333; margin: 15px 0 10px 0;">Print Details</h3>
            <table style="width: 100%; font-size: 13px; margin-bottom: 20px;">
                <tr>
                    <td style="padding: 8px 0;"><strong>File Name:</strong></td>
                    <td style="text-align: right;">${printRequest.fileName}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Page Range:</strong></td>
                    <td style="text-align: right;">${printRequest.pages || 'All Pages'}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Print Type:</strong></td>
                    <td style="text-align: right;">${printRequest.printType === 'bw' ? 'Black & White' : 'Color'}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0;"><strong>Copies:</strong></td>
                    <td style="text-align: right;">${printRequest.copies}</td>
                </tr>
            </table>

            <hr style="border: none; border-top: 2px solid #333; margin: 20px 0;">

            <table style="width: 100%; font-size: 14px; font-weight: bold;">
                <tr>
                    <td style="padding: 10px 0;">Total Cost</td>
                    <td style="text-align: right; color: #007bff; font-size: 18px;">Rs. ${printRequest.total}</td>
                </tr>
            </table>

            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">

            <div style="background: #f9f9f9; padding: 15px; border-radius: 4px; font-size: 12px; color: #666;">
                <p style="margin: 0;"><strong>Price Breakdown:</strong></p>
                <p style="margin: 5px 0 0 0;">Rs. ${(printRequest.total / printRequest.copies).toFixed(2)} per copy</p>
            </div>

            <div style="margin-top: 30px; text-align: center; font-size: 11px; color: #999;">
                <p style="margin: 0;">Generated on ${new Date().toLocaleString()}</p>
                <p style="margin: 5px 0 0 0;">Thank you for using our print service!</p>
            </div>
        </div>
    `;

    element.innerHTML = htmlContent;

    const opt = {
        margin: 10,
        filename: `${printRequest.printId}-print-receipt.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };

    html2pdf().set(opt).from(element).save();
};
