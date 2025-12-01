import React, { useState } from "react";
import { Text, TouchableOpacity } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as XLSX from "xlsx";
import { ImportData } from "@/services/itemServices";
import { useAuth } from "@/context/AuthContext";
import AlertAwesome from "@/components/common/AlertAwesome";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface ProductData {
  product_name: string;
  category: string;
  description: string;
  valid_from: string;
  valid_until: string;
  serial_number: string;
  value: number;
  total_stock: number;
  in_stock: number;
  discount: number;
  taxation: number;
  tax_amount: number;
  discount_amount: number;
  price: number;
  notes: string;
}

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
}

const ExcelUploadToJsonItems: React.FC<LoaderProps> = ({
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

          const excelDateToJSDate = (serial:any) => {
            const excelEpoch = new Date(1900, 0, 1);
            const daysOffset = serial - 1; // Excel counts 1900-01-01 as day 1
            return new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000)
              .toISOString()
              .split('T')[0]; // Format as YYYY-MM-DD
          };
          const formattedData = sheetJson.map((row: any) => {            
            return {
              product_name: row["PRODUCT NAME"] || "",
              category: row["CATEGORY"] || "",
              description: row["DESCRIPTION"] || "",
              valid_from: excelDateToJSDate(row["VALID FROM"]) || "",
              valid_until: excelDateToJSDate(row["VALID UNTIL"]) || "",
              serial_number: row["SERIAL NUMBER"] || "",
              value: row["VALUE"] || 0,
              total_stock: row["TOTAL STOCK"] || 0,
              in_stock: row["IN STOCK"] || 0,
              discount: row["DISCOUNT"] || 0,
              taxation: row["TAXATION"] || 0,
              tax_amount: row["TAX AMOUNT"] || 0,
              discount_amount: row["DISCOUNT AMOUNT"] || 0,
              price: row["PRICE"] || 0,
              notes: row["NOTES"] || "",
            };
          })

          if (formattedData) {
            uploadData(formattedData);
          }
        };

        reader.readAsArrayBuffer(blob);
      }
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "An error occurred",
        type: "error",
      });
    }
  };

  const uploadData = async (data: ProductData[]) => {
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
        await AsyncStorage.removeItem("items");
        router.push("/home/items");
      }
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: "Valid from and valid date Format must be in YYYY-MM-DD format",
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

export default ExcelUploadToJsonItems;
