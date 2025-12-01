import { axiosGet, axiosPost, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/client";

export const CreateClientId = (id: string, token: string) => {
  return axiosGet(`${prefix}/generate-clientId/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetAllUsers = (id: string, token: string) => {
  return axiosGet(`${prefix}/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetUsersByCid = (id: string, token: string) => {
  return axiosGet(`${prefix}/retrive/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const SearchClientsByVid = (
  id: string,
  query: string,
  token: string
) => {
  return axiosGet(`${prefix}/search-clients/${id}?text=${query}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const ActiveClients = (id: string, token: string) => {
  return axiosGet(`${prefix}/active-clients/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const CreateClient = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/update-client/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const UploadClientImg = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/upload-img/${id}`, data, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data",
  });
};

export const ToggleClientStatus = (id: string, token: string) => {
  return axiosPut(`${prefix}/toggle-status/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const ImportData = (id: string, data: object, token: string) => {
  return axiosPost(`${prefix}/import/multiple-data/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const ExportExcel = (token: string) => {
  return axiosPost(`${prefix}/export/excel`, undefined, {
    Authorization: `Bearer ${token}`,
    responseType: "blob",
  });
};
