import { axiosGet, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/user";

export const UpdateBankAccount = (id: string, data: object, token: string) => {
  return axiosPut(
    `${prefix}/update-user-bank-details/${id}`,
    { bankDetails: data },
    {
      Authorization: `Bearer ${token}`,
    }
  );
};

export const UpdatePanCard = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/update-pan-card/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const UpdateMyProfile = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/update-personal-data/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetMyProfile = (id: string, token: string) => {
  return axiosGet(`${prefix}/${id}`, {
    Authorization: `Bearer ${token}`,
  });
};

export const ActiveAlerts = (data: object, token: string) => {
  return axiosPut(`/user/update-alerts`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const ActiveNotifications = (data: object, token: string) => {
  return axiosPut(`/user/update-notifications`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const UploadProfilePic = (id:string, data: object, token: string) => {
  return axiosPut(`/user/upload-profile-picture/${id}`, data, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data",
  });
};
export const UploadSignature = (id:string, data: object, token: string) => {
  return axiosPut(`/user/upload-signature/${id}`, data, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data",
  });
};
export const UploadCompanyLogo = (id:string, data: object, token: string) => {
  return axiosPut(`/user/upload-company-logo/${id}`, data, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data",
  });
};
