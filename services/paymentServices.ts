import { axiosGet, axiosPost, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/payment";

export const CreatePaymentsId = (id: string, token: string) => {
  return axiosGet(`${prefix}/generate-paymentId/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetAllPayments = (id: string, token: string) => {
  return axiosGet(`${prefix}/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetPaymentByCid = (id: string, vid: string, token: string) => {
  return axiosGet(`${prefix}/retrive/${id}/${vid}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const SearchPaymentsByVid = (
  id: string,
  query: string,
  token: string
) => {
  return axiosGet(`${prefix}/search-payments/${id}?text=${query}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const ActiveItems = (id: string, token: string) => {
  return axiosGet(`${prefix}/valid-items/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const CreatePayment = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/update-payment/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const CreatePaymentOrder = (id: string, data: object, token: string) => {
  return axiosPost(`${prefix}/create-order-payment-link/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const TogglePaymentStatus = (id: string, vId: string, token: string) => {
  return axiosPut(`${prefix}/toggle-status/${id}/${vId}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};
