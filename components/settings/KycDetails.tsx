import { View, Text, TextInput, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { UpdateBankAccount, UpdatePanCard } from "@/services/settingsServices";
import AlertAwesome from "../common/AlertAwesome";

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
}

const KycDetails: React.FC<LoaderProps> = ({ setModalSpinnerVisible }) => {
  const { auth } = useAuth();
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const [formPanData, setFormPanData] = useState({
    panCard: "",
  });
  const [formBankData, setFormBankData] = useState({
    account_number: "",
    ifsc_code: "",
    account_holder_name: "",
  });

  const handleInputChange = (name: string, text: string) => {
    setFormPanData((prev) => ({
      ...prev,
      [name]: text.toUpperCase(),
    }));
  };

  const handleInputBankChange = (name: string, text: string) => {
    setFormBankData((prev) => ({
      ...prev,
      [name]: text.toUpperCase(),
    }));
  };

  const handlePanSave = async () => {
    if (formPanData.panCard.trim() === "") {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Please fill in the PanCard field.",
        type: "error",
      });
    }

    setModalSpinnerVisible(true);
    try {
      const response = await UpdatePanCard(
        auth.userId || "",
        formPanData,
        auth.token || ""
      );
      setAlertState({
        show: true,
        title: "Success",
        message: response.data.message,
        type: "success",
      });
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "Something went wrong.",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  };
  const handleBankSave = async () => {
    if (
      formBankData.account_number.trim() === "" ||
      formBankData.ifsc_code.trim() === "" ||
      formBankData.account_holder_name.trim() === ""
    ) {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Please fill in all fields.",
        type: "error",
      });
    }

    setModalSpinnerVisible(true);
    try {
      const response = await UpdateBankAccount(
        auth.userId || "",
        formBankData,
        auth.token || ""
      );
      setAlertState({
        show: true,
        title: "Success",
        message: response.data.message,
        type: "success",
      });
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "Something went wrong.",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  };

  return (
    <>
      <View className="w-full">
        <View className="w-full mb-5">
          <Text className="mb-1 font-poppins">Pan Card</Text>
          <TextInput
            className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
            value={formPanData.panCard}
            onChangeText={(text) => handleInputChange("panCard", text)}
          />
        </View>

        <View className="flex flex-row justify-between mt-5">
          <TouchableOpacity
            onPress={handlePanSave}
            className="bg-primary rounded-lg px-6 py-2"
          >
            <Text className="text-white font-poppins font-semibold">Save</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View className="w-full mt-5">
        <View className="w-full mb-5">
          <Text className="mb-1 font-poppins">Accout Number</Text>
          <TextInput
            className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
            value={formBankData.account_number}
            onChangeText={(text) =>
              handleInputBankChange("account_number", text)
            }
          />
        </View>
        <View className="w-full mb-5">
          <Text className="mb-1 font-poppins">IFSC Code</Text>
          <TextInput
            className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
            value={formBankData.ifsc_code}
            onChangeText={(text) => handleInputBankChange("ifsc_code", text)}
          />
        </View>
        <View className="w-full mb-5">
          <Text className="mb-1 font-poppins">Account Holder Name</Text>
          <TextInput
            className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
            value={formBankData.account_holder_name}
            onChangeText={(text) =>
              handleInputBankChange("account_holder_name", text)
            }
          />
        </View>

        <View className="flex flex-row justify-between mt-5">
          <TouchableOpacity
            onPress={handleBankSave}
            className="bg-primary rounded-lg px-6 py-2"
          >
            <Text className="text-white font-poppins font-semibold">Save</Text>
          </TouchableOpacity>
        </View>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default KycDetails;
