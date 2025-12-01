export const InvoiceTemplate1 = (invoice) => {
  return `
      <html lang="en">
<head>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        .container { width: 90%; margin: auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; }
        .header img { width: 80px; height: 80px; }
        .title { font-size: 20px; text-align: right; }
        .section { margin-bottom: 20px; }
        .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .table th, .table td { border: 1px solid #bfbfbf; padding: 8px; text-align: left; }
        .table th { background-color: #f0f0f0; }
        .footer { text-align: center; font-size: 10px; color: #555; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div>
                <img src="https://eu.ui-avatars.com/api/?name=${
                  invoice.invoice_name
                }&size=250" alt="Company Logo">
            </div>
            <div class="title">INVOICE</div>
        </div>

        <!-- Address and Invoice Details -->
        <div class="section">
            <div style="text-align: right;">
                <p><strong>Invoice: ${invoice.invoice_id}</strong></p>
                <p><strong>Created Date: ${new Date(
                  invoice.created_date
                ).toLocaleDateString()}</strong></p>
                 <p><strong>Due Date: ${new Date(
                   invoice.due_date
                 ).toLocaleDateString()}</strong></p>
            </div>
        </div>

        <!-- Table -->
       <table class="table">
          <tr>
            <th>SN</th>
            <th>Name</th>
            <th>Unit Price</th>
            <th>Tax (%)</th>
            <th>Discount (%)</th>
            <th>Quantity</th>
            <th>Total</th>
          </tr>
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
        </table>

        <!-- Total Section -->
        <div class="section" style="text-align: right; padding-top: 10px; border-top: 2px solid #333;">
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
