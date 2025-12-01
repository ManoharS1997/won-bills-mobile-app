import { axiosGet, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/dashboard";

export const TotalRevenueData = (id: string, token: string) => {
  return axiosGet(`${prefix}/total-revenue-count/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const TotalTaxData = (id: string, token: string) => {
  return axiosGet(`${prefix}/total-tax-count/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const RecentActivities = (id: string, token: string) => {
  return axiosGet(`/user/recent-activities/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const AlertsGot = (id: string, token: string) => {
  return axiosGet(`/alerts/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const AlertUpdate = (id: string,data:object, token: string) => {
  return axiosPut(`/alerts/update-read/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};