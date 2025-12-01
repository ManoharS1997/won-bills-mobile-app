export const htmlContentOne = `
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
                <img src="logo.png" alt="Company Logo">
            </div>
            <div class="title">INVOICE</div>
        </div>

        <!-- Address and Invoice Details -->
        <div class="section">
            <div>
                <h3>Invoice to:</h3>
                <p><strong>John Doe</strong></p>
                <p>New York, NY</p>
                <p>USA, 10001</p>
            </div>
            <div style="text-align: right;">
                <p><strong>Invoice: #12345</strong></p>
                <p><strong>Due Date: 2024-11-27</strong></p>
            </div>
        </div>

        <!-- Table -->
        <table class="table">
            <tr>
                <th>Reference</th>
                <th>Name</th>
                <th>Unit Price</th>
                <th>Tax</th>
                <th>Discount</th>
                <th>Quantity</th>
                <th>Final Price</th>
                <th>Total</th>
            </tr>
            <tr>
                <td>001</td>
                <td>Product A</td>
                <td>$50</td>
                <td>$5</td>
                <td>$2</td>
                <td>2</td>
                <td>$48</td>
                <td>$96</td>
            </tr>
            <tr>
                <td>002</td>
                <td>Product B</td>
                <td>$30</td>
                <td>$3</td>
                <td>$1</td>
                <td>3</td>
                <td>$28</td>
                <td>$84</td>
            </tr>
        </table>

        <!-- Total Section -->
        <div class="section" style="text-align: right; padding-top: 10px; border-top: 2px solid #333;">
            <p><strong>Grand Total: $180.00</strong></p>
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
`

export const htmlContentTwo = `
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
        <div>
            <img src="logo.png" alt="Company Logo" width="80" height="80">
        </div>
        <div class="title">INVOICE</div>
    </div>

    <div class="section">
        <div>
            <strong>Invoice to:</strong>
            <p>John Doe</p>
            <p>New York, NY</p>
            <p>USA, 10001</p>
        </div>
        <div>
            <strong>Invoice #: </strong> 12345<br>
            <strong>Date: </strong> 2024-01-31<br>
            <strong>Due Date: </strong> 2024-02-15
        </div>
    </div>

    <table class="table">
        <thead>
            <tr>
                <th>Reference</th>
                <th>Name</th>
                <th>Unit Price</th>
                <th>Tax</th>
                <th>Discount</th>
                <th>Quantity</th>
                <th>Final Price</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>001</td>
                <td>Product A</td>
                <td>$50</td>
                <td>$5</td>
                <td>$2</td>
                <td>2</td>
                <td>$53</td>
                <td>$106</td>
            </tr>
            <tr>
                <td>002</td>
                <td>Product B</td>
                <td>$30</td>
                <td>$3</td>
                <td>$1</td>
                <td>1</td>
                <td>$32</td>
                <td>$32</td>
            </tr>
        </tbody>
    </table>

    <div class="section" style="text-align: right;">
        <strong>Grand Total: </strong> $138.00
    </div>

    <div class="footer">
        <p>WONbills</p>
        <p>Thank you for your business!</p>
        <p>This is a system-generated invoice. No signature required.</p>
    </div>
</body>
</html>
`;
export const htmlContentThree = `<!DOCTYPE html>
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
            margin: 20px 0;
            padding: 15px;
            border-radius: 5px;
        }
        
        /* Client & Invoice Info */
        .client-info, .invoice-info {
            width: 48%;
            display: inline-block;
            vertical-align: top;
        }
        .client-info p, .invoice-info p {
            margin: 5px 0;
            font-size: 14px;
            color: #333;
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
                <img src="logo.png" alt="Company Logo">
            </div>
            <div class="title">INVOICE</div>
        </div>

        <!-- Client & Invoice Details -->
        <div class="section">
            <div class="client-info">
                <p><strong>Invoice to:</strong></p>
                <p>Client Name</p>
                <p>City, Province</p>
                <p>Country, ZIP Code</p>
            </div>
            <div class="invoice-info">
                <p><strong>Invoice #:</strong> 12345</p>
                <p><strong>Date:</strong> 01/01/2025</p>
                <p><strong>Due Date:</strong> 10/01/2025</p>
            </div>
        </div>

        <!-- Invoice Table -->
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>Reference</th>
                    <th>Name</th>
                    <th>Unit Price</th>
                    <th>Tax</th>
                    <th>Discount</th>
                    <th>Quantity</th>
                    <th>Final Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>123</td>
                    <td>Product A</td>
                    <td>$10.00</td>
                    <td>5%</td>
                    <td>$2.00</td>
                    <td>2</td>
                    <td>$9.50</td>
                    <td>$19.00</td>
                </tr>
                <tr>
                    <td>124</td>
                    <td>Product B</td>
                    <td>$15.00</td>
                    <td>5%</td>
                    <td>$3.00</td>
                    <td>1</td>
                    <td>$14.25</td>
                    <td>$14.25</td>
                </tr>
            </tbody>
        </table>

        <!-- Total Section -->
        <div class="total-section">
            Grand Total: <span>$33.25</span>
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
`