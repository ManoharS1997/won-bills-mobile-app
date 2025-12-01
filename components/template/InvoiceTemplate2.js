export const InvoiceTemplate2 = (invoice) => {
  return `
      <html lang="en">
<head>
    <style>
        body {
            font-family: 'Roboto', sans-serif;
            padding: 20px;
            background-color: #FFF;
        }
        .header {
            background-color: #c6e2f7;
            padding: 10px;
            border-radius: 5px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .title {
            font-size: 24px;
            font-weight: bold;
        }
        .section {
            margin: 20px 0;
        }
             .header .logo img {
            width: 80px;
            height: 80px;
        }
        .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .table th, .table td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
        }
        .footer {
            text-align: center;
            font-size: 10px;
            color: #000;
            background-color: #c6e2f7;
            padding: 5px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">
          <img src="https://eu.ui-avatars.com/api/?name=${invoice.invoice_name}&size=250" alt="Company Logo">
        </div>
        <div class="title">INVOICE</div>
    </div>

    <div class="section">
        <div style="text-align: right;">
          <p><strong>Invoice: ${invoice.invoice_id}</strong></p>
          <p><strong>Created Date: ${new Date(invoice.created_date).toLocaleDateString()}</strong></p>
          <p><strong>Due Date: ${new Date(invoice.due_date).toLocaleDateString()}</strong></p>
        </div>
    </div>
   <table class="table">
   <thead>
      <tr>
       <th>SN</th>
       <th>Name</th>
       <th>Unit Price</th>
       <th>Tax (%)</th>
       <th>Discount (%)</th>
       <th>Quantity</th>
       <th>Total</th>
      </tr>
    </thead>
        <tbody>
          ${invoice.items.map((item, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${item.product_name}</td>
              <td>₹ ${item.price}</td>
              <td>${item.taxation}</td>
              <td>${item.discount}</td>
              <td>${item.quantity}</td>
              <td>₹ ${item.total}</td>
            </tr>
          `).join("")}
            </tbody>s
        </table>

       <div class="section" style="text-align: right;">
          <p><strong>Net Total: ₹ ${invoice.net_amount}</strong></p>
          <p><strong>Total Tax Amount: ₹ ${invoice.total_tax_amount}</strong></p>
          <p><strong>Gross Total: ₹ ${invoice.gross_amount}</strong></p>
       </div>

    <div class="footer">
        <p>WONbills</p>
        <p>Thank you for your business!</p>
        <p>This is a system-generated invoice. No signature required.</p>
    </div>
</body>
</html>
    `;
};
