import { axiosGet, axiosPost, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/user";
export const LoginUser = (data: object) => {
  return axiosPost(`${prefix}/user-login`, data);
};

export const SendOtp = (data: object) => {
  return axiosPost(`${prefix}/send-otp-register-user`, data);
};

export const SendForgotOtp = (data: object) => {
  return axiosPost(`${prefix}/send-otp-change-password`, data);
};

export const VerifyOtp = (data: object) => {
  return axiosPost(`${prefix}/verify-otp`, data);
};

export const RegisterUser = (data: object) => {
  return axiosPost(`${prefix}/register-user`, data);
};

export const ForgotPassword = (data: object) => {
  return axiosPost(`${prefix}/forgot-password`, data);
};

export const ChangePasswordApi = (data: object, token: string) => {
  return axiosPost(`${prefix}/change-password`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const SendInviteApi = (vid: string, data: object, token: string) => {
  return axiosPost(`${prefix}/send-invite/email/${vid}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const CheckSubscriptionStatus = (vid: string, token: string) => {
  return axiosGet(`${prefix}/check-subscription/${vid}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const RenewSubscription = (vid: string, token: string) => {
  return axiosGet(`${prefix}/renew-subscription/${vid}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const CheckoutOrder = (data: object, token: string) => {
  return axiosPost(`${prefix}/create/subscription/order`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const CreatePaymentLink = (data: object) => {
  return axiosPost(`${prefix}/create-payment-link`, data);
};

export const PaymentStatus = (id: string) => {
  return axiosGet(`${prefix}/payment-status/${id}`, undefined);
};