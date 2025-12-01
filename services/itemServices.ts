import { axiosGet, axiosPost, axiosPut } from "@/utils/axiosHelpers";

const prefix = "/items";

export const CreateItemsId = (id: string, token: string) => {
  return axiosGet(`${prefix}/generate-ItemId/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetAllItems = (id: string, token: string) => {
  return axiosGet(`${prefix}/all-items/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const GetItemsByCid = (id: string, token: string) => {
  return axiosGet(`${prefix}/retrive/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const SearchItemsByVid = (id: string, query: string, token: string) => {
  return axiosGet(`${prefix}/search-items/${id}?text=${query}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const ActiveItems = (id: string, token: string) => {
  return axiosGet(`${prefix}/valid-items/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const CreateItem = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/update-item/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};

export const UploadItemImg = (id: string, data: object, token: string) => {
  return axiosPut(`${prefix}/item-img/${id}`, data, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data",
  });
};

export const ToggleItemStatus = (id: string, token: string) => {
  return axiosPut(`${prefix}/toggle-status/${id}`, undefined, {
    Authorization: `Bearer ${token}`,
  });
};

export const ExportExcel = (token: string) => {
  return axiosPost(`${prefix}/export-excel`, undefined, {
    Authorization: `Bearer ${token}`,
    responseType: "blob",
  });
};

export const ImportData = (id: string, data: object, token: string) => {
  return axiosPost(`${prefix}/import/multiple-data/${id}`, data, {
    Authorization: `Bearer ${token}`,
  });
};