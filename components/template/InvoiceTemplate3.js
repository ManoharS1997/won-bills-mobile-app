export const InvoiceTemplate3 = (invoice) => {
  return `
     <html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice</title>
    <style>
        /* General Styles */
        body {
            font-family: 'Roboto', sans-serif;
            background-color: #f4f7f9;
            padding: 40px;
            max-width: 900px;
            margin: auto;
        }
        .invoice-container {
            background: #ffffff;
            padding: 25px;
            border-radius: 10px;
        }
        
        /* Header */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: linear-gradient(135deg, #2C3E50, #4CA1AF);
            padding: 20px;
            border-radius: 10px 10px 0 0;
            color: #fff;
        }
        .header .logo img {
            width: 80px;
            height: 80px;
        }
        .header .title {
            font-size: 28px;
            font-weight: bold;
            text-transform: uppercase;
        }

        /* Sections */
        .section {
        background:"red";
        width: 100%;
            display:"flex";
            justify-content:"end"
        }
        
        .invoice-info {
            text-align: right;
        }

        /* Invoice Table */
        .invoice-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            border-radius: 5px;
            overflow: hidden;
        }
        .invoice-table th {
            background: #2C3E50;
            color: #fff;
            font-size: 14px;
            padding: 12px;
            text-align: left;
        }
        .invoice-table td {
            border-bottom: 1px solid #ccc;
            padding: 10px;
            font-size: 12px;
        }
        .invoice-table tbody tr:nth-child(even) {
            background-color: #f4f7f9;
        }

        /* Total Section */
        .total-section {
            text-align: right;
            font-size: 16px;
            font-weight: bold;
            margin-top: 20px;
            padding: 15px;
            background: #4CA1AF;
            color: white;
            border-radius: 5px;
        }

        /* Footer */
        .footer {
            text-align: center;
            font-size: 12px;
            color: white;
            background: #2C3E50;
            padding: 15px;
            margin-top: 20px;
            border-radius: 0 0 10px 10px;
        }
        .footer p {
            margin: 5px 0;
        }
    </style>
</head>
<body>

    <div class="invoice-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">
                <img src="https://eu.ui-avatars.com/api/?name=${
                  invoice.invoice_name
                }&size=250" alt="Company Logo">
            </div>
            <div class="title">INVOICE</div>
        </div>

        <!-- Client & Invoice Details -->
        <div class="section">
            <div class="invoice-info">
                <p><strong>Invoice: ${invoice.invoice_id}</strong></p>
                <p><strong>Created Date: ${new Date(
                  invoice.created_date
                ).toLocaleDateString()}</strong></p>
                 <p><strong>Due Date: ${new Date(
                   invoice.due_date
                 ).toLocaleDateString()}</strong></p>
            </div>
        </div>

        <!-- Invoice Table -->
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>#</th>
            <th>Name</th>
            <th>Unit Price</th>
            <th>Tax (%)</th>
            <th>Discount (%)</th>
            <th>Quantity</th>
            <th>Total</th>
                </tr>
            </thead>
            <tbody>
                 ${invoice.items
                   .map(
                     (item, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${item.product_name}</td>
              <td>₹ ${item.price}</td>
              <td>${item.taxation}</td>
              <td>${item.discount}</td>
              <td>${item.quantity}</td>
              <td>₹ ${item.total}</td>
            </tr>
          `
                   )
                   .join("")}
            </tbody>
        </table>

        <!-- Total Section -->
        <div class="total-section">
            <p><strong>Net Total: ₹ ${invoice.net_amount}</strong></p>
            <p><strong>Total Tax Amount: ₹ ${
              invoice.total_tax_amount
            }</strong></p>
            <p><strong>Gross Total: ₹ ${invoice.gross_amount}</strong></p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p>WONbills</p>
            <p>Thank you for your business!</p>
            <p>This is a system-generated invoice. No signature required.</p>
        </div>
    </div>

</body>
</html>
    `;
};
