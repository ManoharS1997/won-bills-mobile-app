/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles switching of templates.
 */

import { InvoiceTemplate1 } from "../components/template/InvoiceTemplate1";
import { InvoiceTemplate2 } from "../components/template/InvoiceTemplate2";
import { InvoiceTemplate3 } from "../components/template/InvoiceTemplate3";

export const SelectInvoiceTemplate = (invoice:any, index:any) => {
  
  if (index == 1) {
    return InvoiceTemplate1(invoice);
  } else if (index == 2) {
    return InvoiceTemplate2(invoice);
  } else {
    return InvoiceTemplate3(invoice);
  }
};
