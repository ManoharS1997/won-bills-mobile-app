import React, { useState } from "react";
import { Text, TouchableOpacity } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as XLSX from "xlsx";
import { ImportData } from "@/services/clientServices";
import { useAuth } from "@/context/AuthContext";
import AlertAwesome from "@/components/common/AlertAwesome";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface ClientData {
  client_name: string;
  trading_name: string;
  registration_number: string;
  email: string;
  work_number: { number: string; countryCode: string; dialCode: string };
  mobile_number: { number: string; countryCode: string; dialCode: string };
  gst_reference: string;
  date_of_birth: string;
  notes: string;
  office_address: {
    phone_number: string;
    flat_no: string;
    street_name: string;
    zip_code: string;
    city: string;
    province: string;
    country: string;
  };
  billing_address: {
    phone_number: string;
    flat_no: string;
    street_name: string;
    zip_code: string;
    city: string;
    province: string;
    country: string;
  };
}

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
}

const ExcelUploadToJson: React.FC<LoaderProps> = ({
  setModalSpinnerVisible,
}) => {
  const { auth } = useAuth();
  const router = useRouter();
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  
  const handleFilePick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      if (!result.canceled) {
        const response = await fetch(result.assets?.[0]?.uri);
        const blob = await response.blob();

        const reader = new FileReader();
        reader.onload = (e: any) => {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });

          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const sheetJson = XLSX.utils.sheet_to_json(worksheet);

          const formattedData = sheetJson.map((row: any) => ({
            client_name: row["CLIENT NAME"] || "",
            trading_name: row["TRADING NAME"] || "",
            registration_number: row["REGISTRATION NUMBER"] || "",
            email: row["EMAIL"] || "",
            work_number: {
              number: row["WORK NUMBER NUMBER"] || "",
              countryCode: row["WORK NUMBER DIALCODE"]?.split(" ")[0] || "",
              dialCode: row["WORK NUMBER DIALCODE"]?.split(" ")[1] || "",
            },
            mobile_number: {
              number: row["MOBILE NUMBER NUMBER"] || "",
              countryCode:
                row["MOBILE NUMBER COUNTRYCODE"]?.split(" ")[0] || "",
              dialCode: row["MOBILE NUMBER DIALCODE"]?.split(" ")[1] || "",
            },
            gst_reference: row["GST REFERENCE"] || "",
            date_of_birth: "",
            notes: row["NOTES"] || "",
            office_address: {
              phone_number: "",
              flat_no: row["OFFICE ADDRESS FLAT NO"] || "",
              street_name: row["OFFICE ADDRESS STREET NAME"] || "",
              zip_code: row["OFFICE ADDRESS ZIP CODE"] || "",
              city: row["OFFICE ADDRESS CITY"] || "",
              province: row["OFFICE ADDRESS PROVINCE"] || "",
              country: row["OFFICE ADDRESS COUNTRY"] || "",
            },
            billing_address: {
              phone_number: "",
              flat_no: row["BILLING ADDRESS FLAT NO"] || "",
              street_name: row["BILLING ADDRESS STREET NAME"] || "",
              zip_code: row["BILLING ADDRESS ZIP CODE"] || "",
              city: row["BILLING ADDRESS CITY"] || "",
              province: row["BILLING ADDRESS PROVINCE"] || "",
              country: row["BILLING ADDRESS COUNTRY"] || "",
            },
          }));

          uploadData(formattedData);
        };

        reader.readAsArrayBuffer(blob);
      }
    } catch (error:any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "An error occurred",
        type: "error",
      });
    }
  };

  const uploadData = async (data: ClientData[]) => {
    setModalSpinnerVisible(true);
    try {
      const response = await ImportData(
        auth.userId || "",
        data,
        auth.token || ""
      );
      if (response.data.success) {
        setAlertState({
          show: true,
          title: "Success",
          message: response?.data?.message,
          type: "success",
        });
        await AsyncStorage.removeItem("client");
        router.push("/home/client");
      }
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "An error occurred",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        className="bg-primary px-2.5 py-1 rounded-lg"
        onPress={handleFilePick}
      >
        <Text className="text-white text-xl font-medium">Import</Text>
      </TouchableOpacity>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default ExcelUploadToJson;
