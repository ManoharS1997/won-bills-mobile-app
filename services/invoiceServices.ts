import { axiosGet, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/invoices";

export const CreateInvoiceId = (id: string, token: string) => {
  return axiosGet(`${prefix}/generate-incoiceId/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetAllInvoices = (id: string, token: string) => {
  return axiosGet(`${prefix}/all-invoices/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetInvoicesByCid = (id: string, token: string) => {
  return axiosGet(`${prefix}/retrive/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const SearchInvoicesByVid = (id: string, query: string, token: string) => {
  return axiosGet(`${prefix}/search-invoices/${id}?text=${query}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const ActiveInvoices = (id: string, token: string) => {
  return axiosGet(`${prefix}/active/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const CreateInvoice = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/update-invoice/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const ToggleInvoiceStatus = (id: string, token: string) => {
  return axiosPut(`${prefix}/toggle-status/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};
